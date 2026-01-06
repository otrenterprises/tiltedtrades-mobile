/**
 * CommissionOverrideModal Component
 * Modal for editing commission on a single trade in React Native.
 * Shows current commission, input for new value, and calculated P&L difference.
 */

import React, { useState, useMemo, useEffect } from "react";
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { DollarSign, X } from "lucide-react-native";
import type { Trade } from "@/hooks/useTrades";
import { useCommissionOverride } from "@/hooks/useCommissionOverride";

interface CommissionOverrideModalProps {
  /** Whether the modal is visible */
  isVisible: boolean;
  /** The trade to edit commission for */
  trade: Trade | null;
  /** Callback when modal is closed */
  onClose: () => void;
  /** Callback after successful save */
  onSave?: () => void;
}

/**
 * Modal for overriding commission on a single trade
 */
const CommissionOverrideModal: React.FC<CommissionOverrideModalProps> = ({
  isVisible,
  trade,
  onClose,
  onSave,
}) => {
  const [newCommissionValue, setNewCommissionValue] = useState<string>("");
  const [reason, setReason] = useState<string>("");

  const { saveOverrideAsync, isLoading, reset } = useCommissionOverride();

  // Initialize with current commission when trade changes or modal opens
  useEffect(() => {
    if (isVisible && trade) {
      // Show absolute value for user input (commission is stored as negative)
      setNewCommissionValue(Math.abs(trade.commission ?? 0).toFixed(2));
      setReason("");
      reset();
    }
  }, [isVisible, trade, reset]);

  const originalCommission = trade?.originalCommission ?? trade?.commission ?? 0;
  const currentCommission = trade?.commission ?? 0;

  const commissionValue = useMemo(() => {
    const parsedValue = parseFloat(newCommissionValue);
    return isNaN(parsedValue) ? null : parsedValue;
  }, [newCommissionValue]);

  // Calculate P&L difference (positive = savings, negative = additional cost)
  // Commission is stored as negative, so less negative = savings
  const plDifference = useMemo(() => {
    if (commissionValue === null) return 0;
    // New commission as negative value
    const newComm = -Math.abs(commissionValue);
    // Difference: new minus current (if new is less negative, result is positive = savings)
    return newComm - currentCommission;
  }, [commissionValue, currentCommission]);

  const handleSave = async () => {
    if (!trade || commissionValue === null) return;

    try {
      // Commission should be stored as negative
      const commissionToSave = -Math.abs(commissionValue);

      await saveOverrideAsync({
        tradeId: trade.id,
        newCommission: commissionToSave,
        originalCommission: originalCommission,
        reason: reason || undefined,
      });

      onSave?.();
      handleClose();
    } catch (error) {
      console.error("Failed to save commission override:", error);
    }
  };

  const handleClose = () => {
    setNewCommissionValue("");
    setReason("");
    onClose();
  };

  // Check if value has changed from current
  const hasChange = useMemo(() => {
    if (commissionValue === null) return false;
    return Math.abs(commissionValue) !== Math.abs(currentCommission);
  }, [commissionValue, currentCommission]);

  const renderPLDifference = () => {
    if (!hasChange || commissionValue === null) {
      return null;
    }
    // Positive difference = savings (lower commission = higher profit)
    const isSavings = plDifference > 0;
    const color = isSavings ? "#22C55E" : "#EF4444";
    const sign = isSavings ? "+" : "";

    return (
      <Text style={[styles.plDifference, { color }]}>
        P&L Impact: {sign}${Math.abs(plDifference).toFixed(2)}
      </Text>
    );
  };

  return (
    <Modal visible={isVisible} transparent animationType="slide">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.container}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalContent}>
            <View style={styles.header}>
              <View style={styles.headerTextContainer}>
                <Text style={styles.title}>Commission Override</Text>
                {trade && (
                  <View style={styles.tradeInfo}>
                    <Text style={styles.symbol}>{trade.symbol}</Text>
                    <View
                      style={[
                        styles.sideBadge,
                        {
                          backgroundColor: trade.side === "long" ? "#22C55E" : "#EF4444",
                        },
                      ]}
                    >
                      <Text style={styles.sideText}>{trade.side.toUpperCase()}</Text>
                    </View>
                  </View>
                )}
              </View>
              <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
                <X size={24} color="#94A3B8" />
              </TouchableOpacity>
            </View>

            <View style={styles.content}>
              <View style={styles.commissionInfo}>
                <Text style={styles.label}>Current Commission</Text>
                <Text style={styles.currentCommission}>
                  ${Math.abs(currentCommission).toFixed(2)}
                </Text>
                {trade?.hasCommissionOverride && (
                  <Text style={styles.overrideNote}>
                    Original: ${Math.abs(originalCommission).toFixed(2)}
                  </Text>
                )}
              </View>

              <View style={styles.inputContainer}>
                <DollarSign size={18} color="#94A3B8" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="New Commission"
                  placeholderTextColor="#64748B"
                  keyboardType="decimal-pad"
                  value={newCommissionValue}
                  onChangeText={setNewCommissionValue}
                />
              </View>

              {renderPLDifference()}

              <TextInput
                style={[styles.input, styles.reasonInput]}
                placeholder="Reason (Optional)"
                placeholderTextColor="#64748B"
                value={reason}
                onChangeText={setReason}
                multiline
              />
            </View>

            <View style={styles.footer}>
              <TouchableOpacity
                onPress={handleClose}
                style={[styles.button, styles.cancelButton]}
                disabled={isLoading}
              >
                <Text style={styles.buttonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleSave}
                style={[
                  styles.button,
                  styles.saveButton,
                  (!hasChange || isLoading) && styles.buttonDisabled,
                ]}
                disabled={isLoading || !hasChange}
              >
                {isLoading ? (
                  <Text style={styles.buttonText}>Saving...</Text>
                ) : (
                  <Text style={styles.buttonText}>Save</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    borderRadius: 8,
    justifyContent: "center",
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: "#F8FAFC",
    fontSize: 16,
    fontWeight: "bold",
  },
  cancelButton: {
    backgroundColor: "#475569",
    marginRight: 8,
  },
  closeButton: {
    padding: 4,
  },
  commissionInfo: {
    marginBottom: 16,
  },
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  currentCommission: {
    color: "#F8FAFC",
    fontSize: 16,
    fontWeight: "bold",
  },
  footer: {
    borderTopColor: "#334155",
    borderTopWidth: 1,
    flexDirection: "row",
    justifyContent: "flex-end",
    padding: 16,
  },
  header: {
    alignItems: "center",
    borderBottomColor: "#334155",
    borderBottomWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 16,
  },
  headerTextContainer: {
    flex: 1,
  },
  input: {
    color: "#F8FAFC",
    flex: 1,
    fontSize: 16,
    paddingVertical: 12,
  },
  inputContainer: {
    alignItems: "center",
    backgroundColor: "#1E293B",
    borderColor: "#334155",
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    paddingHorizontal: 12,
  },
  inputIcon: {
    marginRight: 8,
  },
  label: {
    color: "#94A3B8",
    fontSize: 14,
    marginBottom: 4,
  },
  modalBackdrop: {
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    flex: 1,
    justifyContent: "center",
  },
  modalContent: {
    backgroundColor: "#0F172A",
    borderColor: "#334155",
    borderRadius: 12,
    borderWidth: 1,
    maxWidth: 400,
    overflow: "hidden",
    width: "90%",
  },
  overrideNote: {
    color: "#64748B",
    fontSize: 12,
    marginTop: 2,
  },
  plDifference: {
    fontSize: 14,
    fontWeight: "500",
    marginTop: 8,
    textAlign: "center",
  },
  reasonInput: {
    backgroundColor: "#1E293B",
    borderColor: "#334155",
    borderRadius: 8,
    borderWidth: 1,
    height: 80,
    marginTop: 12,
    paddingHorizontal: 12,
    textAlignVertical: "top",
  },
  saveButton: {
    backgroundColor: "#3B82F6",
    minWidth: 80,
  },
  sideBadge: {
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  sideText: {
    color: "#F8FAFC",
    fontSize: 12,
    fontWeight: "bold",
  },
  symbol: {
    color: "#CBD5E1",
    fontSize: 16,
    fontWeight: "bold",
    marginRight: 8,
  },
  title: {
    color: "#F8FAFC",
    fontSize: 18,
    fontWeight: "bold",
  },
  tradeInfo: {
    alignItems: "center",
    flexDirection: "row",
    marginTop: 4,
  },
});

export { CommissionOverrideModal };
export default CommissionOverrideModal;
