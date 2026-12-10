import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface Props {
  title: string;
  value: string;
  subtitle?: string;
  icon: keyof typeof Ionicons.glyphMap;
  tone?: "success" | "warning" | "danger" | "info";
}

const TONE_MAP = {
  success: { bg: "#DCFCE7", fg: "#15803D" },
  warning: { bg: "#FFEDD5", fg: "#C2410C" },
  danger: { bg: "#FEE2E2", fg: "#DC2626" },
  info: { bg: "#E0F2FE", fg: "#0369A1" },
} as const;

export default function StatusCard({
  title,
  value,
  subtitle,
  icon,
  tone = "success",
}: Props) {
  const palette = TONE_MAP[tone];

  return (
    <View style={styles.card}>
      <View style={[styles.iconBox, { backgroundColor: palette.bg }]}>
        <Ionicons name={icon} size={20} color={palette.fg} />
      </View>
      <View style={styles.body}>
        <Text style={styles.title}>{title}</Text>
        <Text style={[styles.value, { color: palette.fg }]}>{value}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 15,
    marginBottom: 14,
    gap: 12,
    shadowColor: "#163A29",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  body: {
    flex: 1,
  },
  title: {
    fontSize: 12,
    color: "#718078",
    fontWeight: "600",
  },
  value: {
    fontSize: 16,
    fontWeight: "bold",
    marginTop: 2,
  },
  subtitle: {
    fontSize: 12,
    color: "#829087",
    marginTop: 2,
  },
});
