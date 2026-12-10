
import React, { useState } from "react";

import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  StatusBar,
  SafeAreaView,
} from "react-native";

import Header from "../components/Header";
import MoistureCard from "../components/MoistureCard";
import MetricCard from "../components/MetricCard";
import PumpCard from "../components/PumpCard";
import MoistureChart from "../components/MoistureChart";

export default function Dashboard() {

  // Temporary demo sensor data
  const [moisture] = useState(45);
  const [temperature] = useState(28);
  const [humidity] = useState(60);

  // Demo pump control
  const [pumpOn, setPumpOn] = useState(false);

  // Demo history
  const [history] = useState([
    30, 35, 40, 38, 50, 48, 45
  ]);

  const soilStatus =
    moisture < 30
      ? "Dry"
      : moisture < 70
      ? "Normal"
      : "Wet";

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar
        backgroundColor="#F4F8F4"
        barStyle="dark-content"
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.container}
      >

        <Header connected={true} />

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Overview
          </Text>
          <Text style={styles.date}>
            Live Monitoring
          </Text>
        </View>

        <MoistureCard
          moisture={moisture}
          status={soilStatus}
        />

        <View style={styles.metrics}>
          <MetricCard
            title="Temperature"
            value={String(temperature)}
            unit="°C"
            icon="thermometer"
          />

          <MetricCard
            title="Humidity"
            value={String(humidity)}
            unit="%"
            icon="water-outline"
          />
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Irrigation System
          </Text>
        </View>

        <PumpCard
          pumpOn={pumpOn}
          onToggle={() => setPumpOn(!pumpOn)}
        />

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Sensor Analytics
          </Text>
        </View>

        <MoistureChart values={history} />

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Smart Irrigation System
          </Text>
          <Text style={styles.footerSubtext}>
            Powered by ESP32 technology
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
    paddingTop: 15,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#163A29",
  },
  date: {
    fontSize: 11,
    color: "#16834A",
  },
  metrics: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 22,
  },
  footer: {
    alignItems: "center",
    paddingVertical: 25,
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
