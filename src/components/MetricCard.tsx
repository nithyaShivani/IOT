
import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface Props {
  title: string;
  value: string;
  unit: string;
  icon: keyof typeof Ionicons.glyphMap;
}

export default function MetricCard({
  title,
  value,
  unit,
  icon
}: Props) {
  return (
    <View style={styles.card}>
      <View style={styles.iconBox}>
        <Ionicons name={icon} size={23} color="#16834A" />
      </View>

      <Text style={styles.title}>{title}</Text>

      <Text style={styles.value}>
        {value}
        <Text style={styles.unit}> {unit}</Text>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 15,
    elevation: 2,
  },
  iconBox: {
    backgroundColor: "#E7F5EA",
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
  },
  value: {
    color: "#163A29",
    fontSize: 23,
    fontWeight: "bold",
    marginTop: 5,
  },
  unit: {
    fontSize: 13,
    fontWeight: "normal",
  },
});
