import React from "react";
import { View, Text, StyleSheet } from "react-native";

import { SoilCondition } from "../types/sensor";
import { getMoistureTheme } from "../utils/moistureCalculator";

interface Props {
  moisture: number;
  status: SoilCondition;
  dryLimit?: number;
  wetLimit?: number;
}

export default function MoistureCard({
  moisture,
  status,
  dryLimit = 30,
  wetLimit = 70,
}: Props) {
  const clamped = Math.max(0, Math.min(100, Math.round(moisture)));
  const theme = getMoistureTheme(status);

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <Text style={styles.label}>SOIL MOISTURE (GPIO34)</Text>
        <View style={[styles.statusBadge, { backgroundColor: theme.badgeBg }]}>
          <Text style={[styles.statusBadgeText, { color: theme.color }]}>
            {status}
          </Text>
        </View>
      </View>

      <View style={styles.content}>
        <View>
          <Text style={[styles.value, { color: theme.color }]}>
            {clamped}%
          </Text>
          <Text style={styles.description}>
            Target window: {dryLimit}% – {wetLimit}%
          </Text>
        </View>

        <View style={[styles.circle, { borderColor: theme.ringColor }]}>
          <Text style={[styles.circleValue, { color: theme.color }]}>
            {clamped}%
          </Text>
        </View>
      </View>

      <View style={styles.progressBackground}>
        <View
          style={[
            styles.progress,
            {
              width: `${clamped}%`,
              backgroundColor: theme.color,
            },
          ]}
        />
      </View>

      <View style={styles.statusRow}>
        <Text style={styles.statusLabel}>Soil condition</Text>
        <Text style={[styles.status, { color: theme.color }]}>
          {status === "Dry"
            ? "Dry — needs irrigation"
            : status === "Wet"
              ? "Wet — pump can stay OFF"
              : "Optimal moisture"}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    padding: 20,
    borderRadius: 22,
    marginBottom: 16,
    shadowColor: "#163A29",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  label: {
    color: "#75857A",
    fontSize: 12,
    fontWeight: "bold",
    letterSpacing: 1,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusBadgeText: {
    fontSize: 12,
    fontWeight: "700",
  },
  content: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginVertical: 18,
  },
  value: {
    fontSize: 44,
    fontWeight: "bold",
  },
  description: {
    color: "#87938B",
    fontSize: 12,
    marginTop: 4,
  },
  circle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 7,
    justifyContent: "center",
    alignItems: "center",
  },
  circleValue: {
    fontWeight: "bold",
    fontSize: 16,
  },
  progressBackground: {
    height: 9,
    backgroundColor: "#E5EFE7",
    borderRadius: 10,
    overflow: "hidden",
  },
  progress: {
    height: 9,
    borderRadius: 10,
  },
  statusRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 14,
  },
  statusLabel: {
    color: "#75857A",
    fontSize: 13,
  },
  status: {
    fontSize: 13,
    fontWeight: "bold",
  },
});
