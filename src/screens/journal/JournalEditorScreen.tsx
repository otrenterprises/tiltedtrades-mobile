/**
 * Journal Editor Screen - Placeholder
 */

import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export function JournalEditorScreen(): React.JSX.Element {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Journal Entry</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: "#0F172A", flex: 1 },
  content: { flex: 1, padding: 16 },
  title: { color: "#F8FAFC", fontSize: 24, fontWeight: "700" },
});

export default JournalEditorScreen;
