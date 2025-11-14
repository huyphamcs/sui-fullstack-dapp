import { Box, Flex, Text } from "@radix-ui/themes";
import { getCardInfo } from "../../utils/cardHelpers";

interface CardProps {
  cardNumber: number;
  hidden?: boolean;
}

export function Card({ cardNumber, hidden = false }: CardProps) {
  if (hidden) {
    return (
      <Box
        style={{
          width: "80px",
          height: "112px",
          borderRadius: "8px",
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          border: "2px solid var(--gray-8)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
        }}
      >
        <Text size="6" weight="bold" style={{ color: "white", opacity: 0.5 }}>
          ?
        </Text>
      </Box>
    );
  }

  const card = getCardInfo(cardNumber);

  return (
    <Box
      style={{
        width: "80px",
        height: "112px",
        borderRadius: "8px",
        background: "white",
        border: "2px solid var(--gray-8)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "8px",
        position: "relative",
        boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
      }}
    >
      <Flex direction="column" align="center" gap="1">
        <Text
          size="5"
          weight="bold"
          style={{ color: card.color === "red" ? "#dc2626" : "#1f2937" }}
        >
          {card.rank}
        </Text>
        <Text
          size="6"
          style={{ color: card.color === "red" ? "#dc2626" : "#1f2937" }}
        >
          {card.suit}
        </Text>
      </Flex>

      <Text
        size="5"
        weight="bold"
        style={{
          color: card.color === "red" ? "#dc2626" : "#1f2937",
          transform: "rotate(180deg)",
        }}
      >
        {card.rank}
      </Text>
    </Box>
  );
}
