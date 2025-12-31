export const rollDice = (notation: string): { rolls: number[], total: number, notation: string } => {
  // Parse dice notation (e.g., "2d20", "1d6+3", "3d8-2")
  const match = notation.match(/(\d+)?d(\d+)([+-]\d+)?/i);

  if (!match) {
    throw new Error('Invalid dice notation');
  }

  const count = parseInt(match[1] || '1');
  const sides = parseInt(match[2]);
  const modifier = parseInt(match[3] || '0');

  const rolls: number[] = [];
  for (let i = 0; i < count; i++) {
    rolls.push(Math.floor(Math.random() * sides) + 1);
  }

  const total = rolls.reduce((sum, roll) => sum + roll, 0) + modifier;

  return { rolls, total, notation };
};

export const getModifier = (score: number): number => {
  return Math.floor((score - 10) / 2);
};

export const formatModifier = (score: number): string => {
  const mod = getModifier(score);
  return mod >= 0 ? `+${mod}` : `${mod}`;
};
