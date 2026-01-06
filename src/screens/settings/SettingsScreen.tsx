/**
 * Settings Screen - Full Implementation
 * Mobile-optimized with accordion-style expandable sections
 */
import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Switch,
  ActivityIndicator,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  User,
  Palette,
  Briefcase,
  Shield,
  Bell,
  ChevronDown,
  Mail,
  Calendar,
  DollarSign,
  Sun,
  Moon,
  Smartphone,
  Globe,
  Clock,
  AlertCircle,
} from "lucide-react-native";

import { useSettings, getTimezones, getDateFormats, getCurrencies } from "@/hooks/useSettings";
import { useAuth } from "@/contexts/AuthContext";
import type {
  UserProfile,
  UserPreferences,
  UpdateProfileRequest,
  UpdatePreferencesRequest,
} from "@/types/api/user.types";

// Section configuration
interface Section {
  id: "general" | "display" | "broker" | "privacy" | "notifications";
  label: string;
  icon: typeof User;
  description: string;
}

// Picker component for selections
interface PickerProps {
  label: string;
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
  icon?: React.ReactNode;
}

function Picker({ label, options, value, onChange, icon }: PickerProps): React.JSX.Element {
  const [isExpanded, setIsExpanded] = useState(false);
  const selectedOption = options.find((opt) => opt.value === value);

  return (
    <View style={styles.pickerContainer}>
      <View style={styles.pickerLabelRow}>
        {icon}
        <Text style={styles.pickerLabel}>{label}</Text>
      </View>
      <TouchableOpacity
        style={styles.pickerButton}
        onPress={() => setIsExpanded(!isExpanded)}
        activeOpacity={0.7}
      >
        <Text style={styles.pickerValue}>{selectedOption?.label || value}</Text>
        <ChevronDown color="#94A3B8" size={16} />
      </TouchableOpacity>
      {isExpanded && (
        <View style={styles.pickerOptions}>
          {options.map((option) => (
            <TouchableOpacity
              key={option.value}
              style={[styles.pickerOption, option.value === value && styles.pickerOptionSelected]}
              onPress={() => {
                onChange(option.value);
                setIsExpanded(false);
              }}
            >
              <Text
                style={[
                  styles.pickerOptionText,
                  option.value === value && styles.pickerOptionTextSelected,
                ]}
              >
                {option.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
}

// Toggle Row component
interface ToggleRowProps {
  label: string;
  description?: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  icon?: React.ReactNode;
}

function ToggleRow({
  label,
  description,
  value,
  onValueChange,
  icon,
}: ToggleRowProps): React.JSX.Element {
  return (
    <View style={styles.toggleRow}>
      <View style={styles.toggleInfo}>
        <View style={styles.toggleLabelRow}>
          {icon}
          <Text style={styles.toggleLabel}>{label}</Text>
        </View>
        {description && <Text style={styles.toggleDescription}>{description}</Text>}
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: "#334155", true: "#3B82F6" }}
        thumbColor={value ? "#F8FAFC" : "#94A3B8"}
      />
    </View>
  );
}

// Theme selector buttons
interface ThemeSelectorProps {
  value: "light" | "dark" | "auto";
  onChange: (value: "light" | "dark" | "auto") => void;
}

function ThemeSelector({ value, onChange }: ThemeSelectorProps): React.JSX.Element {
  const themes: {
    id: "light" | "dark" | "auto";
    label: string;
    icon: typeof Sun;
  }[] = [
    { id: "light", label: "Light", icon: Sun },
    { id: "dark", label: "Dark", icon: Moon },
    { id: "auto", label: "Auto", icon: Smartphone },
  ];

  return (
    <View style={styles.themeSelectorContainer}>
      <View style={styles.pickerLabelRow}>
        <Palette color="#A855F7" size={16} />
        <Text style={styles.pickerLabel}>Theme</Text>
      </View>
      <View style={styles.themeButtonsRow}>
        {themes.map((theme) => {
          const IconComponent = theme.icon;
          const isSelected = value === theme.id;
          return (
            <TouchableOpacity
              key={theme.id}
              style={[styles.themeButton, isSelected && styles.themeButtonSelected]}
              onPress={() => onChange(theme.id)}
            >
              <IconComponent color={isSelected ? "#FFFFFF" : "#94A3B8"} size={16} />
              <Text style={[styles.themeButtonText, isSelected && styles.themeButtonTextSelected]}>
                {theme.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

// Section content components
interface GeneralSectionProps {
  profile: UserProfile;
  onUpdateProfile: (updates: UpdateProfileRequest) => void;
}

function GeneralSection({ profile, onUpdateProfile }: GeneralSectionProps): React.JSX.Element {
  const [displayName, setDisplayName] = useState(profile.displayName || "");

  const handleDisplayNameSubmit = () => {
    if (displayName !== profile.displayName) {
      onUpdateProfile({ displayName });
    }
  };

  return (
    <View style={styles.sectionContent}>
      <View style={styles.fieldContainer}>
        <View style={styles.fieldLabelRow}>
          <User color="#3B82F6" size={16} />
          <Text style={styles.fieldLabel}>Display Name</Text>
        </View>
        <TextInput
          style={styles.textInput}
          value={displayName}
          onChangeText={setDisplayName}
          onBlur={handleDisplayNameSubmit}
          placeholder="Enter your display name"
          placeholderTextColor="#64748B"
        />
      </View>

      <View style={styles.fieldContainer}>
        <View style={styles.fieldLabelRow}>
          <Mail color="#94A3B8" size={16} />
          <Text style={styles.fieldLabel}>Email</Text>
        </View>
        <View style={styles.readOnlyField}>
          <Text style={styles.readOnlyText}>{profile.email || "Not available"}</Text>
        </View>
        <Text style={styles.fieldHint}>Email cannot be changed</Text>
      </View>

      <Picker
        label="Timezone"
        options={getTimezones()}
        value={profile.timezone || "America/New_York"}
        onChange={(timezone) => onUpdateProfile({ timezone })}
        icon={<Globe color="#10B981" size={16} />}
      />
    </View>
  );
}

interface DisplaySectionProps {
  preferences: UserPreferences;
  onUpdatePreferences: (updates: UpdatePreferencesRequest) => void;
}

function DisplaySection({
  preferences,
  onUpdatePreferences,
}: DisplaySectionProps): React.JSX.Element {
  const displayPrefs = preferences.displayPreferences || {};

  return (
    <View style={styles.sectionContent}>
      <ThemeSelector
        value={displayPrefs.theme || "dark"}
        onChange={(theme) =>
          onUpdatePreferences({
            displayPreferences: { ...displayPrefs, theme },
          })
        }
      />

      <Picker
        label="Date Format"
        options={getDateFormats()}
        value={preferences.dateFormat || "MM/DD/YYYY"}
        onChange={(dateFormat) => onUpdatePreferences({ dateFormat })}
        icon={<Calendar color="#F97316" size={16} />}
      />

      <Picker
        label="Currency"
        options={getCurrencies()}
        value={preferences.currency || "USD"}
        onChange={(currency) => onUpdatePreferences({ currency })}
        icon={<DollarSign color="#EAB308" size={16} />}
      />

      <Picker
        label="Display Timezone"
        options={[{ value: "local", label: "Device Local Time" }, ...getTimezones()]}
        value={displayPrefs.displayTimezone || "local"}
        onChange={(displayTimezone) =>
          onUpdatePreferences({
            displayPreferences: { ...displayPrefs, displayTimezone },
          })
        }
        icon={<Clock color="#06B6D4" size={16} />}
      />

      <ToggleRow
        label="Show Commissions"
        description="Display commission costs in trade details"
        value={displayPrefs.showCommissions ?? true}
        onValueChange={(showCommissions) =>
          onUpdatePreferences({
            displayPreferences: { ...displayPrefs, showCommissions },
          })
        }
      />
    </View>
  );
}

interface BrokerSectionProps {
  preferences: UserPreferences;
  onUpdatePreferences: (updates: UpdatePreferencesRequest) => void;
}

function BrokerSection({
  preferences,
  onUpdatePreferences,
}: BrokerSectionProps): React.JSX.Element {
  const brokerSettings = preferences.brokerSettings || {};
  // Filter out defaultTimezone key, as it's a direct property, not a broker ID
  const brokerIds = Object.keys(brokerSettings).filter((key) => key !== "defaultTimezone");

  return (
    <View style={styles.sectionContent}>
      {brokerIds.length === 0 ? (
        <View style={styles.emptyState}>
          <Briefcase color="#64748B" size={32} />
          <Text style={styles.emptyStateText}>No brokers configured</Text>
          <Text style={styles.emptyStateSubtext}>
            Upload trade files to automatically add brokers
          </Text>
        </View>
      ) : (
        brokerIds.map((brokerId) => {
          const currentBrokerSetting = brokerSettings[brokerId];
          // Type guard to ensure currentBrokerSetting is BrokerSetting
          if (!currentBrokerSetting || typeof currentBrokerSetting.timezone !== "string") {
            // If it's not a valid BrokerSetting, skip rendering or handle error
            return null;
          }
          return (
            <View key={brokerId} style={styles.brokerItem}>
              <View style={styles.brokerHeader}>
                <Briefcase color="#3B82F6" size={16} />
                <Text style={styles.brokerName}>{brokerId}</Text>
              </View>
              <Picker
                label="Timezone"
                options={getTimezones()}
                value={currentBrokerSetting.timezone || "UTC"}
                onChange={(timezone) =>
                  onUpdatePreferences({
                    brokerSettings: {
                      ...brokerSettings,
                      [brokerId]: { ...currentBrokerSetting, timezone },
                    },
                  })
                }
                icon={<Clock color="#06B6D4" size={16} />}
              />
            </View>
          );
        })
      )}

      <TouchableOpacity style={styles.addBrokerButton}>
        <Text style={styles.addBrokerText}>+ Add Broker Settings</Text>
      </TouchableOpacity>
    </View>
  );
}

interface PrivacySectionProps {
  profile: UserProfile;
  onUpdateProfile: (updates: UpdateProfileRequest) => void;
}

function PrivacySection({ profile, onUpdateProfile }: PrivacySectionProps): React.JSX.Element {
  // Handle isPublic which can be boolean or string
  const isPublicValue =
    typeof profile.isPublic === "string"
      ? profile.isPublic === "true"
      : (profile.isPublic ?? false);

  return (
    <View style={styles.sectionContent}>
      <ToggleRow
        label="Make Profile Public"
        description="Allow other users to view your profile and trading statistics"
        value={isPublicValue}
        onValueChange={(isPublic) => onUpdateProfile({ isPublic })}
        icon={<Globe color="#3B82F6" size={16} />}
      />

      <View style={styles.infoBox}>
        <Shield color="#3B82F6" size={20} />
        <View style={styles.infoBoxContent}>
          <Text style={styles.infoBoxTitle}>Your Data Privacy</Text>
          <Text style={styles.infoBoxText}>
            Your trade data is encrypted and stored securely. We never share your personal trading
            information with third parties.
          </Text>
        </View>
      </View>
    </View>
  );
}

interface NotificationsSectionProps {
  preferences: UserPreferences;
  onUpdatePreferences: (updates: UpdatePreferencesRequest) => void;
}

function NotificationsSection({
  preferences,
  onUpdatePreferences,
}: NotificationsSectionProps): React.JSX.Element {
  const notifications = preferences.notifications || {};

  const updateNotification = (
    key: keyof NonNullable<UserPreferences["notifications"]>,
    value: boolean,
  ) => {
    onUpdatePreferences({
      notifications: { ...notifications, [key]: value },
    });
  };

  return (
    <View style={styles.sectionContent}>
      <ToggleRow
        label="Email Notifications"
        description="Receive platform updates and important announcements"
        value={notifications.emailEnabled ?? false}
        onValueChange={(value) => updateNotification("emailEnabled", value)}
        icon={<Mail color="#3B82F6" size={16} />}
      />

      <ToggleRow
        label="Push Notifications"
        description="Get notified about important events on your device"
        value={notifications.pushEnabled ?? false}
        onValueChange={(value) => updateNotification("pushEnabled", value)}
        icon={<Bell color="#A855F7" size={16} />}
      />

      <ToggleRow
        label="Weekly Trading Report"
        description="Receive a summary of your weekly performance"
        value={notifications.weeklyReport ?? false}
        onValueChange={(value) => updateNotification("weeklyReport", value)}
      />
    </View>
  );
}

// Main Settings Screen
export function SettingsScreen(): React.JSX.Element {
  const [expandedSection, setExpandedSection] = useState<string | null>("general");
  const { signOut } = useAuth();
  const { profile, preferences, isLoading, error, updateProfile, updatePreferences } =
    useSettings();

  const adaptedUpdateProfile = useCallback(
    (updates: Partial<UserProfile>) => {
      const newUpdates: UpdateProfileRequest = { ...updates };
      // Ensure 'isPublic' is boolean if present and was originally a string
      if (typeof updates.isPublic === "string") {
        newUpdates.isPublic = updates.isPublic === "true";
      } else if (updates.isPublic === null) {
        // If isPublic is null, pass undefined to effectively remove it or let default
        newUpdates.isPublic = undefined;
      } else {
        newUpdates.isPublic = updates.isPublic;
      }
      updateProfile(newUpdates);
    },
    [updateProfile]
  );

  const adaptedUpdatePreferences = useCallback(
    (updates: Partial<UserPreferences>) => {
      // Direct type assertion, as Partial<UserPreferences> should be compatible
      // with UpdatePreferencesRequest given the changes made.
      updatePreferences(updates as UpdatePreferencesRequest);
    },
    [updatePreferences]
  );

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container} edges={["bottom"]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#3B82F6" />
          <Text style={styles.loadingText}>Loading settings...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container} edges={["bottom"]}>
        <View style={styles.loadingContainer}>
          <AlertCircle color="#EF4444" size={48} />
          <Text style={styles.errorText}>Failed to load settings</Text>
          <Text style={styles.errorSubtext}>
            {(error as Error).message || "An unknown error occurred."}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {profile && (
          <GeneralSection profile={profile} onUpdateProfile={adaptedUpdateProfile} />
        )}
        {preferences && (
          <>
            <DisplaySection
              preferences={preferences}
              onUpdatePreferences={adaptedUpdatePreferences}
            />
            <BrokerSection
              preferences={preferences}
              onUpdatePreferences={adaptedUpdatePreferences}
            />
            <NotificationsSection
              preferences={preferences}
              onUpdatePreferences={adaptedUpdatePreferences}
            />
          </>
        )}
        {profile && (
          <PrivacySection profile={profile} onUpdateProfile={adaptedUpdateProfile} />
        )}
        <TouchableOpacity
          style={styles.signOutButton}
          onPress={() => {
            Alert.alert("Sign Out", "Are you sure you want to sign out?", [
              { text: "Cancel", style: "cancel" },
              { text: "Sign Out", style: "destructive", onPress: () => signOut() },
            ]);
          }}
        >
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  accountInfoCard: {
    marginTop: 8,
  },
  accountInfoLabel: {
    color: "#94A3B8",
    fontSize: 14,
  },
  accountInfoRow: {
    borderBottomColor: "#334155",
    borderBottomWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
  },
  accountInfoTitle: {
    color: "#CBD5E1",
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 12,
    textAlign: "center",
  },
  accountInfoValue: {
    color: "#F8FAFC",
    fontSize: 14,
    fontWeight: "500",
  },
  addBrokerButton: {
    alignItems: "center",
    borderColor: "#334155",
    borderRadius: 8,
    borderStyle: "dashed",
    borderWidth: 1,
    padding: 12,
  },
  addBrokerText: {
    color: "#3B82F6",
    fontSize: 14,
    fontWeight: "500",
  },
  brokerHeader: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
    marginBottom: 12,
  },
  brokerItem: {
    backgroundColor: "#0F172A",
    borderRadius: 8,
    marginBottom: 12,
    padding: 12,
  },
  brokerName: {
    color: "#F8FAFC",
    fontSize: 16,
    fontWeight: "600",
  },
  container: {
    backgroundColor: "#0F172A",
    flex: 1,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 24,
  },
  emptyStateSubtext: {
    color: "#64748B",
    fontSize: 14,
    marginTop: 4,
    textAlign: "center",
  },
  emptyStateText: {
    color: "#94A3B8",
    fontSize: 16,
    fontWeight: "600",
    marginTop: 12,
  },
  errorSubtext: {
    color: "#94A3B8",
    fontSize: 14,
    marginTop: 8,
    textAlign: "center",
  },
  errorText: {
    color: "#F87171",
    fontSize: 18,
    fontWeight: "600",
    marginTop: 16,
  },
  fieldContainer: {
    marginBottom: 8,
  },
  fieldHint: {
    color: "#64748B",
    fontSize: 12,
    marginTop: 4,
  },
  fieldLabel: {
    color: "#94A3B8",
    fontSize: 14,
    fontWeight: "500",
  },
  fieldLabelRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
    marginBottom: 8,
  },
  header: {
    marginBottom: 20,
  },
  headerRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
    marginBottom: 4,
  },
  infoBox: {
    backgroundColor: "rgba(59, 130, 246, 0.1)",
    borderColor: "rgba(59, 130, 246, 0.2)",
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    gap: 12,
    marginTop: 8,
    padding: 12,
  },
  infoBoxContent: {
    flex: 1,
  },
  infoBoxText: {
    color: "#CBD5E1",
    fontSize: 12,
    lineHeight: 18,
  },
  infoBoxTitle: {
    color: "#3B82F6",
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 4,
  },
  loadingContainer: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
    padding: 16,
  },
  loadingText: {
    color: "#94A3B8",
    fontSize: 16,
    marginTop: 12,
  },
  pickerButton: {
    alignItems: "center",
    backgroundColor: "#0F172A",
    borderColor: "#334155",
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 12,
  },
  pickerContainer: {
    marginBottom: 8,
  },
  pickerLabel: {
    color: "#94A3B8",
    fontSize: 14,
    fontWeight: "500",
  },
  pickerLabelRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
    marginBottom: 8,
  },
  pickerOption: {
    borderBottomColor: "#334155",
    borderBottomWidth: 1,
    padding: 12,
  },
  pickerOptionSelected: {
    backgroundColor: "#3B82F6",
  },
  pickerOptionText: {
    color: "#F8FAFC",
    fontSize: 14,
  },
  pickerOptionTextSelected: {
    fontWeight: "600",
  },
  pickerOptions: {
    backgroundColor: "#1E293B",
    borderColor: "#334155",
    borderRadius: 8,
    borderWidth: 1,
    marginTop: 4,
    overflow: "hidden",
  },
  pickerValue: {
    color: "#F8FAFC",
    fontSize: 16,
  },
  readOnlyField: {
    backgroundColor: "#0F172A",
    borderColor: "#334155",
    borderRadius: 8,
    borderWidth: 1,
    padding: 12,
  },
  readOnlyText: {
    color: "#64748B",
    fontSize: 16,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  scrollView: {
    flex: 1,
  },
  sectionBody: {
    borderTopColor: "#334155",
    borderTopWidth: 1,
    padding: 16,
  },
  sectionCard: {
    marginBottom: 12,
    overflow: "hidden",
  },
  sectionContent: {
    gap: 16,
  },
  sectionDescription: {
    color: "#94A3B8",
    fontSize: 12,
    marginTop: 2,
  },
  sectionHeader: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 16,
  },
  sectionHeaderLeft: {
    alignItems: "center",
    flexDirection: "row",
    flex: 1,
    gap: 12,
  },
  sectionHeaderText: {
    flex: 1,
  },
  sectionTitle: {
    color: "#F8FAFC",
    fontSize: 16,
    fontWeight: "600",
  },
  signOutButton: {
    alignItems: "center",
    backgroundColor: "#EF4444",
    borderRadius: 8,
    flexDirection: "row",
    gap: 8,
    justifyContent: "center",
    marginTop: 16,
    padding: 16,
  },
  signOutText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  subtitle: {
    color: "#94A3B8",
    fontSize: 14,
    marginLeft: 36,
  },
  textInput: {
    backgroundColor: "#0F172A",
    borderColor: "#334155",
    borderRadius: 8,
    borderWidth: 1,
    color: "#F8FAFC",
    fontSize: 16,
    padding: 12,
  },
  themeButton: {
    alignItems: "center",
    borderRadius: 6,
    flex: 1,
    flexDirection: "row",
    gap: 6,
    justifyContent: "center",
    paddingHorizontal: 8,
    paddingVertical: 10,
  },
  themeButtonSelected: {
    backgroundColor: "#3B82F6",
  },
  themeButtonText: {
    color: "#94A3B8",
    fontSize: 14,
  },
  themeButtonTextSelected: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  themeButtonsRow: {
    backgroundColor: "#0F172A",
    borderColor: "#334155",
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    padding: 4,
  },
  themeSelectorContainer: {
    marginBottom: 8,
  },
  title: {
    color: "#F8FAFC",
    fontSize: 28,
    fontWeight: "700",
  },
  toggleDescription: {
    color: "#64748B",
    fontSize: 12,
    marginLeft: 24,
    marginTop: 4,
  },
  toggleInfo: {
    flex: 1,
    marginRight: 16,
  },
  toggleLabel: {
    color: "#F8FAFC",
    fontSize: 14,
    fontWeight: "500",
  },
  toggleLabelRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
  },
  toggleRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
  },
  updatingOverlay: {
    position: "absolute",
    right: 8,
    top: 8,
    zIndex: 1,
  },
});

export default SettingsScreen;
