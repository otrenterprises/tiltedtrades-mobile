import React, { useState, useEffect } from "react";
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { X, DollarSign, Calendar } from "lucide-react-native";
import { format, parseISO } from "date-fns";

import { useCreateBalanceEntry, useUpdateBalanceEntry } from "@/hooks/useBalance";
import type {
  ApiBalanceEntry,
  BalanceEntryType,
  CreateBalanceEntryRequest,
} from "@/types/api/balance.types";

interface BalanceEntryModalProps {
  isVisible: boolean;
  onClose: () => void;
  entry: ApiBalanceEntry | null; // null = create mode, entry = edit mode
  onSave?: () => void;
}

const COLORS = {
  background: "#0F172A",
  secondary: "#1E293B",
  tertiary: "#334155",
  accent: "#3B82F6",
  profit: "#10B981",
  loss: "#EF4444",
  textPrimary: "#F8FAFC",
  textSecondary: "#94A3B8",
  textMuted: "#64748B",
};

const TYPE_LABELS: Record<BalanceEntryType, string> = {
  deposit: "Deposit",
  withdrawal: "Withdrawal",
  fee: "Fee",
  commission_adjustment: "Comm Adj",
};

const BalanceEntryModal: React.FC<BalanceEntryModalProps> = ({
  isVisible,
  onClose,
  entry,
  onSave,
}) => {
  const [type, setType] = useState<BalanceEntryType>("deposit");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [description, setDescription] = useState("");
  const [isNegativeAdjustment, setIsNegativeAdjustment] = useState(true); // For commission_adjustment

  const createMutation = useCreateBalanceEntry();
  const updateMutation = useUpdateBalanceEntry();
  const isSaving = createMutation.isPending || updateMutation.isPending;

  useEffect(() => {
    if (isVisible && entry) {
      setType(entry.type);
      setAmount(Math.abs(entry.amount).toString());
      setDate(parseISO(entry.date));
      setDescription(entry.description);
      setIsNegativeAdjustment(entry.amount < 0);
    } else if (isVisible) {
      // Reset for create mode
      setType("deposit");
      setAmount("");
      setDate(new Date());
      setDescription("");
      setIsNegativeAdjustment(true);
    }
  }, [isVisible, entry]);

  const onDateChange = (_event: any, selectedDate?: Date) => {
    if (Platform.OS === "android") {
      setShowDatePicker(false);
    }
    if (selectedDate) {
      setDate(selectedDate);
    }
  };

  const handleSave = async () => {
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      Alert.alert("Invalid Amount", "Please enter a valid positive amount.");
      return;
    }
    if (!description.trim()) {
      Alert.alert("Description Required", "Please enter a description.");
      return;
    }

    const signedAmount =
      type === "commission_adjustment" && isNegativeAdjustment ? -numAmount : numAmount;

    const data: CreateBalanceEntryRequest = {
      type,
      amount: signedAmount,
      date: format(date, "yyyy-MM-dd"),
      description: description.trim(),
    };

    try {
      if (entry) {
        await updateMutation.mutateAsync({ entryId: entry.entryId, data });
      } else {
        await createMutation.mutateAsync(data);
      }
      onSave?.();
      onClose();
    } catch (error) {
      console.error("Failed to save entry:", error);
      Alert.alert("Error", "Failed to save entry. Please try again.");
    }
  };

  return (
    <Modal visible={isVisible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.container}
      >
        <View style={styles.backdrop}>
          <View style={styles.modalContent}>
            {/* Header */}
            <View style={styles.header}>
              <Text style={styles.title}>{entry ? "Edit Entry" : "Add Balance Entry"}</Text>
              <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                <X size={24} color={COLORS.textSecondary} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
              {/* Type Segmented Control */}
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Type</Text>
                <View style={styles.segmentedControl}>
                  {(
                    ["deposit", "withdrawal", "fee", "commission_adjustment"] as BalanceEntryType[]
                  ).map((t) => (
                    <TouchableOpacity
                      key={t}
                      style={[styles.segment, type === t && styles.segmentActive]}
                      onPress={() => setType(t)}
                    >
                      <Text style={[styles.segmentText, type === t && styles.segmentTextActive]}>
                        {TYPE_LABELS[t]}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Amount Input */}
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Amount</Text>
                <View style={styles.amountInputContainer}>
                  <DollarSign size={18} color={COLORS.textMuted} style={styles.inputIcon} />
                  <TextInput
                    style={styles.amountInput}
                    value={amount}
                    onChangeText={setAmount}
                    placeholder="0.00"
                    placeholderTextColor={COLORS.textMuted}
                    keyboardType="decimal-pad"
                  />
                </View>
              </View>

              {/* Commission Adjustment Direction Toggle */}
              {type === "commission_adjustment" && (
                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Adjustment Type</Text>
                  <View style={styles.toggleRow}>
                    <TouchableOpacity
                      style={[
                        styles.toggleButton,
                        isNegativeAdjustment && styles.toggleButtonActive,
                      ]}
                      onPress={() => setIsNegativeAdjustment(true)}
                    >
                      <Text
                        style={[styles.toggleText, isNegativeAdjustment && styles.toggleTextActive]}
                      >
                        Additional Cost
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[
                        styles.toggleButton,
                        !isNegativeAdjustment && styles.toggleButtonActiveGreen,
                      ]}
                      onPress={() => setIsNegativeAdjustment(false)}
                    >
                      <Text
                        style={[
                          styles.toggleText,
                          !isNegativeAdjustment && styles.toggleTextActive,
                        ]}
                      >
                        Rebate
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}

              {/* Date Picker */}
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Date</Text>
                <TouchableOpacity style={styles.dateButton} onPress={() => setShowDatePicker(true)}>
                  <Calendar size={18} color={COLORS.textMuted} />
                  <Text style={styles.dateText}>{format(date, "MM/dd/yyyy")}</Text>
                </TouchableOpacity>
                {showDatePicker && (
                  <DateTimePicker
                    value={date}
                    mode="date"
                    display={Platform.OS === "ios" ? "spinner" : "default"}
                    onChange={onDateChange}
                    maximumDate={new Date()}
                  />
                )}
              </View>

              {/* Description Input */}
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Description</Text>
                <TextInput
                  style={styles.descriptionInput}
                  value={description}
                  onChangeText={setDescription}
                  placeholder="Enter description..."
                  placeholderTextColor={COLORS.textMuted}
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                />
              </View>
            </ScrollView>

            {/* Footer Buttons */}
            <View style={styles.footer}>
              <TouchableOpacity
                style={[styles.button, styles.cancelButton]}
                onPress={onClose}
                disabled={isSaving}
              >
                <Text style={styles.buttonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, styles.saveButton, isSaving && styles.buttonDisabled]}
                onPress={handleSave}
                disabled={isSaving}
              >
                <Text style={styles.buttonText}>{isSaving ? "Saving..." : "Save"}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  amountInput: {
    color: COLORS.textPrimary,
    flex: 1,
    fontSize: 18,
    paddingVertical: 12,
  },
  amountInputContainer: {
    alignItems: "center",
    backgroundColor: COLORS.secondary,
    borderColor: COLORS.tertiary,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    paddingHorizontal: 12,
  },
  backdrop: {
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    flex: 1,
    justifyContent: "center",
  },
  body: { padding: 16 },
  button: {
    alignItems: "center",
    borderRadius: 8,
    justifyContent: "center",
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  buttonDisabled: { opacity: 0.5 },
  buttonText: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: "600",
  },
  cancelButton: { backgroundColor: COLORS.tertiary },
  closeButton: { padding: 4 },
  container: { flex: 1 },
  dateButton: {
    alignItems: "center",
    backgroundColor: COLORS.secondary,
    borderColor: COLORS.tertiary,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    gap: 8,
    padding: 12,
  },
  dateText: {
    color: COLORS.textPrimary,
    fontSize: 16,
  },
  descriptionInput: {
    backgroundColor: COLORS.secondary,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.tertiary,
    padding: 12,
    fontSize: 16,
    color: COLORS.textPrimary,
    minHeight: 80,
    // For Android, textAlignVertical needs to be set to 'top' for multiline TextInput
    textAlignVertical: "top",
  },
  fieldGroup: { marginBottom: 16 },
  footer: {
    borderTopColor: COLORS.tertiary,
    borderTopWidth: 1,
    flexDirection: "row",
    gap: 8,
    justifyContent: "flex-end",
    padding: 16,
  },
  header: {
    alignItems: "center",
    borderBottomColor: COLORS.tertiary,
    borderBottomWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 16,
  },
  inputIcon: { marginRight: 8 },
  label: {
    color: COLORS.textSecondary,
    fontSize: 14,
    fontWeight: "500",
    marginBottom: 8,
  },
  modalContent: {
    backgroundColor: COLORS.background,
    borderColor: COLORS.tertiary,
    borderRadius: 12,
    borderWidth: 1,
    maxHeight: "80%",
    maxWidth: 400,
    width: "90%",
  },
  saveButton: { backgroundColor: COLORS.accent, minWidth: 80 },
  segment: {
    alignItems: "center",
    flex: 1,
    paddingVertical: 10,
  },
  segmentActive: {
    backgroundColor: COLORS.accent,
    borderRadius: 7, // Adjust to fit within the parent's border radius
  },
  segmentText: {
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: "500",
  },
  segmentTextActive: {
    color: COLORS.textPrimary,
    fontWeight: "600",
  },
  segmentedControl: {
    backgroundColor: COLORS.secondary,
    borderColor: COLORS.tertiary,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    overflow: "hidden", // Ensures inner segments respect border radius
  },
  title: {
    color: COLORS.textPrimary,
    fontSize: 18,
    fontWeight: "700",
  },
  toggleButton: {
    alignItems: "center",
    backgroundColor: COLORS.secondary,
    borderColor: COLORS.tertiary,
    borderRadius: 8,
    borderWidth: 1,
    flex: 1,
    paddingVertical: 10,
  },
  toggleButtonActive: {
    backgroundColor: COLORS.loss,
    borderColor: COLORS.loss,
  },
  toggleButtonActiveGreen: {
    backgroundColor: COLORS.profit,
    borderColor: COLORS.profit,
  },
  toggleRow: {
    flexDirection: "row",
    gap: 8,
  },
  toggleText: {
    color: COLORS.textSecondary,
    fontSize: 14,
    fontWeight: "500",
  },
  toggleTextActive: {
    color: COLORS.textPrimary,
    fontWeight: "600",
  },
});

export { BalanceEntryModal };
export default BalanceEntryModal;
