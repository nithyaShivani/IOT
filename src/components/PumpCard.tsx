import React from "react";
import { View, Text, Pressable, StyleSheet, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface Props {
  pumpOn: boolean;
  onToggle: () => void;
  autoMode?: boolean;
  disabled?: boolean;
  loading?: boolean;
  timerRemainingSec?: number;
}

export default function PumpCard({
  pumpOn,
  onToggle,
  autoMode = true,
  disabled = false,
  loading = false,
  timerRemainingSec = 0,
}: Props) {
  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <View>
          <Text style={styles.title}>Water Pump (GPIO26)</Text>
          <Text style={styles.subtitle}>
            5V Relay Module • {autoMode ? "Auto Irrigation" : "Manual Control"}
          </Text>
        </View>

        <View
          style={[
            styles.iconCircle,
            { backgroundColor: pumpOn ? "#DCFCE7" : "#F1F5F9" },
          ]}
        >
          <Ionicons
            name="water"
            size={26}
            color={pumpOn ? "#16834A" : "#64748B"}
          />
        </View>
      </View>

      <View style={styles.statusRow}>
        <Text style={styles.statusLabel}>Current status</Text>
        <View style={styles.statusRight}>
          {timerRemainingSec > 0 ? (
            <Text style={styles.timerBadge}>{timerRemainingSec}s left</Text>
          ) : null}
          <Text
            style={{
              color: pumpOn ? "#15803D" : "#DC2626",
              fontWeight: "bold",
              fontSize: 14,
            }}
          >
            {pumpOn ? "ON" : "OFF"}
          </Text>
        </View>
      </View>

      <Pressable
        disabled={disabled || loading}
        style={({ pressed }) => [
          styles.button,
          {
            backgroundColor: pumpOn ? "#DC2626" : "#16834A",
            opacity: disabled || loading ? 0.55 : pressed ? 0.85 : 1,
          },
        ]}
        onPress={onToggle}
        accessibilityRole="button"
        accessibilityLabel={pumpOn ? "Turn Water Pump OFF" : "Turn Water Pump ON"}
      >
        {loading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.buttonText}>
            {pumpOn ? "Turn Pump OFF" : "Turn Pump ON"}
          </Text>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 18,
    marginBottom: 18,
    shadowColor: "#163A29",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  top: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: {
    color: "#163A29",
    fontSize: 18,
    fontWeight: "bold",
  },
  subtitle: {
    color: "#829087",
    fontSize: 12,
    marginTop: 4,
  },
  iconCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    justifyContent: "center",
    alignItems: "center",
  },
  statusRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginVertical: 18,
  },
  statusLabel: {
    color: "#718078",
    fontSize: 13,
  },
  statusRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  timerBadge: {
    backgroundColor: "#E0F2FE",
    color: "#0369A1",
    fontSize: 11,
    fontWeight: "700",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  button: {
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 48,
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 14,
  },
});
