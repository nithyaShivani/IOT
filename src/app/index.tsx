import React from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import Header from "../components/Header";
import MoistureCard from "../components/MoistureCard";
import MetricCard from "../components/MetricCard";
import PumpCard from "../components/PumpCard";
import MoistureChart from "../components/MoistureChart";
import StatusCard from "../components/StatusCard";
import OfflineBanner from "../components/OfflineBanner";
import { useIrrigation } from "../context/IrrigationContext";
import {
  formatTimeLabel,
  getMoistureStatus,
  getWaterTankStatus,
} from "../utils/moistureCalculator";

export default function DashboardScreen() {
  const {
    sensorData,
    connected,
    isPumpUpdating,
    lastError,
    autoMode,
    history,
    settings,
    manualTimerRemainingSec,
    refreshNow,
    togglePump,
    updateSettings,
  } = useIrrigation();

  const moisture = sensorData?.moisture ?? 0;
  const temperature = sensorData?.temperature ?? 0;
  const humidity = sensorData?.humidity ?? 0;
  const waterLevel = sensorData?.waterLevel ?? 0;
  const pumpOn = sensorData?.pumpStatus ?? false;

  const soilStatus = getMoistureStatus(
    moisture,
    settings.dryLimit,
    settings.wetLimit
  );
  const tankStatus = getWaterTankStatus(waterLevel, settings.tankLowLimit);
  const historyValues = history.map((item) => item.moisture);

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.container}
      >
        <Header connected={connected} demoMode={settings.demoMode} />

        {!connected && !settings.demoMode ? (
          <OfflineBanner
            esp32Url={settings.esp32Url}
            error={lastError}
            onRetry={() => void refreshNow()}
            onEnableSimulation={() => updateSettings({ demoMode: true })}
          />
        ) : null}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Overview</Text>
          <Text style={styles.date}>
            {sensorData
              ? `Updated ${formatTimeLabel(sensorData.timestamp)}`
              : "Waiting for ESP32"}
          </Text>
        </View>

        <MoistureCard
          moisture={moisture}
          status={soilStatus}
          dryLimit={settings.dryLimit}
          wetLimit={settings.wetLimit}
        />

        <View style={styles.metrics}>
          <MetricCard
            title="Temperature (DHT11)"
            value={sensorData ? String(temperature) : "--"}
            unit="°C"
            icon="thermometer-outline"
            accentColor="#EA580C"
            iconBg="#FFEDD5"
          />

          <MetricCard
            title="Humidity (DHT11)"
            value={sensorData ? String(humidity) : "--"}
            unit="%"
            icon="water-outline"
            accentColor="#0284C7"
            iconBg="#E0F2FE"
          />
        </View>

        <StatusCard
          title="Water Tank Level (HC-SR04)"
          value={sensorData ? `${waterLevel}% (${tankStatus})` : "--"}
          subtitle={
            tankStatus === "Empty" || tankStatus === "Low"
              ? "Refill reservoir soon to protect the 5V DC water pump"
              : "Ultrasonic sensor (Trig GPIO14 / Echo GPIO12)"
          }
          icon="beaker-outline"
          tone={
            tankStatus === "Empty"
              ? "danger"
              : tankStatus === "Low"
                ? "warning"
                : "info"
          }
        />

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Irrigation System</Text>
        </View>

        <PumpCard
          pumpOn={pumpOn}
          autoMode={autoMode}
          loading={isPumpUpdating}
          disabled={!connected && !settings.demoMode}
          timerRemainingSec={manualTimerRemainingSec}
          onToggle={() => void togglePump()}
        />

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Sensor Analytics</Text>
        </View>

        <MoistureChart
          values={historyValues}
          dryLimit={settings.dryLimit}
          wetLimit={settings.wetLimit}
        />

        <View style={styles.footer}>
          <Text style={styles.footerText}>Save Water... Grow Green...</Text>
          <Text style={styles.footerSubtext}>
            Smart Irrigation System • {settings.esp32Url}
          </Text>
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
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
    marginTop: 6,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#163A29",
  },
  date: {
    fontSize: 11,
    color: "#16834A",
    fontWeight: "600",
  },
  metrics: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 14,
  },
  footer: {
    alignItems: "center",
    paddingVertical: 20,
  },
  footerText: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#42624D",
  },
  footerSubtext: {
    fontSize: 11,
    color: "#8A998F",
    marginTop: 5,
  },
});
