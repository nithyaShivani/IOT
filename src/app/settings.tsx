
import React from "react";
import { View, Text, StyleSheet } from "react-native";

export default function Screen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Coming Soon</Text>
      <Text style={styles.subtitle}>
        This section is under development.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F4F8F4",
  },
  title: {
    fontSize: 23,
    fontWeight: "bold",
    color: "#163A29",
  },
  subtitle: {
    color: "#718078",
    marginTop: 8,
  },
});
