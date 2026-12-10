import { useIrrigation } from "../context/IrrigationContext";

/**
 * Convenience hook returning live ESP32 sensor state and controls.
 */
export function useSensorData() {
  const {
    sensorData,
    connected,
    isFetching,
    lastError,
    refreshNow,
    togglePump,
  } = useIrrigation();

  return {
    sensorData,
    connected,
    isFetching,
    lastError,
    refreshNow,
    togglePump,
  };
}
