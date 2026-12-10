import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface Props {
  connected: boolean;
  demoMode?: boolean;
}

export default function ConnectionStatus({ connected, demoMode = false }: Props) {
  const label = demoMode ? "Simulation" : connected ? "Online" : "Offline";
  const backgroundColor = demoMode
    ? "#E0F2FE"
    : connected
      ? "#DCFCE7"
      : "#FEE2E2";
  const color = demoMode ? "#0369A1" : connected ? "#15803D" : "#DC2626";
  const iconName: keyof typeof Ionicons.glyphMap = demoMode
    ? "hardware-chip-outline"
    : connected
      ? "wifi"
      : "cloud-offline-outline";

  return (
    <View
      style={[styles.badge, { backgroundColor }]}
      accessibilityLabel={`ESP32 status: ${label}`}
    >
      <Ionicons name={iconName} size={15} color={color} />
      <Text style={[styles.text, { color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 20,
  },
  text: {
    fontSize: 12,
    fontWeight: "600",
  },
});
