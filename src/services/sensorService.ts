import { SensorData } from "../types/sensor";

function toFiniteNumber(value: unknown, fallback: number): number {
  const num = typeof value === "number" ? value : Number(value);
  return Number.isFinite(num) ? num : fallback;
}

export function clampPercentage(value: unknown, fallback = 0): number {
  const num = toFiniteNumber(value, fallback);
  return Math.round(Math.max(0, Math.min(100, num)));
}

/**
 * Normalizes raw JSON payloads from the ESP32 into validated SensorData.
 */
export function processSensorData(
  data: Partial<SensorData> & Record<string, unknown>
): SensorData {
  const rawPump =
    typeof data.pumpStatus === "boolean"
      ? data.pumpStatus
      : Boolean(data.pump ?? data.relay ?? false);

  const rawTankLevel = data.waterLevel ?? data.tankLevel ?? 75;
  const rawDistance = data.tankDistanceCm ?? data.distance;

  return {
    moisture: clampPercentage(data.moisture, 0),
    temperature: Math.round(toFiniteNumber(data.temperature, 0) * 10) / 10,
    humidity: clampPercentage(data.humidity, 0),
    waterLevel: clampPercentage(rawTankLevel, 75),
    tankDistanceCm:
      rawDistance !== undefined
        ? Math.round(toFiniteNumber(rawDistance, 0) * 10) / 10
        : undefined,
    pumpStatus: rawPump,
    autoMode:
      typeof data.autoMode === "boolean"
        ? data.autoMode
        : typeof data.auto === "boolean"
          ? data.auto
          : undefined,
    timestamp:
      typeof data.timestamp === "string" && data.timestamp.length > 0
        ? data.timestamp
        : new Date().toISOString(),
  };
}
