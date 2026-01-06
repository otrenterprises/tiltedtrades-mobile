/**
 * Reset Password Screen
 */

import React, { useState } from "react";
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RouteProp } from "@react-navigation/native";
import { KeyRound, Lock } from "lucide-react-native";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { AuthStackParamList } from "@/navigation/AuthNavigator";

type ResetPasswordScreenNavigationProp = NativeStackNavigationProp<
  AuthStackParamList,
  "ResetPassword"
>;
type ResetPasswordScreenRouteProp = RouteProp<AuthStackParamList, "ResetPassword">;

interface Props {
  navigation: ResetPasswordScreenNavigationProp;
  route: ResetPasswordScreenRouteProp;
}

export function ResetPasswordScreen({ navigation, route }: Props): React.JSX.Element {
  const email = route.params?.email || "";
  const { confirmResetPassword, error, clearError, isLoading } = useAuth();
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [validationError, setValidationError] = useState("");

  const handleResetPassword = async () => {
    clearError();
    setValidationError("");

    if (!code.trim()) {
      setValidationError("Verification code is required");
      return;
    }
    if (!newPassword) {
      setValidationError("New password is required");
      return;
    }
    if (newPassword.length < 8) {
      setValidationError("Password must be at least 8 characters");
      return;
    }
    if (newPassword !== confirmPassword) {
      setValidationError("Passwords do not match");
      return;
    }

    try {
      await confirmResetPassword({ email, code: code.trim(), newPassword });
      navigation.navigate("Login");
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
            <Text style={styles.title}>Create New Password</Text>
            <Text style={styles.description}>
              Enter the verification code from your email and create a new password.
            </Text>

            {(error || validationError) && (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}>{error || validationError}</Text>
              </View>
            )}

            <Input
              label="Verification Code"
              placeholder="Enter 6-digit code"
              value={code}
              onChangeText={(text) => {
                setCode(text);
                clearError();
                setValidationError("");
              }}
              keyboardType="number-pad"
              maxLength={6}
              leftIcon={<KeyRound color="#64748B" size={20} />}
            />

            <Input
              label="New Password"
              placeholder="Enter new password"
              value={newPassword}
              onChangeText={(text) => {
                setNewPassword(text);
                clearError();
                setValidationError("");
              }}
              secureTextEntry
              leftIcon={<Lock color="#64748B" size={20} />}
              hint="At least 8 characters"
            />

            <Input
              label="Confirm Password"
              placeholder="Confirm new password"
              value={confirmPassword}
              onChangeText={(text) => {
                setConfirmPassword(text);
                clearError();
                setValidationError("");
              }}
              secureTextEntry
              leftIcon={<Lock color="#64748B" size={20} />}
            />

            <Button
              onPress={handleResetPassword}
              loading={isLoading}
              disabled={isLoading}
              style={styles.button}
            >
              <Text>Reset Password</Text>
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

export default ResetPasswordScreen;
