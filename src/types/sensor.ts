export type SoilCondition = "Dry" | "Normal" | "Wet";

export type WaterTankCondition = "Empty" | "Low" | "Good" | "Full";

export interface SensorData {
  moisture: number;
  temperature: number;
  humidity: number;
  waterLevel: number;
  tankDistanceCm?: number;
  pumpStatus: boolean;
  autoMode?: boolean;
  timestamp: string;
}

export interface HistoryPoint {
  id: string;
  timestamp: string;
  moisture: number;
  temperature: number;
  humidity: number;
  waterLevel: number;
  pumpStatus: boolean;
}

export interface ActivityLogEntry {
  id: string;
  timestamp: string;
  title: string;
  detail: string;
  type: "pump-on" | "pump-off" | "alert" | "mode" | "connection";
}

export interface IrrigationSettings {
  esp32Url: string;
  refreshIntervalMs: number;
  dryLimit: number;
  wetLimit: number;
  tankLowLimit: number;
  demoMode: boolean;
}
