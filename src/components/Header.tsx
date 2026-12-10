import React from "react";
import { View, Text, StyleSheet } from "react-native";

import ConnectionStatus from "./ConnectionStatus";

interface Props {
  connected: boolean;
  demoMode?: boolean;
  title?: string;
  subtitle?: string;
}

export default function Header({
  connected,
  demoMode = false,
  title = "Irrigation Monitor",
  subtitle = "Monitor your soil in real time",
}: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.titleBlock}>
        <Text style={styles.greeting}>SMART AGRICULTURE • ESP32</Text>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>

      <ConnectionStatus connected={connected} demoMode={demoMode} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
    gap: 12,
  },
  titleBlock: {
    flex: 1,
  },
  greeting: {
    color: "#16A34A",
    fontSize: 11,
    fontWeight: "bold",
    letterSpacing: 1.3,
  },
  title: {
    fontSize: 25,
    fontWeight: "bold",
    color: "#163A29",
    marginTop: 4,
  },
  subtitle: {
    fontSize: 13,
    color: "#718078",
    marginTop: 4,
  },
});
