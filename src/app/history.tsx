import React from "react";
import { View, Text, ScrollView, Pressable, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import Header from "../components/Header";
import MetricCard from "../components/MetricCard";
import MoistureChart from "../components/MoistureChart";
import { useIrrigation } from "../context/IrrigationContext";
import { ActivityLogEntry } from "../types/sensor";
import { formatTimeLabel } from "../utils/moistureCalculator";

function getLogIcon(type: ActivityLogEntry["type"]): {
  name: keyof typeof Ionicons.glyphMap;
  color: string;
  bg: string;
} {
  switch (type) {
    case "pump-on":
      return { name: "water", color: "#15803D", bg: "#DCFCE7" };
    case "pump-off":
      return { name: "pause-circle-outline", color: "#475569", bg: "#F1F5F9" };
    case "alert":
      return { name: "warning-outline", color: "#DC2626", bg: "#FEE2E2" };
    case "connection":
      return { name: "wifi-outline", color: "#0369A1", bg: "#E0F2FE" };
    case "mode":
    default:
      return { name: "options-outline", color: "#B45309", bg: "#FEF3C7" };
  }
}

export default function HistoryScreen() {
  const { connected, history, activityLog, settings, clearHistory } =
    useIrrigation();

  const count = history.length;
  const avgMoisture =
    count > 0
      ? Math.round(
          history.reduce((sum, item) => sum + item.moisture, 0) / count
        )
      : 0;
  const avgTemp =
    count > 0
      ? (
          history.reduce((sum, item) => sum + item.temperature, 0) / count
        ).toFixed(1)
      : "--";
  const minMoisture =
    count > 0 ? Math.min(...history.map((item) => item.moisture)) : 0;
  const maxMoisture =
    count > 0 ? Math.max(...history.map((item) => item.moisture)) : 0;

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.container}
      >
        <Header
          connected={connected}
          demoMode={settings.demoMode}
          title="History & Logs"
          subtitle="Sensor trends and relay events"
        />

        <View style={styles.metricsRow}>
          <MetricCard
            title="Avg Soil Moisture"
            value={count > 0 ? String(avgMoisture) : "--"}
            unit="%"
            icon="analytics-outline"
            subtitle={count > 0 ? `Range ${minMoisture}%–${maxMoisture}%` : "No samples"}
          />
          <MetricCard
            title="Avg Temperature"
            value={String(avgTemp)}
            unit="°C"
            icon="thermometer-outline"
            accentColor="#EA580C"
            iconBg="#FFEDD5"
            subtitle={`${count} logged readings`}
          />
        </View>

        <MoistureChart
          values={history.map((item) => item.moisture)}
          labels={history.map((item) => formatTimeLabel(item.timestamp).slice(0, 5))}
          dryLimit={settings.dryLimit}
          wetLimit={settings.wetLimit}
        />

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Activity Timeline</Text>
          {history.length > 0 || activityLog.length > 0 ? (
            <Pressable
              onPress={clearHistory}
              style={({ pressed }) => [
                styles.clearBtn,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.clearText}>Clear</Text>
            </Pressable>
          ) : null}
        </View>

        <View style={styles.card}>
          {activityLog.length === 0 ? (
            <Text style={styles.emptyText}>
              No relay or connection events recorded yet. Toggle the pump or
              enable Simulation Mode to view live events.
            </Text>
          ) : (
            activityLog.map((entry) => {
              const badge = getLogIcon(entry.type);
              return (
                <View key={entry.id} style={styles.logRow}>
                  <View
                    style={[styles.logIcon, { backgroundColor: badge.bg }]}
                  >
                    <Ionicons
                      name={badge.name}
                      size={17}
                      color={badge.color}
                    />
                  </View>
                  <View style={styles.logBody}>
                    <View style={styles.logHeader}>
                      <Text style={styles.logTitle}>{entry.title}</Text>
                      <Text style={styles.logTime}>
                        {formatTimeLabel(entry.timestamp)}
                      </Text>
                    </View>
                    <Text style={styles.logDetail}>{entry.detail}</Text>
                  </View>
                </View>
              );
            })
          )}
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
  metricsRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#163A29",
  },
  clearBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: "#FEE2E2",
  },
  clearText: {
    color: "#DC2626",
    fontSize: 12,
    fontWeight: "700",
  },
  pressed: {
    opacity: 0.75,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 18,
    marginBottom: 20,
    shadowColor: "#163A29",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  emptyText: {
    fontSize: 13,
    color: "#829087",
    lineHeight: 19,
    textAlign: "center",
    paddingVertical: 14,
  },
  logRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#E5EFE7",
  },
  logIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  logBody: {
    flex: 1,
  },
  logHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  logTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#163A29",
  },
  logTime: {
    fontSize: 11,
    color: "#829087",
  },
  logDetail: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
  },
});
