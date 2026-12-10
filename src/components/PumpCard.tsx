
import React from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface Props {
  pumpOn: boolean;
  onToggle: () => void;
}

export default function PumpCard({
  pumpOn,
  onToggle
}: Props) {
  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <View>
          <Text style={styles.title}>Water Pump</Text>
          <Text style={styles.subtitle}>
            Irrigation control
          </Text>
        </View>

        <Ionicons
          name="water"
          size={30}
          color="#16834A"
        />
      </View>

      <View style={styles.statusRow}>
        <Text style={styles.statusLabel}>Current status</Text>
        <Text style={{
          color: pumpOn ? "#15803D" : "#DC2626",
          fontWeight: "bold"
        }}>
          {pumpOn ? "ON" : "OFF"}
        </Text>
      </View>

      <Pressable
        style={[
          styles.button,
          { backgroundColor: pumpOn ? "#DC5555" : "#16834A" }
        ]}
        onPress={onToggle}
      >
        <Text style={styles.buttonText}>
          {pumpOn ? "Turn Pump OFF" : "Turn Pump ON"}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 18,
    marginBottom: 18,
    elevation: 2,
  },
  top: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: {
    color: "#163A29",
    fontSize: 18,
    fontWeight: "bold",
  },
  subtitle: {
    color: "#829087",
    fontSize: 12,
    marginTop: 4,
  },
  statusRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 20,
  },
  statusLabel: {
    color: "#718078",
    fontSize: 13,
  },
  button: {
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 14,
  },
});
