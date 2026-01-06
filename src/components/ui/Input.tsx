import React, { useState } from "react";
import { View, TextInput, Text, StyleSheet, TextInputProps, TouchableOpacity } from "react-native";
import { Eye, EyeOff } from "lucide-react-native";

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export function Input({
  label,
  error,
  hint,
  leftIcon,
  rightIcon,
  secureTextEntry,
  style,
  ...props
}: InputProps): React.JSX.Element {
  const [isSecure, setIsSecure] = useState(secureTextEntry);

  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View style={[styles.inputContainer, error ? styles.inputError : null]}>
        {leftIcon && <View style={styles.leftIcon}>{leftIcon}</View>}
        <TextInput
          style={[
            styles.input,
            leftIcon ? styles.inputWithLeftIcon : null,
            rightIcon || secureTextEntry ? styles.inputWithRightIcon : null,
            style,
          ]}
          placeholderTextColor="#64748B"
          secureTextEntry={isSecure}
          {...props}
        />
        {secureTextEntry && (
          <TouchableOpacity onPress={() => setIsSecure(!isSecure)} style={styles.rightIcon}>
            {isSecure ? <EyeOff color="#64748B" size={20} /> : <Eye color="#64748B" size={20} />}
          </TouchableOpacity>
        )}
        {rightIcon && !secureTextEntry && <View style={styles.rightIcon}>{rightIcon}</View>}
      </View>
      {error && <Text style={styles.error}>{error}</Text>}
      {hint && !error && <Text style={styles.hint}>{hint}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 16 },
  error: { color: "#EF4444", fontSize: 12, marginTop: 4 },
  hint: { color: "#64748B", fontSize: 12, marginTop: 4 },
  input: {
    color: "#F8FAFC",
    flex: 1,
    fontSize: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  inputContainer: {
    alignItems: "center",
    backgroundColor: "#0F172A",
    borderColor: "#334155",
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
  },
  inputError: { borderColor: "#EF4444" },
  inputWithLeftIcon: { paddingLeft: 44 },
  inputWithRightIcon: { paddingRight: 44 },
  label: { color: "#CBD5E1", fontSize: 14, fontWeight: "500", marginBottom: 8 },
  leftIcon: { left: 12, position: "absolute", zIndex: 1 },
  rightIcon: { position: "absolute", right: 12, zIndex: 1 },
});

export default Input;
