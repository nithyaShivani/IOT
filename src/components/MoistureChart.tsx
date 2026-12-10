
import React from "react";
import { View, Text, StyleSheet } from "react-native";

interface Props {
  values: number[];
}

export default function MoistureChart({ values }: Props) {
  const data = values.slice(-7);

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Moisture History</Text>
      <Text style={styles.subtitle}>
        Recent sensor readings
      </Text>

      <View style={styles.chart}>
        {data.map((value, index) => (
          <View key={index} style={styles.barContainer}>
            <Text style={styles.value}>{value}%</Text>

            <View style={styles.barBackground}>
              <View
                style={[
                  styles.bar,
                  {
                    height: `${Math.max(0, Math.min(100, value))}%`
                  }
                ]}
              />
            </View>

            <Text style={styles.time}>
              {index + 1}
            </Text>
          </View>
        ))}
      </View>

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
    fontSize: 9,
    color: "#718078",
    marginBottom: 5,
  },
  barBackground: {
    height: 120,
    width: 17,
    backgroundColor: "#E9F2EA",
    justifyContent: "flex-end",
    borderRadius: 10,
    overflow: "hidden",
  },
  bar: {
    width: "100%",
    backgroundColor: "#28A45D",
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
