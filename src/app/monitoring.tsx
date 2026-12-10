import React from "react";
import { View, Text, ScrollView, Pressable, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import Header from "../components/Header";
import OfflineBanner from "../components/OfflineBanner";
import StatusCard from "../components/StatusCard";
import { useIrrigation } from "../context/IrrigationContext";
import {
  formatTimeLabel,
  getMoistureStatus,
  getWaterTankStatus,
} from "../utils/moistureCalculator";

export default function MonitoringScreen() {
  const {
    sensorData,
    connected,
    isFetching,
    lastError,
    autoMode,
    settings,
    refreshNow,
    updateSettings,
  } = useIrrigation();

  const moisture = sensorData?.moisture ?? 0;
  const temperature = sensorData?.temperature ?? 0;
  const tempF = Math.round((temperature * 1.8 + 32) * 10) / 10;
  const humidity = sensorData?.humidity ?? 0;
  const waterLevel = sensorData?.waterLevel ?? 0;
  const pumpOn = sensorData?.pumpStatus ?? false;

  const soilCondition = getMoistureStatus(
    moisture,
    settings.dryLimit,
    settings.wetLimit
  );
  const tankCondition = getWaterTankStatus(waterLevel, settings.tankLowLimit);

  const flowSteps = [
    {
      label: "1. Read Sensor Data",
      detail: "Soil (GPIO34), DHT11 (GPIO27), HC-SR04 (GPIO14/12)",
      active: Boolean(sensorData),
    },
    {
      label: "2. Check Soil Moisture",
      detail: `Measured ${moisture}% (Dry < ${settings.dryLimit}%, Wet >= ${settings.wetLimit}%)`,
      active: Boolean(sensorData),
    },
    {
      label: "3. If Dry -> Turn ON Pump",
      detail:
        moisture < settings.dryLimit
          ? "Soil is dry — irrigation needed"
          : "Soil moisture above dry limit",
      active: pumpOn,
    },
    {
      label: "4. If Wet -> Turn OFF Pump",
      detail:
        moisture >= settings.wetLimit
          ? "Target moisture reached — pump OFF"
          : "Waiting until target moisture",
      active: !pumpOn && moisture >= settings.wetLimit,
    },
    {
      label: "5. Update on Web / App",
      detail: `Syncing every ${settings.refreshIntervalMs / 1000}s`,
      active: connected || settings.demoMode,
    },
  ];

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.container}
      >
        <Header
          connected={connected}
          demoMode={settings.demoMode}
          title="Sensor Monitor"
          subtitle="Live ESP32 hardware telemetry"
        />

        {!connected && !settings.demoMode ? (
          <OfflineBanner
            esp32Url={settings.esp32Url}
            error={lastError}
            onRetry={() => void refreshNow()}
            onEnableSimulation={() => updateSettings({ demoMode: true })}
          />
        ) : null}

        <View style={styles.syncRow}>
          <Text style={styles.syncText}>
            Last sample: {formatTimeLabel(sensorData?.timestamp)}
          </Text>
          <Pressable
            style={({ pressed }) => [
              styles.refreshButton,
              pressed && styles.pressed,
            ]}
            onPress={() => void refreshNow()}
            disabled={isFetching}
          >
            <Ionicons name="refresh" size={14} color="#15803D" />
            <Text style={styles.refreshText}>
              {isFetching ? "Syncing..." : "Refresh"}
            </Text>
          </Pressable>
        </View>

        <StatusCard
          title="Soil Moisture Sensor • GPIO34"
          value={sensorData ? `${moisture}% — ${soilCondition}` : "--"}
          subtitle={`Dry limit < ${settings.dryLimit}% • Wet limit >= ${settings.wetLimit}%`}
          icon="leaf-outline"
          tone={
            soilCondition === "Dry"
              ? "warning"
              : soilCondition === "Wet"
                ? "info"
                : "success"
          }
        />

        <StatusCard
          title="DHT11 Temperature & Humidity • GPIO27"
          value={
            sensorData
              ? `${temperature}°C (${tempF}°F) • ${humidity}% RH`
              : "--"
          }
          subtitle={
            temperature > 34
              ? "High ambient heat — faster soil evaporation expected"
              : "Ambient environment within normal range"
          }
          icon="thermometer-outline"
          tone={temperature > 34 ? "warning" : "success"}
        />

        <StatusCard
          title="Ultrasonic Water Tank (HC-SR04) • Trig 14 / Echo 12"
          value={sensorData ? `${waterLevel}% • ${tankCondition}` : "--"}
          subtitle={
            sensorData?.tankDistanceCm !== undefined
              ? `Measured water surface distance: ${sensorData.tankDistanceCm} cm`
              : `Low tank alert threshold: ${settings.tankLowLimit}%`
          }
          icon="beaker-outline"
          tone={
            tankCondition === "Empty"
              ? "danger"
              : tankCondition === "Low"
                ? "warning"
                : "info"
          }
        />

        <StatusCard
          title="5V Relay & DC Water Pump • GPIO26"
          value={pumpOn ? "ACTIVE (Pump ON)" : "IDLE (Pump OFF)"}
          subtitle={
            autoMode
              ? "Managed automatically by soil thresholds"
              : "Manual override mode active"
          }
          icon="flash-outline"
          tone={pumpOn ? "success" : "info"}
        />

        <View style={styles.flowCard}>
          <Text style={styles.flowTitle}>Working Flow</Text>
          <Text style={styles.flowSubtitle}>
            Live decision pipeline matching your ESP32 controller
          </Text>

          {flowSteps.map((step) => (
            <View key={step.label} style={styles.flowRow}>
              <View
                style={[
                  styles.flowDot,
                  {
                    backgroundColor: step.active ? "#16A34A" : "#CBD5E1",
                  },
                ]}
              />
              <View style={styles.flowTextBlock}>
                <Text style={styles.flowStepLabel}>{step.label}</Text>
                <Text style={styles.flowStepDetail}>{step.detail}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F4F8F4",
  },
  container: {
    padding: 20,
    paddingTop: 12,
  },
  syncRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  syncText: {
    fontSize: 12,
    color: "#526358",
    fontWeight: "600",
  },
  refreshButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#DCFCE7",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
  },
  refreshText: {
    color: "#15803D",
    fontSize: 12,
    fontWeight: "700",
  },
  pressed: {
    opacity: 0.75,
  },
  flowCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 18,
    marginTop: 4,
    marginBottom: 20,
    shadowColor: "#163A29",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  flowTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#163A29",
  },
  flowSubtitle: {
    fontSize: 12,
    color: "#829087",
    marginTop: 4,
    marginBottom: 14,
  },
  flowRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    marginBottom: 12,
  },
  flowDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginTop: 5,
  },
  flowTextBlock: {
    flex: 1,
  },
  flowStepLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: "#163A29",
  },
  flowStepDetail: {
    fontSize: 12,
    color: "#718078",
    marginTop: 2,
  },
});
