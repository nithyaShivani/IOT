
import { useEffect, useState } from "react";

import { getESP32Data } from "../services/esp32Service";
import { processSensorData } from "../services/sensorService";
import { SensorData } from "../types/sensor";

export function useSensorData() {
  const [sensorData, setSensorData] =
    useState<SensorData | null>(null);

  const [connected, setConnected] =
    useState(false);

  useEffect(() => {
    let active = true;

    const fetchData = async () => {
      try {
        const data = await getESP32Data();
        const processed = processSensorData(data);

        if (active) {
          setSensorData(processed);
          setConnected(true);
        }
      } catch {
        if (active) {
          setConnected(false);
        }
      }
    };

    fetchData();

    const interval = setInterval(fetchData, 1000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  return {
    sensorData,
    connected,
  };
}
