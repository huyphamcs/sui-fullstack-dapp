import { useState } from "react";
import { Transaction } from "@mysten/sui/transactions";
import {
  Button,
  Flex,
  Text,
  Card,
  Callout,
  Badge,
  Box,
  Dialog,
  TextField,
} from "@radix-ui/themes";
import {
  useSignAndExecuteTransaction,
  useSuiClient,
  useCurrentAccount,
  useSuiClientQuery,
} from "@mysten/dapp-kit";
import { useNetworkVariable } from "../../networkConfig";
import { ClipLoader } from "react-spinners";
import { TicTacToeBoard } from "./TicTacToeBoard";
import {
  TTT_GAME_STATE,
  getGameStateText,
  getWinningLine,
  getCurrentPlayerSymbol,
} from "../../utils/tictactoeHelpers";

export function TicTacToeGame() {
  const tictactoePackageId = useNetworkVariable("tictactoePackageId");
  const suiClient = useSuiClient();
  const currentAccount = useCurrentAccount();
  const { mutate: signAndExecute } = useSignAndExecuteTransaction();

  const [gameId, setGameId] = useState<string>("");
  const [joinGameId, setJoinGameId] = useState<string>("");
  const [showJoinDialog, setShowJoinDialog] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [error, setError] = useState("");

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
      refetchInterval: 2000,
    }
  );

  const gameContent = gameData?.data?.content;
  const gameFields =
    gameContent?.dataType === "moveObject" ? (gameContent.fields as Record<string, any>) : null;

  const playerX = (gameFields?.x as string) || "";
  const playerO = (gameFields?.o as string) || "";
  const moves = (gameFields?.moves as number[]) || [];
  const turn = (gameFields?.turn as number) || 0;
  const state = (gameFields?.state as number) || TTT_GAME_STATE.NOT_BEGIN;
  const winner = (gameFields?.winner as string) || "0x0";

  const isPlayerX =
    currentAccount?.address.toLowerCase() === playerX.toLowerCase();
  const isPlayerO =
    currentAccount?.address.toLowerCase() === playerO.toLowerCase();
  const isMyTurn =
    (turn % 2 === 0 && isPlayerX) || (turn % 2 === 1 && isPlayerO);
  const currentSymbol = getCurrentPlayerSymbol(turn);
  const winningLine = getWinningLine(moves);

  const handleCreateGame = () => {
    if (!currentAccount) {
      setError("Please connect your wallet");
      return;
    }

    setWaiting(true);
    setError("");

    const tx = new Transaction();

    tx.moveCall({
      target: `${tictactoePackageId}::tic_tac_toe::new_game`,
    });

    signAndExecute(
      { transaction: tx },
      {
        onSuccess: async (result) => {
          await suiClient.waitForTransaction({ digest: result.digest });

          const txResponse = await suiClient.getTransactionBlock({
            digest: result.digest,
            options: { showObjectChanges: true },
          });

          const createdGame = txResponse.objectChanges?.find(
            (change) =>
              change.type === "created" &&
              change.objectType.includes("::tic_tac_toe::Game")
          );

          if (createdGame && createdGame.type === "created") {
            setGameId(createdGame.objectId);
          }

          setWaiting(false);
        },
        onError: (err) => {
          setWaiting(false);
          setError(err.message || "Failed to create game");
        },
      }
    );
  };

  const handleJoinGame = () => {
    if (!currentAccount) {
      setError("Please connect your wallet");
      return;
    }

    if (!joinGameId.trim()) {
      setError("Please enter a game ID");
      return;
    }

    setWaiting(true);
    setError("");

    const tx = new Transaction();

    tx.moveCall({
      target: `${tictactoePackageId}::tic_tac_toe::join_game`,
      arguments: [tx.object(joinGameId)],
    });

    signAndExecute(
      { transaction: tx },
      {
        onSuccess: async (result) => {
          await suiClient.waitForTransaction({ digest: result.digest });
          setGameId(joinGameId);
          setJoinGameId("");
          setShowJoinDialog(false);
          setWaiting(false);
          await refetch();
        },
        onError: (err) => {
          setWaiting(false);
          setError(err.message || "Failed to join game");
        },
      }
    );
  };

  const handlePlaceMark = (position: number) => {
    if (!currentAccount || !gameId || !isMyTurn) return;

    setWaiting(true);
    setError("");

    const tx = new Transaction();

    tx.moveCall({
      target: `${tictactoePackageId}::tic_tac_toe::place_mark`,
      arguments: [tx.object(gameId), tx.pure.u64(position)],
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
          setError(err.message || "Failed to place mark");
        },
      }
    );
  };

  const handleNewGame = () => {
    setGameId("");
    setError("");
  };

  const gameEnded = state === TTT_GAME_STATE.ENDED;
  const gameInProgress = state === TTT_GAME_STATE.IN_PROCESS;
  const waitingForOpponent = state === TTT_GAME_STATE.NOT_BEGIN && !!playerX && !playerO;

  return (
    <Flex direction="column" gap="4">
      <Text size="6" weight="bold">
        Tic-Tac-Toe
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
              Start or Join a Game
            </Text>

            <Flex gap="2">
              <Button
                size="3"
                onClick={handleCreateGame}
                disabled={waiting || tictactoePackageId === "0xTODO" || !currentAccount}
                style={{ flex: 1 }}
              >
                {waiting ? (
                  <Flex align="center" gap="2">
                    <ClipLoader size={16} color="white" />
                    <Text>Creating...</Text>
                  </Flex>
                ) : (
                  "Create New Game"
                )}
              </Button>

              <Button
                size="3"
                variant="outline"
                onClick={() => setShowJoinDialog(true)}
                disabled={!currentAccount}
                style={{ flex: 1 }}
              >
                Join Existing Game
              </Button>
            </Flex>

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
              <Flex justify="between" align="center" wrap="wrap" gap="2">
                <Badge color="blue" size="2">
                  Game ID: {gameId.slice(0, 8)}...{gameId.slice(-6)}
                </Badge>
                <Badge
                  color={
                    gameInProgress
                      ? "green"
                      : gameEnded
                      ? "gray"
                      : "yellow"
                  }
                  size="2"
                >
                  {getGameStateText(state)}
                </Badge>
              </Flex>

              {waitingForOpponent && (
                <Callout.Root color="blue">
                  <Callout.Text>
                    Waiting for opponent to join. Share this game ID: {gameId}
                  </Callout.Text>
                </Callout.Root>
              )}

              <Flex direction="column" gap="2">
                <Flex gap="4" wrap="wrap">
                  <Box>
                    <Text size="2" color="gray">
                      Player X {isPlayerX && "(You)"}
                    </Text>
                    <Text size="2" style={{ fontFamily: "monospace" }}>
                      {playerX ? `${playerX.slice(0, 8)}...${playerX.slice(-6)}` : "Waiting..."}
                    </Text>
                  </Box>
                  <Box>
                    <Text size="2" color="gray">
                      Player O {isPlayerO && "(You)"}
                    </Text>
                    <Text size="2" style={{ fontFamily: "monospace" }}>
                      {playerO ? `${playerO.slice(0, 8)}...${playerO.slice(-6)}` : "Waiting..."}
                    </Text>
                  </Box>
                </Flex>

                {gameInProgress && (
                  <Badge
                    color={isMyTurn ? "green" : "orange"}
                    size="2"
                    style={{ alignSelf: "flex-start" }}
                  >
                    {isMyTurn
                      ? `Your turn (${currentSymbol})`
                      : `Opponent's turn (${currentSymbol})`}
                  </Badge>
                )}

                {gameEnded && winner !== "0x0" && (
                  <Badge
                    color={
                      winner.toLowerCase() === currentAccount?.address.toLowerCase()
                        ? "green"
                        : "red"
                    }
                    size="2"
                    style={{ alignSelf: "flex-start" }}
                  >
                    {winner.toLowerCase() === currentAccount?.address.toLowerCase()
                      ? "You won!"
                      : "You lost!"}
                  </Badge>
                )}

                {gameEnded && winner === "0x0" && (
                  <Badge color="gray" size="2" style={{ alignSelf: "flex-start" }}>
                    It's a tie!
                  </Badge>
                )}
              </Flex>

              <Flex justify="center">
                <TicTacToeBoard
                  moves={moves}
                  onCellClick={handlePlaceMark}
                  disabled={!isMyTurn || waiting || !gameInProgress}
                  winningLine={winningLine || undefined}
                />
              </Flex>

              {gameEnded && (
                <Button onClick={handleNewGame} variant="soft" size="3">
                  New Game
                </Button>
              )}
            </Flex>
          </Card>
        </Flex>
      )}

      {/* Join Game Dialog */}
      <Dialog.Root open={showJoinDialog} onOpenChange={setShowJoinDialog}>
        <Dialog.Content>
          <Dialog.Title>Join Existing Game</Dialog.Title>
          <Flex direction="column" gap="4" mt="4">
            <TextField.Root
              placeholder="Enter game ID"
              value={joinGameId}
              onChange={(e) => setJoinGameId(e.target.value)}
              disabled={waiting}
            />

            <Flex gap="2">
              <Button
                onClick={() => setShowJoinDialog(false)}
                variant="soft"
                style={{ flex: 1 }}
                disabled={waiting}
              >
                Cancel
              </Button>
              <Button
                onClick={handleJoinGame}
                variant="solid"
                style={{ flex: 1 }}
                disabled={waiting || !joinGameId.trim()}
              >
                {waiting ? (
                  <Flex align="center" gap="2">
                    <ClipLoader size={16} color="white" />
                    <Text>Joining...</Text>
                  </Flex>
                ) : (
                  "Join Game"
                )}
              </Button>
            </Flex>
          </Flex>
        </Dialog.Content>
      </Dialog.Root>
    </Flex>
  );
}
