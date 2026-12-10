
export function getMoistureStatus(
  moisture: number
): string {
  if (moisture < 30) {
    return "Dry";
  }

  if (moisture < 70) {
    return "Normal";
  }

  return "Wet";
}
