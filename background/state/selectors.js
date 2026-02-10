export function weakestBoardUnit(board) {
  if (!board.length) return null;
  return board[board.length - 1];
}
