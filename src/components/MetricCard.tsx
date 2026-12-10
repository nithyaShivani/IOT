import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface Props {
  title: string;
  value: string;
  unit: string;
  icon: keyof typeof Ionicons.glyphMap;
  subtitle?: string;
  accentColor?: string;
  iconBg?: string;
}

export default function MetricCard({
  title,
  value,
  unit,
  icon,
  subtitle,
  accentColor = "#16834A",
  iconBg = "#E7F5EA",
}: Props) {
  return (
    <View style={styles.card}>
      <View style={[styles.iconBox, { backgroundColor: iconBg }]}>
        <Ionicons name={icon} size={22} color={accentColor} />
      </View>

      <Text style={styles.title}>{title}</Text>

      <Text style={styles.value}>
        {value}
        {unit ? <Text style={styles.unit}> {unit}</Text> : null}
      </Text>

      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 15,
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
    marginBottom: 12,
  },
  title: {
    color: "#78857C",
    fontSize: 12,
    fontWeight: "600",
  },
  value: {
    color: "#163A29",
    fontSize: 22,
    fontWeight: "bold",
    marginTop: 5,
  },
  unit: {
    fontSize: 13,
    fontWeight: "normal",
    color: "#526358",
  },
  subtitle: {
    fontSize: 11,
    color: "#87938B",
    marginTop: 4,
  },
});
