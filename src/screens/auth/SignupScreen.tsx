/**
 * Signup Screen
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
import { Mail, Lock, User } from "lucide-react-native";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { AuthStackParamList } from "@/navigation/AuthNavigator";

type SignupScreenNavigationProp = NativeStackNavigationProp<AuthStackParamList, "Signup">;

interface Props {
  navigation: SignupScreenNavigationProp;
}

export function SignupScreen({ navigation }: Props): React.JSX.Element {
  const { signUp, error, clearError, isLoading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [username, setUsername] = useState("");
  const [validationError, setValidationError] = useState("");

  const handleSignup = async () => {
    clearError();
    setValidationError("");

    if (!email.trim()) {
      setValidationError("Email is required");
      return;
    }
    if (!password) {
      setValidationError("Password is required");
      return;
    }
    if (password.length < 8) {
      setValidationError("Password must be at least 8 characters");
      return;
    }
    if (password !== confirmPassword) {
      setValidationError("Passwords do not match");
      return;
    }

    try {
      await signUp({
        email: email.trim(),
        password,
        username: username.trim() || undefined,
      });
      navigation.navigate("ConfirmSignUp", { email: email.trim() });
    } catch {
      // Error handled by context
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.header}>
            <Text style={styles.logo}>TiltedTrades</Text>
            <Text style={styles.subtitle}>Create your account</Text>
          </View>

          <View style={styles.form}>
            {(error || validationError) && (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}>{error || validationError}</Text>
              </View>
            )}

            <Input
              label="Username (optional)"
              placeholder="Choose a username"
              value={username}
              onChangeText={(text) => {
                setUsername(text);
                clearError();
                setValidationError("");
              }}
              autoCapitalize="none"
              leftIcon={<User color="#64748B" size={20} />}
            />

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

            <Input
              label="Password"
              placeholder="Create a password"
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                clearError();
                setValidationError("");
              }}
              secureTextEntry
              leftIcon={<Lock color="#64748B" size={20} />}
              hint="At least 8 characters"
            />

            <Input
              label="Confirm Password"
              placeholder="Confirm your password"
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
              onPress={handleSignup}
              loading={isLoading}
              disabled={isLoading}
              style={styles.signupButton}
            >
              <Text>Create Account</Text>
            </Button>

            <View style={styles.loginContainer}>
              <Text style={styles.loginText}>Already have an account? </Text>
              <TouchableOpacity onPress={() => navigation.navigate("Login")}>
                <Text style={styles.loginLink}>Sign in</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: "#0F172A", flex: 1 },
  errorContainer: {
    backgroundColor: "rgba(239, 68, 68, 0.1)",
    borderRadius: 8,
    marginBottom: 16,
    padding: 12,
  },
  errorText: { color: "#EF4444", fontSize: 14, textAlign: "center" },
  form: { width: "100%" },
  header: { alignItems: "center", marginBottom: 40 },
  keyboardView: { flex: 1 },
  loginContainer: { flexDirection: "row", justifyContent: "center" },
  loginLink: { color: "#3B82F6", fontSize: 14, fontWeight: "500" },
  loginText: { color: "#94A3B8", fontSize: 14 },
  logo: { color: "#3B82F6", fontSize: 32, fontWeight: "700", marginBottom: 8 },
  scrollContent: { flexGrow: 1, justifyContent: "center", padding: 24 },
  signupButton: { marginBottom: 24, marginTop: 8 },
  subtitle: { color: "#94A3B8", fontSize: 16 },
});

export default SignupScreen;
