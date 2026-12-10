import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { APP_CONFIG } from "../constants/config";
import {
  getESP32Data,
  normalizeBaseUrl,
  setESP32Config,
  setESP32Pump,
} from "../services/esp32Service";
import {
  ActivityLogEntry,
  HistoryPoint,
  IrrigationSettings,
  SensorData,
} from "../types/sensor";

interface IrrigationContextValue {
  sensorData: SensorData | null;
  connected: boolean;
  isFetching: boolean;
  isPumpUpdating: boolean;
  lastError: string | null;
  autoMode: boolean;
  history: HistoryPoint[];
  activityLog: ActivityLogEntry[];
  settings: IrrigationSettings;
  manualTimerRemainingSec: number;
  refreshNow: () => Promise<void>;
  togglePump: () => Promise<void>;
  setPump: (nextOn: boolean, reason?: string) => Promise<void>;
  startTimedWatering: (seconds: number) => Promise<void>;
  cancelTimedWatering: () => void;
  setAutoMode: (enabled: boolean) => Promise<void>;
  updateSettings: (patch: Partial<IrrigationSettings>) => void;
  resetSettings: () => void;
  clearHistory: () => void;
  testConnection: () => Promise<boolean>;
}

const DEFAULT_SETTINGS: IrrigationSettings = {
  esp32Url: APP_CONFIG.DEFAULT_ESP32_URL,
  refreshIntervalMs: APP_CONFIG.REFRESH_INTERVAL,
  dryLimit: APP_CONFIG.MOISTURE_DRY_LIMIT,
  wetLimit: APP_CONFIG.MOISTURE_WET_LIMIT,
  tankLowLimit: APP_CONFIG.TANK_LOW_LIMIT,
  demoMode: false,
};

const IrrigationContext = createContext<IrrigationContextValue | null>(null);

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function createInitialSimulationData(autoMode: boolean): SensorData {
  return {
    moisture: 48,
    temperature: 28.2,
    humidity: 66,
    waterLevel: 78,
    tankDistanceCm: 6.4,
    pumpStatus: false,
    autoMode,
    timestamp: new Date().toISOString(),
  };
}

function createSeedHistory(): HistoryPoint[] {
  const baseValues = [34, 31, 28, 39, 52, 63, 58, 52, 48];
  const now = Date.now();
  return baseValues.map((moisture, idx) => {
    const ts = new Date(
      now - (baseValues.length - 1 - idx) * 60_000
    ).toISOString();
    return {
      id: `seed-${idx}`,
      timestamp: ts,
      moisture,
      temperature: 27.5 + (idx % 3) * 0.4,
      humidity: 64 + (idx % 4),
      waterLevel: Math.max(25, 86 - idx),
      pumpStatus: idx === 2 || idx === 3 || idx === 4,
    };
  });
}

export function IrrigationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, setSettings] =
    useState<IrrigationSettings>(DEFAULT_SETTINGS);
  const [sensorData, setSensorData] = useState<SensorData | null>(null);
  const [connected, setConnected] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const [isPumpUpdating, setIsPumpUpdating] = useState(false);
  const [lastError, setLastError] = useState<string | null>(null);
  const [autoMode, setAutoModeState] = useState(true);
  const [history, setHistory] = useState<HistoryPoint[]>([]);
  const [activityLog, setActivityLog] = useState<ActivityLogEntry[]>([]);
  const [manualTimerRemainingSec, setManualTimerRemainingSec] = useState(0);

  const prevPumpRef = useRef<boolean | null>(null);
  const prevConnectedRef = useRef<boolean | null>(null);
  const simDataRef = useRef<SensorData>(createInitialSimulationData(true));
  const settingsRef = useRef(settings);
  const autoModeRef = useRef(autoMode);
  const latestWaterLevelRef = useRef<number>(100);

  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  useEffect(() => {
    autoModeRef.current = autoMode;
  }, [autoMode]);

  useEffect(() => {
    if (sensorData) {
      latestWaterLevelRef.current = sensorData.waterLevel;
    }
  }, [sensorData]);

  const appendLog = useCallback(
    (
      title: string,
      detail: string,
      type: ActivityLogEntry["type"]
    ) => {
      const entry: ActivityLogEntry = {
        id: makeId("log"),
        timestamp: new Date().toISOString(),
        title,
        detail,
        type,
      };
      setActivityLog((prev) =>
        [entry, ...prev].slice(0, APP_CONFIG.MAX_ACTIVITY_LOGS)
      );
    },
    []
  );

  const recordReading = useCallback(
    (reading: SensorData) => {
      setSensorData(reading);
      setHistory((prev) => {
        const point: HistoryPoint = {
          id: makeId("pt"),
          timestamp: reading.timestamp,
          moisture: reading.moisture,
          temperature: reading.temperature,
          humidity: reading.humidity,
          waterLevel: reading.waterLevel,
          pumpStatus: reading.pumpStatus,
        };
        return [...prev, point].slice(-APP_CONFIG.MAX_HISTORY_POINTS);
      });

      if (
        prevPumpRef.current !== null &&
        prevPumpRef.current !== reading.pumpStatus
      ) {
        appendLog(
          reading.pumpStatus ? "Water Pump ON" : "Water Pump OFF",
          `Soil moisture at ${reading.moisture}% • Tank ${reading.waterLevel}%`,
          reading.pumpStatus ? "pump-on" : "pump-off"
        );
      }
      prevPumpRef.current = reading.pumpStatus;
    },
    [appendLog]
  );

  const stepSimulation = useCallback(() => {
    const current = simDataRef.current;
    const cfg = settingsRef.current;
    const isAuto = autoModeRef.current;

    let nextPump = current.pumpStatus;
    let nextMoisture = current.moisture;
    let nextWaterLevel = current.waterLevel;

    if (nextPump) {
      nextMoisture = Math.min(100, current.moisture + 3);
      nextWaterLevel = Math.max(0, current.waterLevel - 1);
    } else {
      nextMoisture = Math.max(8, current.moisture - 1);
    }

    if (nextWaterLevel <= APP_CONFIG.TANK_CRITICAL_LIMIT && nextPump) {
      nextPump = false;
      appendLog(
        "Safety Shutoff",
        "Water tank critically low — pump stopped automatically",
        "alert"
      );
    } else if (isAuto) {
      if (
        nextMoisture < cfg.dryLimit &&
        nextWaterLevel > APP_CONFIG.TANK_CRITICAL_LIMIT
      ) {
        nextPump = true;
      } else if (nextMoisture >= cfg.wetLimit) {
        nextPump = false;
      }
    }

    const tempWave = Math.sin(Date.now() / 12_000) * 0.6;
    const humidityWave = Math.cos(Date.now() / 15_000) * 2;
    const nextTemp = Math.round((28.0 + tempWave) * 10) / 10;
    const nextHumidity = Math.max(
      30,
      Math.min(95, Math.round(68 + humidityWave))
    );
    const tankDistanceCm =
      Math.round(((100 - nextWaterLevel) * 0.25 + 2) * 10) / 10;

    const nextReading: SensorData = {
      moisture: nextMoisture,
      temperature: nextTemp,
      humidity: nextHumidity,
      waterLevel: nextWaterLevel,
      tankDistanceCm,
      pumpStatus: nextPump,
      autoMode: isAuto,
      timestamp: new Date().toISOString(),
    };

    simDataRef.current = nextReading;
    setConnected(true);
    setLastError(null);
    recordReading(nextReading);
  }, [appendLog, recordReading]);

  const fetchLiveOnce = useCallback(async () => {
    const cfg = settingsRef.current;
    setIsFetching(true);
    try {
      const data = await getESP32Data(cfg.esp32Url);
      if (prevConnectedRef.current === false) {
        appendLog(
          "ESP32 Connected",
          `Receiving telemetry from ${normalizeBaseUrl(cfg.esp32Url)}`,
          "connection"
        );
      }
      prevConnectedRef.current = true;
      setConnected(true);
      setLastError(null);
      if (typeof data.autoMode === "boolean") {
        setAutoModeState(data.autoMode);
      }
      recordReading(data);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to reach ESP32 controller";
      if (prevConnectedRef.current !== false) {
        appendLog(
          "ESP32 Disconnected",
          `Cannot reach ${normalizeBaseUrl(cfg.esp32Url)}`,
          "connection"
        );
      }
      prevConnectedRef.current = false;
      setConnected(false);
      setLastError(message);
    } finally {
      setIsFetching(false);
    }
  }, [appendLog, recordReading]);

  const refreshNow = useCallback(async () => {
    if (settingsRef.current.demoMode) {
      stepSimulation();
      return;
    }
    await fetchLiveOnce();
  }, [fetchLiveOnce, stepSimulation]);

  // Poll either ESP32 hardware or local simulation at configured interval.
  useEffect(() => {
    const tick = settings.demoMode
      ? stepSimulation
      : () => {
          void fetchLiveOnce();
        };

    const initialTimer = setTimeout(tick, 0);
    const id = setInterval(tick, settings.refreshIntervalMs);
    return () => {
      clearTimeout(initialTimer);
      clearInterval(id);
    };
  }, [
    settings.demoMode,
    settings.esp32Url,
    settings.refreshIntervalMs,
    stepSimulation,
    fetchLiveOnce,
  ]);

  const setPump = useCallback(
    async (nextOn: boolean, reason?: string) => {
      const cfg = settingsRef.current;
      const currentTank = latestWaterLevelRef.current;

      if (nextOn && currentTank <= APP_CONFIG.TANK_CRITICAL_LIMIT) {
        setLastError("Water tank is empty. Refill tank before starting pump.");
        appendLog(
          "Pump Start Blocked",
          "Tank level critically low — refill water reservoir",
          "alert"
        );
        return;
      }

      if (cfg.demoMode) {
        simDataRef.current = {
          ...simDataRef.current,
          pumpStatus: nextOn,
          timestamp: new Date().toISOString(),
        };
        setAutoModeState(false);
        recordReading(simDataRef.current);
        if (reason) {
          appendLog(
            nextOn ? "Manual Pump ON" : "Manual Pump OFF",
            reason,
            nextOn ? "pump-on" : "pump-off"
          );
        }
        return;
      }

      setIsPumpUpdating(true);
      try {
        const res = await setESP32Pump(nextOn, cfg.esp32Url);
        setLastError(null);
        setSensorData((prev) =>
          prev
            ? {
                ...prev,
                pumpStatus: res.pumpStatus,
                timestamp: new Date().toISOString(),
              }
            : prev
        );
        appendLog(
          res.pumpStatus ? "Manual Pump ON" : "Manual Pump OFF",
          reason ?? `Commanded GPIO26 relay via ${normalizeBaseUrl(cfg.esp32Url)}`,
          res.pumpStatus ? "pump-on" : "pump-off"
        );
      } catch (error) {
        setLastError(
          error instanceof Error
            ? error.message
            : "Failed to toggle ESP32 pump"
        );
      } finally {
        setIsPumpUpdating(false);
      }
    },
    [appendLog, recordReading]
  );

  const togglePump = useCallback(async () => {
    const currentOn = sensorData?.pumpStatus ?? false;
    if (manualTimerRemainingSec > 0 && currentOn) {
      setManualTimerRemainingSec(0);
    }
    await setPump(!currentOn, "Toggled from mobile dashboard");
  }, [manualTimerRemainingSec, sensorData?.pumpStatus, setPump]);

  const cancelTimedWatering = useCallback(() => {
    setManualTimerRemainingSec(0);
  }, []);

  const startTimedWatering = useCallback(
    async (seconds: number) => {
      if (seconds <= 0) {
        return;
      }
      setAutoModeState(false);
      setManualTimerRemainingSec(seconds);
      await setPump(true, `Timed watering started (${seconds}s)`);
    },
    [setPump]
  );

  // Countdown for manual timed watering pulse.
  useEffect(() => {
    if (manualTimerRemainingSec <= 0) {
      return;
    }
    const timer = setTimeout(() => {
      if (manualTimerRemainingSec === 1) {
        setManualTimerRemainingSec(0);
        void setPump(false, "Timed watering completed");
      } else {
        setManualTimerRemainingSec((s) => Math.max(0, s - 1));
      }
    }, 1000);
    return () => clearTimeout(timer);
  }, [manualTimerRemainingSec, setPump]);

  const setAutoMode = useCallback(
    async (enabled: boolean) => {
      setAutoModeState(enabled);
      if (enabled) {
        setManualTimerRemainingSec(0);
      }
      appendLog(
        enabled ? "Auto Mode Enabled" : "Manual Mode Enabled",
        enabled
          ? `Pump triggers below ${settingsRef.current.dryLimit}% and stops at ${settingsRef.current.wetLimit}%`
          : "Manual relay control active",
        "mode"
      );

      if (settingsRef.current.demoMode) {
        simDataRef.current = {
          ...simDataRef.current,
          autoMode: enabled,
        };
        setSensorData(simDataRef.current);
        return;
      }

      try {
        await setESP32Config(
          {
            autoMode: enabled,
            dryLimit: settingsRef.current.dryLimit,
            wetLimit: settingsRef.current.wetLimit,
          },
          settingsRef.current.esp32Url
        );
      } catch {
        // Keep local UI mode even if firmware doesn't expose /api/config yet.
      }
    },
    [appendLog]
  );

  const updateSettings = useCallback(
    (patch: Partial<IrrigationSettings>) => {
      setSettings((prev) => {
        const next: IrrigationSettings = {
          ...prev,
          ...patch,
          esp32Url:
            patch.esp32Url !== undefined
              ? normalizeBaseUrl(patch.esp32Url)
              : prev.esp32Url,
        };
        if (next.dryLimit >= next.wetLimit) {
          next.wetLimit = Math.min(95, next.dryLimit + 10);
        }
        return next;
      });

      if (patch.demoMode !== undefined) {
        if (patch.demoMode) {
          setHistory((prev) =>
            prev.length === 0 ? createSeedHistory() : prev
          );
        }
        prevPumpRef.current = null;
        prevConnectedRef.current = null;
        setLastError(null);
        appendLog(
          patch.demoMode ? "Simulation Mode Active" : "Live ESP32 Mode Active",
          patch.demoMode
            ? "Generating realistic soil, DHT11 & ultrasonic tank readings"
            : `Connecting to ${normalizeBaseUrl(
                patch.esp32Url ?? settingsRef.current.esp32Url
              )}`,
          "mode"
        );
      }
    },
    [appendLog]
  );

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
    setAutoModeState(true);
    setManualTimerRemainingSec(0);
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    setActivityLog([]);
  }, []);

  const testConnection = useCallback(async () => {
    setIsFetching(true);
    try {
      const data = await getESP32Data(settingsRef.current.esp32Url);
      setConnected(true);
      setLastError(null);
      recordReading(data);
      return true;
    } catch (error) {
      setConnected(false);
      setLastError(
        error instanceof Error
          ? error.message
          : "Unable to reach ESP32 controller"
      );
      return false;
    } finally {
      setIsFetching(false);
    }
  }, [recordReading]);

  const value = useMemo<IrrigationContextValue>(
    () => ({
      sensorData,
      connected,
      isFetching,
      isPumpUpdating,
      lastError,
      autoMode,
      history,
      activityLog,
      settings,
      manualTimerRemainingSec,
      refreshNow,
      togglePump,
      setPump,
      startTimedWatering,
      cancelTimedWatering,
      setAutoMode,
      updateSettings,
      resetSettings,
      clearHistory,
      testConnection,
    }),
    [
      sensorData,
      connected,
      isFetching,
      isPumpUpdating,
      lastError,
      autoMode,
      history,
      activityLog,
      settings,
      manualTimerRemainingSec,
      refreshNow,
      togglePump,
      setPump,
      startTimedWatering,
      cancelTimedWatering,
      setAutoMode,
      updateSettings,
      resetSettings,
      clearHistory,
      testConnection,
    ]
  );

  return (
    <IrrigationContext.Provider value={value}>
      {children}
    </IrrigationContext.Provider>
  );
}

export function useIrrigation(): IrrigationContextValue {
  const ctx = useContext(IrrigationContext);
  if (!ctx) {
    throw new Error("useIrrigation must be used inside IrrigationProvider");
  }
  return ctx;
}
