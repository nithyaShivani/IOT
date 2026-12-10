import { APP_CONFIG } from "../constants/config";
import { SensorData } from "../types/sensor";
import { processSensorData } from "./sensorService";

/**
 * Ensures an ESP32 base URL has an HTTP scheme and no trailing slash.
 */
export function normalizeBaseUrl(url: string): string {
  const trimmed = url.trim().replace(/\/+$/, "");
  if (!trimmed) {
    return APP_CONFIG.DEFAULT_ESP32_URL;
  }
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return `http://${trimmed}`;
}

async function fetchWithTimeout(
  url: string,
  options: RequestInit = {},
  timeoutMs: number = APP_CONFIG.REQUEST_TIMEOUT_MS
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
    });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new Error(`Request timed out after ${timeoutMs}ms`);
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Fetches live sensor readings from the ESP32 (`GET /api/sensor`).
 */
export async function getESP32Data(
  baseUrl: string = APP_CONFIG.DEFAULT_ESP32_URL
): Promise<SensorData> {
  const endpoint = `${normalizeBaseUrl(baseUrl)}/api/sensor`;
  const response = await fetchWithTimeout(endpoint, {
    method: "GET",
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`ESP32 returned HTTP ${response.status}`);
  }

  const raw = (await response.json()) as Record<string, unknown>;
  return processSensorData(raw);
}

/**
 * Commands the ESP32 relay on GPIO26 (`POST /api/pump`).
 */
export async function setESP32Pump(
  pumpOn: boolean,
  baseUrl: string = APP_CONFIG.DEFAULT_ESP32_URL
): Promise<{ pumpStatus: boolean }> {
  const endpoint = `${normalizeBaseUrl(baseUrl)}/api/pump`;
  const response = await fetchWithTimeout(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      pumpStatus: pumpOn,
      state: pumpOn ? "on" : "off",
    }),
  });

  if (!response.ok) {
    throw new Error(`Failed to set pump state (HTTP ${response.status})`);
  }

  try {
    const data = (await response.json()) as Record<string, unknown>;
    if (typeof data.pumpStatus === "boolean") {
      return { pumpStatus: data.pumpStatus };
    }
  } catch {
    // Some ESP32 sketches return empty 200 OK on POST.
  }

  return { pumpStatus: pumpOn };
}

/**
 * Updates automation mode and moisture thresholds on the ESP32 (`POST /api/config`).
 */
export async function setESP32Config(
  config: { autoMode: boolean; dryLimit: number; wetLimit: number },
  baseUrl: string = APP_CONFIG.DEFAULT_ESP32_URL
): Promise<void> {
  const endpoint = `${normalizeBaseUrl(baseUrl)}/api/config`;
  const response = await fetchWithTimeout(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(config),
  });

  if (!response.ok) {
    throw new Error(`Failed to update ESP32 config (HTTP ${response.status})`);
  }
}
