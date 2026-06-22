export function calculateVelocityLoss(validVelocities: number[]): number | null {
  if (validVelocities.length < 3) return null;
  const fastestTwo = [...validVelocities.slice(0, 3)].sort((a, b) => b - a).slice(0, 2);
  const reference = (fastestTwo[0] + fastestTwo[1]) / 2;
  return reference > 0 ? (reference - validVelocities.at(-1)!) / reference * 100 : null;
}
