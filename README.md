# Smart Irrigation System (Expo + ESP32)

Mobile dashboard and controller for an ESP32-based Smart Irrigation System built with Expo Router and React Native.

## Hardware Connections (ESP32)

| Component | ESP32 Pin | Purpose |
| --- | --- | --- |
| Soil Moisture Sensor | `GPIO34` | Analog soil moisture percentage |
| DHT11 Sensor | `GPIO27` | Ambient temperature (°C) & humidity (%) |
| Ultrasonic Sensor (HC-SR04) | `Trig: GPIO14`, `Echo: GPIO12` | Water tank level percentage |
| Relay Module (5V) | `GPIO26` | Drives the 5V DC water pump |
| 5V DC Power Supply | `5V` & `GND` | Powers ESP32 & relay/pump circuit |

## ESP32 HTTP API Contract

Default endpoint: `http://192.168.4.1` (configurable in the **Settings** tab).

- `GET /api/sensor` -> Returns JSON:
  ```json
  {
    "moisture": 68,
    "temperature": 28,
    "humidity": 72,
    "waterLevel": 78,
    "pumpStatus": true,
    "autoMode": true
  }
  ```
- `POST /api/pump` -> Accepts `{ "pumpStatus": true, "state": "on" }`
- `POST /api/config` -> Accepts `{ "autoMode": true, "dryLimit": 30, "wetLimit": 70 }`

> **Tip:** You can enable **Simulation Mode** in the app (from the offline banner or **Settings**) to test live charts, auto-irrigation, and pump controls without connecting an ESP32.

## Development Commands

```bash
npm install
npx expo start
npx expo lint
npx tsc --noEmit
npx expo-doctor
```
