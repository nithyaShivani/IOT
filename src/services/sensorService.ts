
import { SensorData } from "../types/sensor";

export function processSensorData(
  data: SensorData
): SensorData {
  return {
    ...data,
    moisture: Math.max(
      0,
      Math.min(100, data.moisture)
    ),
  };
}
