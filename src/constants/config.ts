export interface HardwarePinMapping {
  component: string;
  gpio: string;
  role: string;
}

export const APP_CONFIG = {
  DEFAULT_ESP32_URL: "http://192.168.4.1",
  REFRESH_INTERVAL: 1500,
  REQUEST_TIMEOUT_MS: 2500,
  MOISTURE_DRY_LIMIT: 30,
  MOISTURE_WET_LIMIT: 70,
  TANK_LOW_LIMIT: 20,
  TANK_CRITICAL_LIMIT: 5,
  MAX_HISTORY_POINTS: 40,
  MAX_ACTIVITY_LOGS: 30,
} as const;

export const HARDWARE_PINS: HardwarePinMapping[] = [
  {
    component: "Soil Moisture Sensor",
    gpio: "GPIO34",
    role: "Analog soil moisture input",
  },
  {
    component: "DHT11 Sensor",
    gpio: "GPIO27",
    role: "Temperature & humidity data",
  },
  {
    component: "Ultrasonic Sensor (HC-SR04)",
    gpio: "Trig: GPIO14 / Echo: GPIO12",
    role: "Water tank level measurement",
  },
  {
    component: "Relay Module (5V)",
    gpio: "GPIO26",
    role: "DC water pump switch",
  },
  {
    component: "5V DC Power Supply",
    gpio: "5V & GND",
    role: "Main board & pump power",
  },
];
