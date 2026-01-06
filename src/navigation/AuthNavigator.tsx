import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

// Import auth screens
import { LoginScreen } from "@/screens/auth/LoginScreen";
import { SignupScreen } from "@/screens/auth/SignupScreen";
import { ForgotPasswordScreen } from "@/screens/auth/ForgotPasswordScreen";
import { ConfirmSignUpScreen } from "@/screens/auth/ConfirmSignUpScreen";
import { ResetPasswordScreen } from "@/screens/auth/ResetPasswordScreen";

/**
 * Type definitions for Auth Stack navigation
 */
export type AuthStackParamList = {
  Login: undefined;
  Signup: undefined;
  ForgotPassword: undefined;
  ConfirmSignUp: { email: string };
  ResetPassword: { email?: string; code?: string };
};

const Stack = createNativeStackNavigator<AuthStackParamList>();

/**
 * AuthNavigator - Stack navigator for authentication flow
 * Dark theme styling matching web app (#0F172A background)
 */
export function AuthNavigator(): React.JSX.Element {
  return (
    <Stack.Navigator
      initialRouteName="Login"
      screenOptions={{
        headerShown: false,
        contentStyle: {
          backgroundColor: "#0F172A",
        },
        animation: "slide_from_right",
        headerStyle: {
          backgroundColor: "#1E293B",
        },
        headerTintColor: "#F8FAFC",
        headerTitleStyle: {
          fontWeight: "600",
        },
      }}
    >
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Signup" component={SignupScreen} />
      <Stack.Screen
        name="ForgotPassword"
        component={ForgotPasswordScreen}
        options={{
          headerShown: true,
          headerBackTitle: "Back",
          title: "Forgot Password",
        }}
      />
      <Stack.Screen
        name="ConfirmSignUp"
        component={ConfirmSignUpScreen}
        options={{
          headerShown: true,
          headerBackTitle: "Back",
          title: "Verify Email",
        }}
      />
      <Stack.Screen
        name="ResetPassword"
        component={ResetPasswordScreen}
        options={{
          headerShown: true,
          headerBackTitle: "Back",
          title: "Reset Password",
        }}
      />
    </Stack.Navigator>
  );
}

export default AuthNavigator;
