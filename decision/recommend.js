export function getRecommendation(state) {
  if (!state.shop || state.shop.length === 0) return null;

  // Simple heuristic MVP (replace later)
  const preferredUnits = ['TFT16_Blitzcrank', 'TFT16_Illaoi', 'TFT16_Thresh'];

  for (const champ of state.shop) {
    if (preferredUnits.includes(champ)) {
      return {
        buy: champ,
        replace: state.board[0] || null,
        reason: '+ Frontline strength',
        power: 'HIGH'
      };
    }
  }

  return {
    buy: null,
    reason: 'Save gold',
    power: 'LOW'
  };
}
