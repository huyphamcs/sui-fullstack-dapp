import { Box, Flex } from "@radix-ui/themes";
import { Cell } from "./Cell";
import { TTT_MOVE } from "../../utils/tictactoeHelpers";

interface TicTacToeBoardProps {
  moves: number[]; // Array of 9 numbers: 5=empty, 10=X, 15=O
  onCellClick: (position: number) => void;
  disabled: boolean;
  winningLine?: number[];
}

export function TicTacToeBoard({
  moves,
  onCellClick,
  disabled,
  winningLine = [],
}: TicTacToeBoardProps) {
  const getCellValue = (index: number): string => {
    const move = moves[index] || TTT_MOVE.EMPTY;
    if (move === TTT_MOVE.MOVE_X) return "X";
    if (move === TTT_MOVE.MOVE_O) return "O";
    return "";
  };

  return (
    <Box
      style={{
        display: "inline-block",
        padding: "16px",
        background: "var(--gray-4)",
        borderRadius: "12px",
      }}
    >
      <Flex direction="column" gap="2">
        {[0, 1, 2].map((row) => (
          <Flex key={row} gap="2">
            {[0, 1, 2].map((col) => {
              const position = row * 3 + col;
              return (
                <Cell
                  key={position}
                  value={getCellValue(position)}
                  onClick={() => onCellClick(position)}
                  disabled={disabled || getCellValue(position) !== ""}
                  isWinningCell={winningLine.includes(position)}
                />
              );
            })}
          </Flex>
        ))}
      </Flex>
    </Box>
  );
}
