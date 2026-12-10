import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface Props {
  esp32Url: string;
  error: string | null;
  onRetry: () => void;
  onEnableSimulation: () => void;
}

export default function OfflineBanner({
  esp32Url,
  error,
  onRetry,
  onEnableSimulation,
}: Props) {
  return (
    <View style={styles.banner}>
      <View style={styles.row}>
        <Ionicons name="alert-circle-outline" size={20} color="#B45309" />
        <View style={styles.textBlock}>
          <Text style={styles.title}>ESP32 Not Reachable</Text>
          <Text style={styles.message}>
            Connect your device to the ESP32 Wi-Fi ({esp32Url}) or preview with
            Simulation Mode.
            {error ? ` (${error})` : ""}
          </Text>
        </View>
      </View>

      <View style={styles.actions}>
        <Pressable
          style={({ pressed }) => [
            styles.retryBtn,
            pressed && styles.pressed,
          ]}
          onPress={onRetry}
        >
          <Text style={styles.retryText}>Retry</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.simBtn,
            pressed && styles.pressed,
          ]}
          onPress={onEnableSimulation}
        >
          <Text style={styles.simText}>Use Simulation Mode</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: "#FEF3C7",
    borderColor: "#FDE68A",
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
    marginBottom: 16,
  },
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  textBlock: {
    flex: 1,
  },
  title: {
    color: "#92400E",
    fontWeight: "bold",
    fontSize: 13,
  },
  message: {
    color: "#92400E",
    fontSize: 12,
    marginTop: 3,
    lineHeight: 17,
  },
  actions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 12,
  },
  retryBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#F59E0B",
  },
  retryText: {
    color: "#B45309",
    fontWeight: "700",
    fontSize: 12,
  },
  simBtn: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: "#16834A",
    alignItems: "center",
  },
  simText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 12,
  },
  pressed: {
    opacity: 0.8,
  },
});
