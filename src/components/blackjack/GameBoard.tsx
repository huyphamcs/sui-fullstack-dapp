import { Flex, Text, Box, Badge } from "@radix-ui/themes";
import { Card } from "./Card";
import { GAME_STATUS } from "../../utils/blackjackHelpers";

interface GameBoardProps {
  playerCards: number[];
  houseCards: number[];
  playerSum: number;
  houseSum: number;
  gameStatus: number;
}

export function GameBoard({
  playerCards,
  houseCards,
  playerSum,
  houseSum,
  gameStatus,
}: GameBoardProps) {
  const gameInProgress = gameStatus === GAME_STATUS.IN_PROCESS;
  const hideHouseCard = gameInProgress && houseCards.length > 0;

  return (
    <Flex direction="column" gap="6" style={{ width: "100%" }}>
      {/* Dealer's Hand */}
      <Flex direction="column" gap="3">
        <Flex align="center" gap="2">
          <Text size="4" weight="bold">
            Dealer
          </Text>
          <Badge color="purple" variant="soft">
            {hideHouseCard ? "?" : houseSum}
          </Badge>
        </Flex>

        <Flex gap="2" wrap="wrap">
          {houseCards.map((card, index) => (
            <Card
              key={index}
              cardNumber={card}
              hidden={hideHouseCard && index === 1}
            />
          ))}
          {houseCards.length === 0 && (
            <Box
              style={{
                width: "80px",
                height: "112px",
                borderRadius: "8px",
                border: "2px dashed var(--gray-7)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text size="2" color="gray">
                No cards
              </Text>
            </Box>
          )}
        </Flex>
      </Flex>

      {/* Divider */}
      <Box
        style={{
          height: "2px",
          background: "var(--gray-5)",
          width: "100%",
        }}
      />

      {/* Player's Hand */}
      <Flex direction="column" gap="3">
        <Flex align="center" gap="2">
          <Text size="4" weight="bold">
            You
          </Text>
          <Badge color="blue" variant="soft">
            {playerSum}
          </Badge>
          {playerSum > 21 && (
            <Badge color="red" variant="solid">
              BUST!
            </Badge>
          )}
          {playerSum === 21 && playerCards.length === 2 && (
            <Badge color="green" variant="solid">
              BLACKJACK!
            </Badge>
          )}
        </Flex>

        <Flex gap="2" wrap="wrap">
          {playerCards.map((card, index) => (
            <Card key={index} cardNumber={card} />
          ))}
          {playerCards.length === 0 && (
            <Box
              style={{
                width: "80px",
                height: "112px",
                borderRadius: "8px",
                border: "2px dashed var(--gray-7)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text size="2" color="gray">
                No cards
              </Text>
            </Box>
          )}
        </Flex>
      </Flex>
    </Flex>
  );
}
