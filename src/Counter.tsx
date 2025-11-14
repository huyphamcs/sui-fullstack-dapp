import {
  useCurrentAccount,
  useSignAndExecuteTransaction,
  useSuiClient,
  useSuiClientQuery,
} from "@mysten/dapp-kit";
import type { SuiObjectData } from "@mysten/sui/client";
import { Transaction } from "@mysten/sui/transactions";
import { Button, Flex, Text, Card, Badge, Callout } from "@radix-ui/themes";
import { useNetworkVariable } from "./networkConfig";
import { useState } from "react";
import ClipLoader from "react-spinners/ClipLoader";

export function Counter({ id }: { id: string }) {
  const counterPackageId = useNetworkVariable("counterPackageId");
  const suiClient = useSuiClient();
  const currentAccount = useCurrentAccount();
  const { mutate: signAndExecute } = useSignAndExecuteTransaction();
  const { data, isPending, error, refetch } = useSuiClientQuery("getObject", {
    id,
    options: {
      showContent: true,
      showOwner: true,
    },
  });

  const [waitingForTxn, setWaitingForTxn] = useState("");

  const executeMoveCall = (method: "increment" | "reset") => {
    setWaitingForTxn(method);

    const tx = new Transaction();

    if (method === "reset") {
      tx.moveCall({
        arguments: [tx.object(id), tx.pure.u64(0)],
        target: `${counterPackageId}::counter::set_value`,
      });
    } else {
      tx.moveCall({
        arguments: [tx.object(id)],
        target: `${counterPackageId}::counter::increment`,
      });
    }

    signAndExecute(
      {
        transaction: tx,
      },
      {
        onSuccess: (tx) => {
          suiClient.waitForTransaction({ digest: tx.digest }).then(async () => {
            await refetch();
            setWaitingForTxn("");
          });
        },
      },
    );
  };

  if (isPending) return <ClipLoader size={40} />;

  if (error) return (
    <Callout.Root color="red">
      <Callout.Text>Error: {error.message}</Callout.Text>
    </Callout.Root>
  );

  if (!data.data) return (
    <Callout.Root color="yellow">
      <Callout.Text>Counter not found</Callout.Text>
    </Callout.Root>
  );

  const ownedByCurrentAccount =
    getCounterFields(data.data)?.owner === currentAccount?.address;

  return (
    <Card>
      <Flex direction="column" gap="4">
        <Flex justify="between" align="center">
          <Text size="5" weight="bold">Counter</Text>
          <Badge color="blue" size="2">
            ID: {id.slice(0, 8)}...{id.slice(-6)}
          </Badge>
        </Flex>

        <Flex direction="column" gap="2" align="center">
          <Text size="2" color="gray">Current Count</Text>
          <Text size="9" weight="bold" style={{ color: "var(--blue-9)" }}>
            {getCounterFields(data.data)?.value}
          </Text>
        </Flex>

        <Flex direction="row" gap="2" wrap="wrap">
          <Button
            onClick={() => executeMoveCall("increment")}
            disabled={waitingForTxn !== ""}
            size="3"
            style={{ flex: 1 }}
          >
            {waitingForTxn === "increment" ? (
              <ClipLoader size={16} color="white" />
            ) : (
              "Increment"
            )}
          </Button>
          {ownedByCurrentAccount && (
            <Button
              onClick={() => executeMoveCall("reset")}
              disabled={waitingForTxn !== ""}
              variant="outline"
              size="3"
              style={{ flex: 1 }}
            >
              {waitingForTxn === "reset" ? <ClipLoader size={16} /> : "Reset"}
            </Button>
          )}
        </Flex>

        {ownedByCurrentAccount && (
          <Badge color="green" size="1" style={{ alignSelf: "flex-start" }}>
            You own this counter
          </Badge>
        )}
      </Flex>
    </Card>
  );
}
function getCounterFields(data: SuiObjectData) {
  if (data.content?.dataType !== "moveObject") {
    return null;
  }

  return data.content.fields as { value: number; owner: string };
}
