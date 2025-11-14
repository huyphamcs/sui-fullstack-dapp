import { useState } from "react";
import { Transaction } from "@mysten/sui/transactions";
import {
  Button,
  Flex,
  Text,
  TextField,
  Card,
  Callout,
  Dialog,
  Badge,
} from "@radix-ui/themes";
import {
  useSignAndExecuteTransaction,
  useSuiClient,
  useCurrentAccount,
  useSuiClientQuery,
} from "@mysten/dapp-kit";
import { useNetworkVariable } from "../../networkConfig";
import { ClipLoader } from "react-spinners";
import { GameBoard } from "./GameBoard";
import {
  GAME_STATUS,
  getResultMessage,
  formatSUI,
  suiToMist,
  validateBet,
} from "../../utils/blackjackHelpers";

const RANDOM_ID = "0x8"; // Sui Random object

export function BlackjackGame() {
  const blackjackPackageId = useNetworkVariable("blackjackPackageId");
  const suiClient = useSuiClient();
  const currentAccount = useCurrentAccount();
  const { mutate: signAndExecute } = useSignAndExecuteTransaction();

  const [gameId, setGameId] = useState<string>("");
  const [betAmount, setBetAmount] = useState("0.1");
  const [houseDataId, setHouseDataId] = useState<string>("");
  const [waiting, setWaiting] = useState(false);
  const [error, setError] = useState("");
  const [showResult, setShowResult] = useState(false);

  // Fetch game data
  const { data: gameData, refetch } = useSuiClientQuery(
    "getObject",
    {
      id: gameId,
      options: {
        showContent: true,
        showOwner: true,
      },
    },
    {
      enabled: !!gameId,
      refetchInterval: 2000, // Poll every 2 seconds
    }
  );

  // Get balance
  const { data: balanceData } = useSuiClientQuery(
    "getBalance",
    { owner: currentAccount?.address ?? "" },
    { enabled: !!currentAccount }
  );

  const gameContent = gameData?.data?.content;
  const gameFields =
    gameContent?.dataType === "moveObject" ? (gameContent.fields as Record<string, any>) : null;

  const playerCards = (gameFields?.playerCards as number[]) || [];
  const houseCards = (gameFields?.houseCards as number[]) || [];
  const playerSum = (gameFields?.playerSum as number) || 0;
  const houseSum = (gameFields?.houseSum as number) || 0;
  const gameStatus = (gameFields?.status as number) || GAME_STATUS.NOT_BEGIN;
  const winner = (gameFields?.winner as string) || "0x0";

  const handleNewGame = () => {
    if (!currentAccount) {
      setError("Please connect your wallet");
      return;
    }

    if (!houseDataId.trim()) {
      setError("Please enter the HouseData ID");
      return;
    }

    const bet = parseFloat(betAmount);
    const validation = validateBet(bet, BigInt(balanceData?.totalBalance || 0));

    if (!validation.valid) {
      setError(validation.error || "Invalid bet");
      return;
    }

    setWaiting(true);
    setError("");

    const tx = new Transaction();
    const betMist = suiToMist(bet);

    // Split coins for bet
    const [coin] = tx.splitCoins(tx.gas, [betMist]);

    // Create new game
    tx.moveCall({
      target: `${blackjackPackageId}::blackjack::new_game`,
      arguments: [
        tx.object(RANDOM_ID),
        coin,
        tx.object(houseDataId),
      ],
    });

    signAndExecute(
      { transaction: tx },
      {
        onSuccess: async (result) => {
          await suiClient.waitForTransaction({ digest: result.digest });

          // Extract game ID from created objects
          const txResponse = await suiClient.getTransactionBlock({
            digest: result.digest,
            options: { showObjectChanges: true },
          });

          const createdGame = txResponse.objectChanges?.find(
            (change) =>
              change.type === "created" &&
              change.objectType.includes("::blackjack::Game")
          );

          if (createdGame && createdGame.type === "created") {
            setGameId(createdGame.objectId);
          }

          setWaiting(false);
          setShowResult(false);
        },
        onError: (err) => {
          setWaiting(false);
          setError(err.message || "Failed to create game");
        },
      }
    );
  };

  const handleHit = () => {
    if (!currentAccount || !gameId) return;

    setWaiting(true);
    setError("");

    const tx = new Transaction();

    tx.moveCall({
      target: `${blackjackPackageId}::blackjack::hit`,
      arguments: [tx.object(gameId), tx.object(RANDOM_ID), tx.object(houseDataId)],
    });

    signAndExecute(
      { transaction: tx },
      {
        onSuccess: async (result) => {
          await suiClient.waitForTransaction({ digest: result.digest });
          await refetch();
          setWaiting(false);
        },
        onError: (err) => {
          setWaiting(false);
          setError(err.message || "Failed to hit");
        },
      }
    );
  };

  const handleStand = () => {
    if (!currentAccount || !gameId) return;

    setWaiting(true);
    setError("");

    const tx = new Transaction();

    tx.moveCall({
      target: `${blackjackPackageId}::blackjack::stand`,
      arguments: [tx.object(gameId), tx.object(RANDOM_ID)],
    });

    signAndExecute(
      { transaction: tx },
      {
        onSuccess: async (result) => {
          await suiClient.waitForTransaction({ digest: result.digest });
          await refetch();
          setWaiting(false);
          setShowResult(true);
        },
        onError: (err) => {
          setWaiting(false);
          setError(err.message || "Failed to stand");
        },
      }
    );
  };

  const handleNewGameAfterEnd = () => {
    setGameId("");
    setShowResult(false);
    setError("");
  };

  const gameEnded = gameStatus === GAME_STATUS.ENDED;
  const canHit = gameStatus === GAME_STATUS.IN_PROCESS && !waiting && playerSum < 21;
  const canStand = gameStatus === GAME_STATUS.IN_PROCESS && !waiting;

  return (
    <Flex direction="column" gap="4">
      <Text size="6" weight="bold">
        Blackjack
      </Text>

      {error && (
        <Callout.Root color="red">
          <Callout.Text>{error}</Callout.Text>
        </Callout.Root>
      )}

      {!gameId ? (
        <Card>
          <Flex direction="column" gap="4">
            <Text size="4" weight="medium">
              Start New Game
            </Text>

            <Flex direction="column" gap="2">
              <Text size="2" weight="medium">
                HouseData ID
              </Text>
              <TextField.Root
                placeholder="Enter HouseData object ID"
                value={houseDataId}
                onChange={(e) => setHouseDataId(e.target.value)}
                disabled={waiting}
              />
              <Text size="1" color="gray">
                Get this from the Admin panel after initializing the house
              </Text>
            </Flex>

            <Flex direction="column" gap="2">
              <Text size="2" weight="medium">
                Bet Amount (SUI)
              </Text>
              <TextField.Root
                placeholder="0.1"
                type="number"
                step="0.1"
                min="0.01"
                value={betAmount}
                onChange={(e) => setBetAmount(e.target.value)}
                disabled={waiting}
              />
              {balanceData && (
                <Text size="1" color="gray">
                  Balance: {formatSUI(balanceData.totalBalance)} SUI
                </Text>
              )}
            </Flex>

            <Button
              size="3"
              onClick={handleNewGame}
              // onClick={() => {}}
              disabled={waiting || blackjackPackageId === "0xTODO" || !currentAccount}
            >
              {waiting ? (
                <Flex align="center" gap="2">
                  <ClipLoader size={16} color="white" />
                  <Text>Creating Game...</Text>
                </Flex>
              ) : (
                "Deal Cards"
              )}
            </Button>

            {!currentAccount && (
              <Text size="1" color="red">
                Please connect your wallet to play
              </Text>
            )}
          </Flex>
        </Card>
      ) : (
        <Flex direction="column" gap="4">
          <Card>
            <Flex direction="column" gap="4">
              <Flex justify="between" align="center">
                <Badge color="blue" size="2">
                  Game ID: {gameId.slice(0, 8)}...{gameId.slice(-6)}
                </Badge>
                <Badge
                  color={
                    gameStatus === GAME_STATUS.IN_PROCESS
                      ? "green"
                      : gameStatus === GAME_STATUS.ENDED
                      ? "gray"
                      : "yellow"
                  }
                  size="2"
                >
                  {gameStatus === GAME_STATUS.IN_PROCESS
                    ? "In Progress"
                    : gameStatus === GAME_STATUS.ENDED
                    ? "Ended"
                    : "Not Started"}
                </Badge>
              </Flex>

              <GameBoard
                playerCards={playerCards}
                houseCards={houseCards}
                playerSum={playerSum}
                houseSum={houseSum}
                gameStatus={gameStatus}
              />

              <Flex gap="2" wrap="wrap">
                <Button
                  onClick={handleHit}
                  disabled={!canHit}
                  variant="solid"
                  color="blue"
                  style={{ flex: 1 }}
                >
                  {waiting ? <ClipLoader size={16} color="white" /> : "Hit"}
                </Button>

                <Button
                  onClick={handleStand}
                  disabled={!canStand}
                  variant="solid"
                  color="orange"
                  style={{ flex: 1 }}
                >
                  {waiting ? <ClipLoader size={16} color="white" /> : "Stand"}
                </Button>

                {gameEnded && (
                  <Button
                    onClick={handleNewGameAfterEnd}
                    variant="solid"
                    color="green"
                    style={{ flex: 1 }}
                  >
                    New Game
                  </Button>
                )}
              </Flex>
            </Flex>
          </Card>

          {/* Result Dialog */}
          <Dialog.Root open={showResult && gameEnded}>
            <Dialog.Content style={{ maxWidth: "500px" }}>
              <Dialog.Title>
                <Text size="6" weight="bold">
                  🎲 Game Over!
                </Text>
              </Dialog.Title>
              <Flex direction="column" gap="4" mt="4">
                {/* Result Message */}
                <Card>
                  <Flex direction="column" gap="2" align="center">
                    <Text size="5" weight="bold" align="center">
                      {getResultMessage(
                        playerSum,
                        houseSum,
                        winner,
                        currentAccount?.address || ""
                      )}
                    </Text>
                  </Flex>
                </Card>

                {/* Game Stats */}
                <Card>
                  <Flex direction="column" gap="3">
                    <Text size="3" weight="bold">Game Summary</Text>
                    
                    <Flex justify="between" align="center">
                      <Text size="2" color="gray">Your Hand:</Text>
                      <Badge color="blue" size="2">
                        <Text size="3" weight="bold">{playerSum}</Text>
                      </Badge>
                    </Flex>

                    <Flex justify="between" align="center">
                      <Text size="2" color="gray">Dealer Hand:</Text>
                      <Badge color="orange" size="2">
                        <Text size="3" weight="bold">{houseSum}</Text>
                      </Badge>
                    </Flex>

                    <Flex justify="between" align="center">
                      <Text size="2" color="gray">Your Cards:</Text>
                      <Text size="2" style={{ fontFamily: "monospace" }}>
                        {playerCards.map((card) => `[${card}]`).join(" ")}
                      </Text>
                    </Flex>

                    <Flex justify="between" align="center">
                      <Text size="2" color="gray">Dealer Cards:</Text>
                      <Text size="2" style={{ fontFamily: "monospace" }}>
                        {houseCards.map((card) => `[${card}]`).join(" ")}
                      </Text>
                    </Flex>

                    <Flex justify="between" align="center">
                      <Text size="2" color="gray">Winner:</Text>
                      <Badge 
                        color={
                          winner.toLowerCase() === currentAccount?.address.toLowerCase()
                            ? "green"
                            : winner === "0x0"
                            ? "gray"
                            : "red"
                        }
                        size="2"
                      >
                        {winner.toLowerCase() === currentAccount?.address.toLowerCase()
                          ? "You Win! 🎉"
                          : winner === "0x0"
                          ? "Tie"
                          : "House Wins"}
                      </Badge>
                    </Flex>

                    <Flex justify="between" align="center">
                      <Text size="2" color="gray">Bet Amount:</Text>
                      <Text size="2" weight="bold">{betAmount} SUI</Text>
                    </Flex>

                    <Flex justify="between" align="center">
                      <Text size="2" color="gray">Game ID:</Text>
                      <Text 
                        size="1" 
                        style={{ fontFamily: "monospace", fontSize: "10px" }}
                      >
                        {gameId.slice(0, 12)}...{gameId.slice(-8)}
                      </Text>
                    </Flex>
                  </Flex>
                </Card>

                {/* Action Button */}
                <Button
                  onClick={handleNewGameAfterEnd}
                  variant="solid"
                  color="green"
                  size="3"
                >
                  Start New Game
                </Button>
              </Flex>
            </Dialog.Content>
          </Dialog.Root>
        </Flex>
      )}
    </Flex>
  );
}
