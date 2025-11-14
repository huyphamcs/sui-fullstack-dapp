import { useState } from "react";
import { Transaction } from "@mysten/sui/transactions";
import { Button, Flex, Text, TextField, Card, Callout } from "@radix-ui/themes";
import { useSignAndExecuteTransaction, useSuiClient } from "@mysten/dapp-kit";
import { useNetworkVariable } from "../../networkConfig";
import { ClipLoader } from "react-spinners";
import { InfoCircledIcon } from "@radix-ui/react-icons";

export function BlackjackAdmin() {
  const blackjackPackageId = useNetworkVariable("blackjackPackageId");
  const suiClient = useSuiClient();
  const { mutate: signAndExecute } = useSignAndExecuteTransaction();

  const [houseAmount, setHouseAmount] = useState("1");
  const [publicKey, setPublicKey] = useState("");
  const [houseCapId, setHouseCapId] = useState("");
  const [waiting, setWaiting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [houseDataId, setHouseDataId] = useState("");

  const handleInitHouse = () => {
    if (!publicKey.trim()) {
      setError("Please enter a public key");
      return;
    }

    if (!houseCapId.trim()) {
      setError("Please enter the HouseCap object ID");
      return;
    }

    if (parseFloat(houseAmount) <= 0) {
      setError("House amount must be greater than 0");
      return;
    }

    setWaiting(true);
    setError("");
    setSuccess("");

    const tx = new Transaction();

    // Split coin for house initialization
    const amountInMist = BigInt(Math.floor(parseFloat(houseAmount) * 1_000_000_000));
    const [coin] = tx.splitCoins(tx.gas, [amountInMist]);

    // Convert public key string to vector<u8>
    const publicKeyBytes = Array.from(new TextEncoder().encode(publicKey));

    // Call init_house_data
    tx.moveCall({
      target: `${blackjackPackageId}::blackjack::init_house_data`,
      arguments: [
        tx.object(houseCapId),
        coin,
        tx.pure.vector("u8", publicKeyBytes),
      ],
    });

    signAndExecute(
      { transaction: tx },
      {
        onSuccess: async (result) => {
          await suiClient.waitForTransaction({ digest: result.digest });
          
          // Extract HouseData ID from created objects
          const txResponse = await suiClient.getTransactionBlock({
            digest: result.digest,
            options: { showObjectChanges: true },
          });

          const createdHouseData = txResponse.objectChanges?.find(
            (change) =>
              change.type === "created" &&
              change.objectType.includes("::blackjack::HouseData")
          );

          if (createdHouseData && createdHouseData.type === "created") {
            setHouseDataId(createdHouseData.objectId);
            setSuccess(`House initialized successfully! HouseData ID: ${createdHouseData.objectId}`);
          } else {
            setSuccess("House initialized successfully!");
          }

          setWaiting(false);
          setHouseAmount("1");
          setPublicKey("");
          setHouseCapId("");
        },
        onError: (err) => {
          setWaiting(false);
          setError(err.message || "Failed to initialize house");
        },
      }
    );
  };

  return (
    <Card>
      <Flex direction="column" gap="4">
        <Text size="5" weight="bold">
          Initialize House (Admin Only)
        </Text>

        <Callout.Root color="blue">
          <Callout.Icon>
            <InfoCircledIcon />
          </Callout.Icon>
          <Callout.Text>
            This function is for the house administrator to initialize the house data.
            You must own the HouseCap object received during deployment.
            The house balance is used to match player bets.
          </Callout.Text>
        </Callout.Root>

        {error && (
          <Callout.Root color="red">
            <Callout.Text>{error}</Callout.Text>
          </Callout.Root>
        )}

        {success && (
          <Callout.Root color="green">
            <Callout.Text>{success}</Callout.Text>
          </Callout.Root>
        )}

        {houseDataId && (
          <Callout.Root color="green">
            <Callout.Icon>
              <InfoCircledIcon />
            </Callout.Icon>
            <Callout.Text>
              <Flex direction="column" gap="1">
                <Text weight="bold">HouseData ID (copy this for the game):</Text>
                <Text style={{ fontFamily: "monospace", fontSize: "12px", wordBreak: "break-all" }}>
                  {houseDataId}
                </Text>
              </Flex>
            </Callout.Text>
          </Callout.Root>
        )}

        <Flex direction="column" gap="2">
          <Text size="2" weight="medium">
            HouseCap Object ID
          </Text>
          <TextField.Root
            placeholder="Enter HouseCap object ID from deployment"
            value={houseCapId}
            onChange={(e) => setHouseCapId(e.target.value)}
            disabled={waiting}
          />
          <Text size="1" color="gray">
            You received this HouseCap when you deployed the contract
          </Text>
        </Flex>

        <Flex direction="column" gap="2">
          <Text size="2" weight="medium">
            House Balance (SUI)
          </Text>
          <TextField.Root
            placeholder="1.0"
            type="number"
            step="0.1"
            min="0.2"
            value={houseAmount}
            onChange={(e) => setHouseAmount(e.target.value)}
            disabled={waiting}
          />
          <Text size="1" color="gray">
            Minimum: 0.2 SUI (200,000,000 MIST)
          </Text>
        </Flex>

        <Flex direction="column" gap="2">
          <Text size="2" weight="medium">
            Public Key
          </Text>
          <TextField.Root
            placeholder="Enter house public key"
            value={publicKey}
            onChange={(e) => setPublicKey(e.target.value)}
            disabled={waiting}
          />
        </Flex>

        <Button
          size="3"
          onClick={handleInitHouse}
          disabled={waiting || blackjackPackageId === "0xTODO"}
        >
          {waiting ? (
            <Flex align="center" gap="2">
              <ClipLoader size={16} color="white" />
              <Text>Initializing...</Text>
            </Flex>
          ) : (
            "Initialize House"
          )}
        </Button>

        {blackjackPackageId === "0xTODO" && (
          <Text size="1" color="red">
            Please deploy the contract and update the package ID first.
          </Text>
        )}
      </Flex>
    </Card>
  );
}
