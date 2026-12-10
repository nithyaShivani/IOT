import React from "react";
import { View, Text, StyleSheet } from "react-native";

import { getMoistureStatus, getMoistureTheme } from "../utils/moistureCalculator";

interface Props {
  values: number[];
  labels?: string[];
  dryLimit?: number;
  wetLimit?: number;
}

export default function MoistureChart({
  values,
  labels,
  dryLimit = 30,
  wetLimit = 70,
}: Props) {
  const data = values.slice(-7);
  const sliceLabels = labels ? labels.slice(-7) : undefined;

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Moisture History</Text>
      <Text style={styles.subtitle}>
        Recent sensor readings (last {data.length} samples)
      </Text>

      {data.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyText}>
            Waiting for sensor readings to plot history...
          </Text>
        </View>
      ) : (
        <View style={styles.chart}>
          {data.map((value, index) => {
            const clamped = Math.max(0, Math.min(100, Math.round(value)));
            const cond = getMoistureStatus(clamped, dryLimit, wetLimit);
            const theme = getMoistureTheme(cond);
            const label = sliceLabels?.[index] ?? `${index + 1}`;

            return (
              <View key={`${index}-${label}`} style={styles.barContainer}>
                <Text style={styles.value}>{clamped}%</Text>

                <View style={styles.barBackground}>
                  <View
                    style={[
                      styles.bar,
                      {
                        height: `${clamped}%`,
                        backgroundColor: theme.color,
                      },
                    ]}
                  />
                </View>

                <Text style={styles.time} numberOfLines={1}>
                  {label}
                </Text>
              </View>
            );
          })}
        </View>
      )}

      <Text style={styles.footer}>
        Reading sequence (oldest to newest)
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderRadius: 20,
    marginBottom: 18,
    shadowColor: "#163A29",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  title: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#163A29",
  },
  subtitle: {
    fontSize: 12,
    color: "#829087",
    marginTop: 5,
  },
  emptyBox: {
    height: 140,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F8FBF8",
    borderRadius: 14,
    marginTop: 16,
    paddingHorizontal: 16,
  },
  emptyText: {
    fontSize: 13,
    color: "#829087",
    textAlign: "center",
  },
  chart: {
    height: 170,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "flex-end",
    marginTop: 20,
  },
  barContainer: {
    flex: 1,
    height: "100%",
    alignItems: "center",
    justifyContent: "flex-end",
  },
  value: {
    fontSize: 10,
    color: "#526358",
    fontWeight: "600",
    marginBottom: 5,
  },
  barBackground: {
    height: 118,
    width: 18,
    backgroundColor: "#E9F2EA",
    justifyContent: "flex-end",
    borderRadius: 10,
    overflow: "hidden",
  },
  bar: {
    width: "100%",
    borderRadius: 10,
  },
  time: {
    fontSize: 10,
    color: "#829087",
    marginTop: 6,
  },
  footer: {
    color: "#829087",
    fontSize: 10,
    marginTop: 12,
  },
});
