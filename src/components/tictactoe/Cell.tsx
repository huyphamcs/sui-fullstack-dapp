import { Box, Text } from "@radix-ui/themes";

interface CellProps {
  value: string; // "X", "O", or ""
  onClick: () => void;
  disabled: boolean;
  isWinningCell?: boolean;
}

export function Cell({ value, onClick, disabled, isWinningCell = false }: CellProps) {
  const getColor = () => {
    if (value === "X") return "#3b82f6"; // blue
    if (value === "O") return "#ef4444"; // red
    return "#9ca3af"; // gray
  };

  return (
    <Box
      onClick={disabled ? undefined : onClick}
      style={{
        width: "100px",
        height: "100px",
        border: "2px solid var(--gray-7)",
        borderRadius: "8px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: disabled || value ? "not-allowed" : "pointer",
        background: isWinningCell
          ? "var(--green-3)"
          : value
          ? "var(--gray-2)"
          : "white",
        transition: "all 0.2s ease",
        boxShadow: isWinningCell
          ? "0 0 10px rgba(34, 197, 94, 0.5)"
          : "0 1px 3px rgba(0, 0, 0, 0.1)",
      }}
      onMouseEnter={(e) => {
        if (!disabled && !value) {
          e.currentTarget.style.background = "var(--gray-3)";
          e.currentTarget.style.transform = "scale(1.05)";
        }
      }}
      onMouseLeave={(e) => {
        if (!disabled && !value) {
          e.currentTarget.style.background = "white";
          e.currentTarget.style.transform = "scale(1)";
        }
      }}
    >
      {value && (
        <Text
          size="9"
          weight="bold"
          style={{
            color: getColor(),
            userSelect: "none",
          }}
        >
          {value}
        </Text>
      )}
    </Box>
  );
}
