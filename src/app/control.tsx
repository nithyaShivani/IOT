import React from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Switch,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import Header from "../components/Header";
import PumpCard from "../components/PumpCard";
import OfflineBanner from "../components/OfflineBanner";
import { useIrrigation } from "../context/IrrigationContext";
import { APP_CONFIG } from "../constants/config";

export default function ControlScreen() {
  const {
    sensorData,
    connected,
    isPumpUpdating,
    lastError,
    autoMode,
    settings,
    manualTimerRemainingSec,
    refreshNow,
    togglePump,
    startTimedWatering,
    cancelTimedWatering,
    setAutoMode,
    setPump,
    updateSettings,
  } = useIrrigation();

  const pumpOn = sensorData?.pumpStatus ?? false;
  const waterLevel = sensorData?.waterLevel ?? 0;
  const tankEmpty =
    Boolean(sensorData) && waterLevel <= APP_CONFIG.TANK_CRITICAL_LIMIT;
  const controlsDisabled = (!connected && !settings.demoMode) || isPumpUpdating;

  const adjustDryLimit = (delta: number) => {
    const next = Math.max(10, Math.min(settings.wetLimit - 10, settings.dryLimit + delta));
    updateSettings({ dryLimit: next });
  };

  const adjustWetLimit = (delta: number) => {
    const next = Math.max(settings.dryLimit + 10, Math.min(95, settings.wetLimit + delta));
    updateSettings({ wetLimit: next });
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
          title="Pump Control"
          subtitle="Manage GPIO26 relay & automation"
        />

        {!connected && !settings.demoMode ? (
          <OfflineBanner
            esp32Url={settings.esp32Url}
            error={lastError}
            onRetry={() => void refreshNow()}
            onEnableSimulation={() => updateSettings({ demoMode: true })}
          />
        ) : null}

        {tankEmpty ? (
          <View style={styles.alertBox}>
            <Ionicons name="warning-outline" size={20} color="#DC2626" />
            <Text style={styles.alertText}>
              Tank water level is critically low ({waterLevel}%). Refill the
              reservoir before running the 5V DC water pump.
            </Text>
          </View>
        ) : null}

        <View style={styles.card}>
          <View style={styles.modeRow}>
            <View style={styles.modeInfo}>
              <Text style={styles.cardTitle}>Automatic Irrigation</Text>
              <Text style={styles.cardSubtitle}>
                {autoMode
                  ? `Turns ON below ${settings.dryLimit}% and OFF at ${settings.wetLimit}%`
                  : "Manual override — control pump directly"}
              </Text>
            </View>
            <Switch
              value={autoMode}
              onValueChange={(val) => void setAutoMode(val)}
              trackColor={{ false: "#CBD5E1", true: "#86EFAC" }}
              thumbColor={autoMode ? "#16834A" : "#64748B"}
            />
          </View>
        </View>

        <PumpCard
          pumpOn={pumpOn}
          autoMode={autoMode}
          loading={isPumpUpdating}
          disabled={controlsDisabled || (tankEmpty && !pumpOn)}
          timerRemainingSec={manualTimerRemainingSec}
          onToggle={() => void togglePump()}
        />

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Timed Watering Pulse</Text>
          <Text style={styles.cardSubtitle}>
            Run the pump for a fixed duration and automatically shut off
          </Text>

          <View style={styles.presetRow}>
            {[10, 20, 45].map((sec) => (
              <Pressable
                key={sec}
                disabled={controlsDisabled || tankEmpty}
                style={({ pressed }) => [
                  styles.presetBtn,
                  (controlsDisabled || tankEmpty) && styles.disabledBtn,
                  pressed && styles.pressed,
                ]}
                onPress={() => void startTimedWatering(sec)}
              >
                <Ionicons name="timer-outline" size={16} color="#15803D" />
                <Text style={styles.presetText}>{sec}s Pulse</Text>
              </Pressable>
            ))}
          </View>

          {manualTimerRemainingSec > 0 ? (
            <Pressable
              style={({ pressed }) => [
                styles.cancelTimerBtn,
                pressed && styles.pressed,
              ]}
              onPress={() => {
                cancelTimedWatering();
                void setPump(false, "Timed watering canceled");
              }}
            >
              <Text style={styles.cancelTimerText}>
                Stop Timed Watering ({manualTimerRemainingSec}s left)
              </Text>
            </Pressable>
          ) : null}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Soil Moisture Thresholds</Text>
          <Text style={styles.cardSubtitle}>
            Adjust when auto-irrigation starts and stops
          </Text>

          <View style={styles.stepperRow}>
            <View>
              <Text style={styles.stepperLabel}>Dry Trigger (Pump ON)</Text>
              <Text style={styles.stepperHint}>Below {settings.dryLimit}%</Text>
            </View>
            <View style={styles.stepperControls}>
              <Pressable
                style={styles.stepBtn}
                onPress={() => adjustDryLimit(-5)}
              >
                <Text style={styles.stepBtnText}>-</Text>
              </Pressable>
              <Text style={styles.stepValue}>{settings.dryLimit}%</Text>
              <Pressable
                style={styles.stepBtn}
                onPress={() => adjustDryLimit(5)}
              >
                <Text style={styles.stepBtnText}>+</Text>
              </Pressable>
            </View>
          </View>

          <View style={[styles.stepperRow, { marginBottom: 0 }]}>
            <View>
              <Text style={styles.stepperLabel}>Wet Cutoff (Pump OFF)</Text>
              <Text style={styles.stepperHint}>At or above {settings.wetLimit}%</Text>
            </View>
            <View style={styles.stepperControls}>
              <Pressable
                style={styles.stepBtn}
                onPress={() => adjustWetLimit(-5)}
              >
                <Text style={styles.stepBtnText}>-</Text>
              </Pressable>
              <Text style={styles.stepValue}>{settings.wetLimit}%</Text>
              <Pressable
                style={styles.stepBtn}
                onPress={() => adjustWetLimit(5)}
              >
                <Text style={styles.stepBtnText}>+</Text>
              </Pressable>
            </View>
          </View>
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
  alertBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#FEE2E2",
    borderRadius: 14,
    padding: 13,
    marginBottom: 16,
  },
  alertText: {
    flex: 1,
    color: "#991B1B",
    fontSize: 12,
    fontWeight: "600",
    lineHeight: 17,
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
  modeRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  modeInfo: {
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
  presetRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 14,
  },
  presetBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: "#E7F5EA",
    paddingVertical: 11,
    borderRadius: 12,
  },
  presetText: {
    color: "#15803D",
    fontWeight: "700",
    fontSize: 13,
  },
  disabledBtn: {
    opacity: 0.45,
  },
  pressed: {
    opacity: 0.8,
  },
  cancelTimerBtn: {
    marginTop: 12,
    backgroundColor: "#FEE2E2",
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: "center",
  },
  cancelTimerText: {
    color: "#DC2626",
    fontWeight: "700",
    fontSize: 13,
  },
  stepperRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 16,
    marginBottom: 4,
  },
  stepperLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: "#163A29",
  },
  stepperHint: {
    fontSize: 11,
    color: "#829087",
    marginTop: 2,
  },
  stepperControls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  stepBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: "#E9F2EA",
    alignItems: "center",
    justifyContent: "center",
  },
  stepBtnText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#163A29",
  },
  stepValue: {
    minWidth: 42,
    textAlign: "center",
    fontSize: 14,
    fontWeight: "bold",
    color: "#15803D",
  },
});
