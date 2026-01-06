/**
 * Forgot Password Screen
 */

import React, { useState } from "react";
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Mail } from "lucide-react-native";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { AuthStackParamList } from "@/navigation/AuthNavigator";

type ForgotPasswordScreenNavigationProp = NativeStackNavigationProp<
  AuthStackParamList,
  "ForgotPassword"
>;

interface Props {
  navigation: ForgotPasswordScreenNavigationProp;
}

export function ForgotPasswordScreen({ navigation }: Props): React.JSX.Element {
  const { resetPassword, error, clearError, isLoading } = useAuth();
  const [email, setEmail] = useState("");
  const [validationError, setValidationError] = useState("");

  const handleResetPassword = async () => {
    clearError();
    setValidationError("");

    if (!email.trim()) {
      setValidationError("Email is required");
      return;
    }

    try {
      await resetPassword({ email: email.trim() });
      navigation.navigate("ResetPassword", { email: email.trim() });
    } catch {
      // Error handled by context
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.content}>
            <Text style={styles.title}>Reset Password</Text>
            <Text style={styles.description}>
              Enter your email address and we&apos;ll send you a code to reset your password.
            </Text>

            {(error || validationError) && (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}>{error || validationError}</Text>
              </View>
            )}

            <Input
              label="Email"
              placeholder="Enter your email"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                clearError();
                setValidationError("");
              }}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              leftIcon={<Mail color="#64748B" size={20} />}
            />

            <Button
              onPress={handleResetPassword}
              loading={isLoading}
              disabled={isLoading}
              style={styles.button}
            >
              <Text>Send Reset Code</Text>
            </Button>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  button: { marginTop: 8 },
  container: { backgroundColor: "#0F172A", flex: 1 },
  content: { flex: 1 },
  description: {
    color: "#94A3B8",
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 24,
  },
  errorContainer: {
    backgroundColor: "rgba(239, 68, 68, 0.1)",
    borderRadius: 8,
    marginBottom: 16,
    padding: 12,
  },
  errorText: { color: "#EF4444", fontSize: 14, textAlign: "center" },
  keyboardView: { flex: 1 },
  scrollContent: { flexGrow: 1, padding: 24 },
  title: { color: "#F8FAFC", fontSize: 24, fontWeight: "700", marginBottom: 8 },
});

export default ForgotPasswordScreen;
