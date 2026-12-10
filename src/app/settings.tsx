import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TextInput,
  Switch,
  Pressable,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import Header from "../components/Header";
import { APP_CONFIG, HARDWARE_PINS } from "../constants/config";
import { useIrrigation } from "../context/IrrigationContext";

const INTERVAL_OPTIONS = [
  { label: "1s", value: 1000 },
  { label: "1.5s", value: 1500 },
  { label: "3s", value: 3000 },
  { label: "5s", value: 5000 },
];

export default function SettingsScreen() {
  const {
    connected,
    isFetching,
    settings,
    updateSettings,
    resetSettings,
    testConnection,
  } = useIrrigation();

  const [urlInput, setUrlInput] = useState(settings.esp32Url);
  const [testResult, setTestResult] = useState<string | null>(null);

  const handleSaveAndTest = async () => {
    updateSettings({ esp32Url: urlInput, demoMode: false });
    const ok = await testConnection();
    setTestResult(
      ok
        ? "Connected to ESP32 successfully!"
        : "ESP32 did not respond. Verify Wi-Fi connection and IP."
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.container}
      >
        <Header
          connected={connected}
          demoMode={settings.demoMode}
          title="Settings"
          subtitle="ESP32 connection & wiring guide"
        />

        <View style={styles.card}>
          <View style={styles.switchRow}>
            <View style={styles.switchInfo}>
              <Text style={styles.cardTitle}>Simulation Mode</Text>
              <Text style={styles.cardSubtitle}>
                Preview live sensors & auto-irrigation without ESP32 hardware
              </Text>
            </View>
            <Switch
              value={settings.demoMode}
              onValueChange={(demoMode) => {
                setTestResult(null);
                updateSettings({ demoMode });
              }}
              trackColor={{ false: "#CBD5E1", true: "#7DD3FC" }}
              thumbColor={settings.demoMode ? "#0284C7" : "#64748B"}
            />
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>ESP32 Controller Endpoint</Text>
          <Text style={styles.cardSubtitle}>
            Default AP address shown on mobile web dashboard: http://192.168.4.1
          </Text>

          <TextInput
            value={urlInput}
            onChangeText={setUrlInput}
            placeholder="http://192.168.4.1"
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            style={styles.input}
          />

          <Pressable
            disabled={isFetching}
            style={({ pressed }) => [
              styles.primaryBtn,
              pressed && styles.pressed,
            ]}
            onPress={() => void handleSaveAndTest()}
          >
            <Ionicons name="wifi-outline" size={16} color="#FFFFFF" />
            <Text style={styles.primaryBtnText}>
              {isFetching ? "Testing..." : "Save & Test ESP32 Connection"}
            </Text>
          </Pressable>

          {testResult ? (
            <Text
              style={[
                styles.testResult,
                { color: connected ? "#15803D" : "#DC2626" },
              ]}
            >
              {testResult}
            </Text>
          ) : null}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Refresh Interval</Text>
          <Text style={styles.cardSubtitle}>
            How frequently the app polls /api/sensor
          </Text>

          <View style={styles.chipRow}>
            {INTERVAL_OPTIONS.map((opt) => {
              const selected = settings.refreshIntervalMs === opt.value;
              return (
                <Pressable
                  key={opt.value}
                  style={[styles.chip, selected && styles.chipSelected]}
                  onPress={() =>
                    updateSettings({ refreshIntervalMs: opt.value })
                  }
                >
                  <Text
                    style={[
                      styles.chipText,
                      selected && styles.chipTextSelected,
                    ]}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.tankRow}>
            <View>
              <Text style={styles.tankLabel}>Low Water Tank Alert</Text>
              <Text style={styles.tankHint}>
                Warn when HC-SR04 level drops below {settings.tankLowLimit}%
              </Text>
            </View>
            <View style={styles.stepGroup}>
              <Pressable
                style={styles.stepBtn}
                onPress={() =>
                  updateSettings({
                    tankLowLimit: Math.max(10, settings.tankLowLimit - 5),
                  })
                }
              >
                <Text style={styles.stepBtnText}>-</Text>
              </Pressable>
              <Text style={styles.stepValue}>{settings.tankLowLimit}%</Text>
              <Pressable
                style={styles.stepBtn}
                onPress={() =>
                  updateSettings({
                    tankLowLimit: Math.min(50, settings.tankLowLimit + 5),
                  })
                }
              >
                <Text style={styles.stepBtnText}>+</Text>
              </Pressable>
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>ESP32 Wiring Summary</Text>
          <Text style={styles.cardSubtitle}>
            Pin connections for your Smart Irrigation circuit
          </Text>

          {HARDWARE_PINS.map((pin) => (
            <View key={pin.component} style={styles.pinRow}>
              <View style={styles.pinLeft}>
                <Text style={styles.pinComponent}>{pin.component}</Text>
                <Text style={styles.pinRole}>{pin.role}</Text>
              </View>
              <View style={styles.pinBadge}>
                <Text style={styles.pinGpio}>{pin.gpio}</Text>
              </View>
            </View>
          ))}
        </View>

        <Pressable
          style={({ pressed }) => [styles.resetBtn, pressed && styles.pressed]}
          onPress={() => {
            setTestResult(null);
            setUrlInput(APP_CONFIG.DEFAULT_ESP32_URL);
            resetSettings();
          }}
        >
          <Text style={styles.resetText}>Reset to Default Settings</Text>
        </Pressable>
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
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 18,
    marginBottom: 16,
    shadowColor: "#163A29",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  switchInfo: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#163A29",
  },
  cardSubtitle: {
    fontSize: 12,
    color: "#718078",
    marginTop: 4,
  },
  input: {
    marginTop: 12,
    backgroundColor: "#F8FBF8",
    borderWidth: 1,
    borderColor: "#D1E2D5",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    color: "#163A29",
  },
  primaryBtn: {
    marginTop: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#16834A",
    paddingVertical: 12,
    borderRadius: 12,
  },
  primaryBtnText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 13,
  },
  testResult: {
    marginTop: 10,
    fontSize: 12,
    fontWeight: "600",
  },
  chipRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 12,
  },
  chip: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
  },
  chipSelected: {
    backgroundColor: "#DCFCE7",
    borderWidth: 1,
    borderColor: "#16A34A",
  },
  chipText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#475569",
  },
  chipTextSelected: {
    color: "#15803D",
  },
  tankRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 18,
  },
  tankLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: "#163A29",
  },
  tankHint: {
    fontSize: 11,
    color: "#829087",
    marginTop: 2,
  },
  stepGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  stepBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: "#E9F2EA",
    alignItems: "center",
    justifyContent: "center",
  },
  stepBtnText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#163A29",
  },
  stepValue: {
    minWidth: 38,
    textAlign: "center",
    fontWeight: "bold",
    color: "#15803D",
  },
  pinRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#E5EFE7",
    gap: 8,
  },
  pinLeft: {
    flex: 1,
  },
  pinComponent: {
    fontSize: 13,
    fontWeight: "700",
    color: "#163A29",
  },
  pinRole: {
    fontSize: 11,
    color: "#718078",
    marginTop: 2,
  },
  pinBadge: {
    backgroundColor: "#E7F5EA",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  pinGpio: {
    fontSize: 11,
    fontWeight: "700",
    color: "#15803D",
  },
  resetBtn: {
    alignItems: "center",
    paddingVertical: 14,
    marginBottom: 24,
    borderRadius: 14,
    backgroundColor: "#FEE2E2",
  },
  resetText: {
    color: "#DC2626",
    fontWeight: "700",
    fontSize: 13,
  },
  pressed: {
    opacity: 0.8,
  },
});
