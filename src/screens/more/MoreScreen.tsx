/**
 * More Screen - Placeholder
 */

import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Settings, Wallet, BarChart3, LogOut } from "lucide-react-native";
import { useAuth } from "@/contexts/AuthContext";
import { Card } from "@/components/ui/Card";
import type { MoreStackParamList } from "@/navigation/MainNavigator";

type MoreScreenNavigationProp = NativeStackNavigationProp<MoreStackParamList, "More">;

export function MoreScreen(): React.JSX.Element {
  const navigation = useNavigation<MoreScreenNavigationProp>();
  const { signOut, user } = useAuth();

  const menuItems = [
    { icon: Settings, label: "Settings", screen: "Settings" as const },
    { icon: Wallet, label: "Balance", screen: "Balance" as const },
    { icon: BarChart3, label: "Analytics", screen: "Analytics" as const },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>More</Text>

        <Card style={styles.userCard}>
          <Text style={styles.userEmail}>{user?.email}</Text>
        </Card>

        {menuItems.map((item) => (
          <TouchableOpacity
            key={item.label}
            style={styles.menuItem}
            onPress={() => navigation.navigate(item.screen)}
          >
            <item.icon color="#94A3B8" size={24} />
            <Text style={styles.menuLabel}>{item.label}</Text>
          </TouchableOpacity>
        ))}

        <TouchableOpacity style={[styles.menuItem, styles.logoutItem]} onPress={signOut}>
          <LogOut color="#EF4444" size={24} />
          <Text style={[styles.menuLabel, styles.logoutLabel]}>Sign Out</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: "#0F172A", flex: 1 },
  content: { flex: 1, padding: 16 },
  logoutItem: { borderBottomWidth: 0, marginTop: 24 },
  logoutLabel: { color: "#EF4444" },
  menuItem: {
    alignItems: "center",
    borderBottomColor: "#334155",
    borderBottomWidth: 1,
    flexDirection: "row",
    paddingHorizontal: 12,
    paddingVertical: 16,
  },
  menuLabel: { color: "#F8FAFC", fontSize: 16, marginLeft: 16 },
  title: {
    color: "#F8FAFC",
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 16,
  },
  userCard: { marginBottom: 24 },
  userEmail: { color: "#F8FAFC", fontSize: 16 },
});

export default MoreScreen;
