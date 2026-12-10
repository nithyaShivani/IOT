
import React from "react";
import { View, Text, StyleSheet } from "react-native";

interface Props {
  moisture: number;
  status: string;
}

export default function MoistureCard({
  moisture,
  status
}: Props) {
  return (
    <View style={styles.card}>
      <Text style={styles.label}>SOIL MOISTURE</Text>

      <View style={styles.content}>
        <View>
          <Text style={styles.value}>{moisture}%</Text>
          <Text style={styles.description}>
            Current moisture level
          </Text>
        </View>

        <View style={styles.circle}>
          <Text style={styles.circleValue}>
            {moisture}%
          </Text>
        </View>
      </View>

      <View style={styles.progressBackground}>
        <View
          style={[
            styles.progress,
            { width: `${Math.max(0, Math.min(100, moisture))}%` }
          ]}
        />
      </View>

      <View style={styles.statusRow}>
        <Text style={styles.statusLabel}>Soil condition</Text>
        <Text style={styles.status}>{status}</Text>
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
    elevation: 3,
  },
  label: {
    color: "#75857A",
    fontSize: 12,
    fontWeight: "bold",
    letterSpacing: 1,
  },
  content: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginVertical: 20,
  },
  value: {
    fontSize: 46,
    fontWeight: "bold",
    color: "#166534",
  },
  description: {
    color: "#87938B",
    fontSize: 12,
  },
  circle: {
    width: 76,
    height: 76,
    borderRadius: 50,
    borderWidth: 7,
    borderColor: "#86C99C",
    justifyContent: "center",
    alignItems: "center",
  },
  circleValue: {
    color: "#166534",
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
    backgroundColor: "#22A35A",
    borderRadius: 10,
  },
  statusRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 15,
  },
  statusLabel: {
    color: "#75857A",
    fontSize: 13,
  },
  status: {
    color: "#15803D",
    fontSize: 13,
    fontWeight: "bold",
  },
});
