/**
 * Confirm Sign Up Screen
 */

import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RouteProp } from "@react-navigation/native";
import { KeyRound } from "lucide-react-native";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { AuthStackParamList } from "@/navigation/AuthNavigator";

type ConfirmSignUpScreenNavigationProp = NativeStackNavigationProp<
  AuthStackParamList,
  "ConfirmSignUp"
>;
type ConfirmSignUpScreenRouteProp = RouteProp<AuthStackParamList, "ConfirmSignUp">;

interface Props {
  navigation: ConfirmSignUpScreenNavigationProp;
  route: ConfirmSignUpScreenRouteProp;
}

export function ConfirmSignUpScreen({ route }: Props): React.JSX.Element {
  const { email } = route.params;
  const { confirmSignUp, resendConfirmationCode, error, clearError, isLoading } = useAuth();
  const [code, setCode] = useState("");
  const [validationError, setValidationError] = useState("");
  const [resendSuccess, setResendSuccess] = useState(false);

  const handleConfirm = async () => {
    clearError();
    setValidationError("");

    if (!code.trim()) {
      setValidationError("Verification code is required");
      return;
    }

    try {
      await confirmSignUp({ email, code: code.trim() });
    } catch {
      // Error handled by context
    }
  };

  const handleResend = async () => {
    try {
      await resendConfirmationCode(email);
      setResendSuccess(true);
      setTimeout(() => setResendSuccess(false), 3000);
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
            <Text style={styles.title}>Verify Your Email</Text>
            <Text style={styles.description}>
              We&apos;ve sent a verification code to {email}. Enter it below to verify your account.
            </Text>

            {(error || validationError) && (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}>{error || validationError}</Text>
              </View>
            )}

            {resendSuccess && (
              <View style={styles.successContainer}>
                <Text style={styles.successText}>Verification code sent!</Text>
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

            <Button
              onPress={handleConfirm}
              loading={isLoading}
              disabled={isLoading}
              style={styles.button}
            >
              <Text>Verify Email</Text>
            </Button>

            <TouchableOpacity onPress={handleResend} style={styles.resendContainer}>
              <Text style={styles.resendText}>Didn&apos;t receive the code? </Text>
              <Text style={styles.resendLink}>Resend</Text>
            </TouchableOpacity>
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
  resendContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 24,
  },
  resendLink: { color: "#3B82F6", fontSize: 14, fontWeight: "500" },
  resendText: { color: "#94A3B8", fontSize: 14 },
  scrollContent: { flexGrow: 1, padding: 24 },
  successContainer: {
    backgroundColor: "rgba(16, 185, 129, 0.1)",
    borderRadius: 8,
    marginBottom: 16,
    padding: 12,
  },
  successText: { color: "#10B981", fontSize: 14, textAlign: "center" },
  title: { color: "#F8FAFC", fontSize: 24, fontWeight: "700", marginBottom: 8 },
});

export default ConfirmSignUpScreen;
