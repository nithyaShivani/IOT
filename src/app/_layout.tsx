import React from "react";
import { Tabs } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

import { IrrigationProvider } from "../context/IrrigationContext";

function renderTabIcon(
  name: keyof typeof Ionicons.glyphMap,
  color: unknown,
  size: number
) {
  return (
    <Ionicons
      name={name}
      size={size}
      color={typeof color === "string" ? color : "#87938B"}
    />
  );
}

function TabsNavigator() {
  const insets = useSafeAreaInsets();
  const bottomInset = Math.max(insets.bottom, 8);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#16834A",
        tabBarInactiveTintColor: "#87938B",
        tabBarStyle: {
          height: 58 + bottomInset,
          paddingBottom: bottomInset,
          paddingTop: 8,
          backgroundColor: "#FFFFFF",
          borderTopColor: "#E5EFE7",
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "600",
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color, size }) =>
            renderTabIcon("home-outline", color, size),
        }}
      />

      <Tabs.Screen
        name="monitoring"
        options={{
          title: "Monitor",
          tabBarIcon: ({ color, size }) =>
            renderTabIcon("analytics-outline", color, size),
        }}
      />

      <Tabs.Screen
        name="control"
        options={{
          title: "Control",
          tabBarIcon: ({ color, size }) =>
            renderTabIcon("water-outline", color, size),
        }}
      />

      <Tabs.Screen
        name="history"
        options={{
          title: "History",
          tabBarIcon: ({ color, size }) =>
            renderTabIcon("time-outline", color, size),
        }}
      />

      <Tabs.Screen
        name="settings"
        options={{
          title: "Settings",
          tabBarIcon: ({ color, size }) =>
            renderTabIcon("settings-outline", color, size),
        }}
      />
    </Tabs>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <IrrigationProvider>
        <StatusBar style="dark" />
        <TabsNavigator />
      </IrrigationProvider>
    </SafeAreaProvider>
  );
}
