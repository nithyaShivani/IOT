import { APP_CONFIG } from "../constants/config";
import { SoilCondition, WaterTankCondition } from "../types/sensor";

/**
 * Classifies soil moisture percentage using configured dry and wet limits.
 */
export function getMoistureStatus(
  moisture: number,
  dryLimit: number = APP_CONFIG.MOISTURE_DRY_LIMIT,
  wetLimit: number = APP_CONFIG.MOISTURE_WET_LIMIT
): SoilCondition {
  if (moisture < dryLimit) {
    return "Dry";
  }

  if (moisture < wetLimit) {
    return "Normal";
  }

  return "Wet";
}

/**
 * Returns semantic colors for a soil moisture condition.
 */
export function getMoistureTheme(condition: SoilCondition): {
  color: string;
  badgeBg: string;
  ringColor: string;
} {
  switch (condition) {
    case "Dry":
      return {
        color: "#C2410C",
        badgeBg: "#FFEDD5",
        ringColor: "#FB923C",
      };
    case "Wet":
      return {
        color: "#0369A1",
        badgeBg: "#E0F2FE",
        ringColor: "#38BDF8",
      };
    case "Normal":
    default:
      return {
        color: "#15803D",
        badgeBg: "#DCFCE7",
        ringColor: "#86C99C",
      };
  }
}

/**
 * Classifies ultrasonic water tank level percentage.
 */
export function getWaterTankStatus(
  waterLevel: number,
  lowLimit: number = APP_CONFIG.TANK_LOW_LIMIT
): WaterTankCondition {
  if (waterLevel <= APP_CONFIG.TANK_CRITICAL_LIMIT) {
    return "Empty";
  }
  if (waterLevel <= lowLimit) {
    return "Low";
  }
  if (waterLevel >= 80) {
    return "Full";
  }
  return "Good";
}

/**
 * Formats an ISO timestamp as HH:MM:SS for UI display.
 */
export function formatTimeLabel(isoTimestamp?: string): string {
  if (!isoTimestamp) {
    return "--:--:--";
  }
  const date = new Date(isoTimestamp);
  if (Number.isNaN(date.getTime())) {
    return "--:--:--";
  }
  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}
