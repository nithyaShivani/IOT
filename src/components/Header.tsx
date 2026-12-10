
import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface Props {
  connected: boolean;
}

export default function Header({ connected }: Props) {
  return (
    <View style={styles.container}>
      <View>
        <Text style={styles.greeting}>SMART AGRICULTURE</Text>
        <Text style={styles.title}>Irrigation Monitor</Text>
        <Text style={styles.subtitle}>
          Monitor your soil in real time
        </Text>
      </View>

      <View style={[
        styles.connection,
        { backgroundColor: connected ? "#DCFCE7" : "#FEE2E2" }
      ]}>
        <Ionicons
          name="wifi"
          size={15}
          color={connected ? "#15803D" : "#DC2626"}
        />
        <Text style={{
          color: connected ? "#15803D" : "#DC2626",
          fontSize: 11,
          fontWeight: "600"
        }}>
          {connected ? "Online" : "Offline"}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  greeting: {
    color: "#16A34A",
    fontSize: 11,
    fontWeight: "bold",
    letterSpacing: 1.5,
  },
  title: {
    fontSize: 25,
    fontWeight: "bold",
    color: "#163A29",
    marginTop: 5,
  },
  subtitle: {
    fontSize: 13,
    color: "#718078",
    marginTop: 5,
  },
  connection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    padding: 9,
    borderRadius: 20,
  },
});
