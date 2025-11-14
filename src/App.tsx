import { ConnectButton, useCurrentAccount } from "@mysten/dapp-kit";
import { isValidSuiObjectId } from "@mysten/sui/utils";
import { Box, Container, Flex, Heading, Tabs, Text } from "@radix-ui/themes";
import { useState } from "react";
import { Counter } from "./Counter";
import { CreateCounter } from "./CreateCounter";
import { BlackjackGame } from "./components/blackjack/BlackjackGame";
import { BlackjackAdmin } from "./components/blackjack/BlackjackAdmin";
import { TicTacToeGame } from "./components/tictactoe/TicTacToeGame";
import { WalletButton } from "./components/WalletButton";

function App() {
  const currentAccount = useCurrentAccount();
  const [counterId, setCounter] = useState(() => {
    const hash = window.location.hash.slice(1);
    return isValidSuiObjectId(hash) ? hash : null;
  });

  return (
    <>
      <Flex
        position="sticky"
        px="4"
        py="2"
        justify="between"
        align="center"
        style={{
          borderBottom: "1px solid var(--gray-a2)",
          background: "black",
          zIndex: 100,
        }}
      >
        <Box>
          <Heading>Sui Games DApp</Heading>
          <Text size="2" color="gray">
            Play Blackjack, Tic-Tac-Toe, or test the Counter
          </Text>
        </Box>

        <Box>
          <WalletButton />
        </Box>
      </Flex>

      <Container>
        <Container
          mt="5"
          pt="2"
          px="4"
          pb="8"
          style={{ minHeight: "calc(100vh - 100px)" }}
        >
          {!currentAccount ? (
            <Flex
              direction="column"
              gap="4"
              align="center"
              justify="center"
              style={{ minHeight: 400 }}
            >
              <Heading size="6">Welcome to Sui Games DApp</Heading>
              <Text size="4" color="gray">
                Please connect your wallet to start playing
              </Text>
              <ConnectButton />
            </Flex>
          ) : (
            <Tabs.Root defaultValue="blackjack">
              <Tabs.List size="2">
                <Tabs.Trigger value="blackjack">Blackjack</Tabs.Trigger>
                <Tabs.Trigger value="tictactoe">Tic-Tac-Toe</Tabs.Trigger>
                <Tabs.Trigger value="counter">Counter</Tabs.Trigger>
                <Tabs.Trigger value="admin">Admin</Tabs.Trigger>
              </Tabs.List>

              <Box pt="4">
                <Tabs.Content value="blackjack">
                  <BlackjackGame />
                </Tabs.Content>

                <Tabs.Content value="tictactoe">
                  <TicTacToeGame />
                </Tabs.Content>

                <Tabs.Content value="counter">
                  <Flex direction="column" gap="4">
                    <Text size="6" weight="bold">
                      Counter Demo
                    </Text>
                    {counterId ? (
                      <Flex direction="column" gap="4">
                        <Counter id={counterId} />
                        <Text
                          size="2"
                          color="blue"
                          style={{ cursor: "pointer" }}
                          onClick={() => {
                            window.location.hash = "";
                            setCounter(null);
                          }}
                        >
                          ← Create new counter
                        </Text>
                      </Flex>
                    ) : (
                      <CreateCounter
                        onCreated={(id) => {
                          window.location.hash = id;
                          setCounter(id);
                        }}
                      />
                    )}
                  </Flex>
                </Tabs.Content>

                <Tabs.Content value="admin">
                  <Flex direction="column" gap="4">
                    <Text size="6" weight="bold">
                      Admin Panel
                    </Text>
                    <BlackjackAdmin />
                  </Flex>
                </Tabs.Content>
              </Box>
            </Tabs.Root>
          )}
        </Container>
      </Container>
    </>
  );
}

export default App;
