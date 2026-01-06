/**
 * @fileoverview User API Types for TiltedTrades Mobile.
 * These types define user profiles, preferences, and related data structures
 * for the mobile application's settings and user management features.
 */

/**
 * @interface BrokerSetting
 * @description Per-broker configuration settings
 */
export interface BrokerSetting {
  /** IANA timezone for this broker's data (e.g., 'America/New_York') */
  timezone: string;
  /** Default commission per contract for this broker */
  defaultCommission?: number;
  /** Commission tier if applicable */
  commissionTier?: string;
}

/**
 * @interface DisplayPreferences
 * @description User interface display settings
 */
export interface DisplayPreferences {
  /** Theme setting: light mode, dark mode, or follow system */
  theme?: "light" | "dark" | "auto";
  /** Whether to show commission details in trade views */
  showCommissions?: boolean;
  /** Default calendar view when opening the calendar */
  defaultCalendarView?: "month" | "week" | "day";
  /** IANA timezone for displaying dates/times (e.g., 'America/New_York', 'local' for device timezone) */
  displayTimezone?: string;
  /** Default landing page after login */
  defaultView?: "dashboard" | "tradelog" | "balance" | "calendar" | "analytics" | "journal";
}

/**
 * @interface NotificationPreferences
 * @description User notification settings
 */
export interface NotificationPreferences {
  /** Enable email notifications */
  emailEnabled?: boolean;
  /** Enable push notifications on device */
  pushEnabled?: boolean;
  /** Notify when file upload completes */
  uploadComplete?: boolean;
  /** Receive weekly trading report */
  weeklyReport?: boolean;
  /** Receive monthly trading report */
  monthlyReport?: boolean;
}

/**
 * @interface PrivacySettings
 * @description User privacy configuration
 */
export interface PrivacySettings {
  /** Show user on public leaderboard */
  showOnLeaderboard?: boolean;
  /** Show trading statistics publicly */
  showStats?: boolean;
}

/**
 * @interface UserProfile
 * @description User profile information from the API
 */
export interface UserProfile {
  /** Unique user identifier (Cognito sub) */
  userId: string;
  /** User's email address */
  email: string;
  /** Optional display name for the user */
  displayName?: string;
  /** URL to user's avatar image */
  avatarUrl?: string;
  /** User's preferred timezone */
  timezone?: string;
  /** Total number of trade executions uploaded */
  totalExecutions?: number;
  /** Total number of matched trades */
  totalTrades?: number;
  /** Net P&L across all trades */
  totalPL?: number;
  /** Overall win rate percentage */
  winRate?: number;
  /** Profit factor (gross profit / gross loss) */
  profitFactor?: number;
  /** User's bio/description */
  bio?: string;
  /** Whether profile is publicly visible */
  isPublic?: boolean | string;
  /** Account creation timestamp */
  createdAt?: string;
  /** Last login timestamp */
  lastLoginAt?: string;
}

/**
 * @interface UserPreferences
 * @description User preferences and settings from the API
 */
export interface UserPreferences {
  /** Unique user identifier */
  userId: string;
  /** Date format preference (e.g., 'MM/DD/YYYY', 'DD/MM/YYYY') */
  dateFormat?: string;
  /** Currency for displaying monetary values */
  currency?: string;
  /** Trade matching method: First-In-First-Out or Per Position */
  tradeMatchingMethod?: "fifo" | "perPosition";
  /** Default timezone for uploads */
  defaultTimezone?: string;
  /** Calculation method alias for trade matching */
  calculationMethod?: "fifo" | "perPosition";
  /** Commission tier setting */
  commissionTier?: "fixed" | "1" | "2" | "3" | "4";
  /** Display preferences for UI */
  displayPreferences?: DisplayPreferences;
  /** Per-broker configuration settings */
  brokerSettings?: {
    /** Configured broker settings by mappingId */
    [key: string]: BrokerSetting;
  };
  /** Configured brokers with their settings */
  configuredBrokers?: {
    [mappingId: string]: {
      displayName: string;
      timezone: string;
      commissionTier?: string;
      createdAt: string;
      updatedAt: string;
    };
  };
  /** Notification preferences */
  notifications?: NotificationPreferences;
  /** Privacy settings for public visibility */
  privacySettings?: PrivacySettings;
  /** Filter preferences for broker/account filtering */
  filterPreferences?: {
    selectedBrokers: string[];
    selectedAccounts: string[];
  };
  /** User-defined journal tags */
  journalTags?: string[];
  /** Record creation timestamp */
  createdAt?: string;
  /** Last update timestamp */
  updatedAt?: string;
}

/**
 * @interface UpdateProfileRequest
 * @description Request body for updating user profile
 */
export interface UpdateProfileRequest {
  /** Updated display name */
  displayName?: string;
  /** Updated timezone */
  timezone?: string;
  /** Updated bio */
  bio?: string;
  /** Updated public visibility */
  isPublic?: boolean;
}

/**
 * @interface UpdatePreferencesRequest
 * @description Request body for updating user preferences
 */
export interface UpdatePreferencesRequest {
  /** Updated date format */
  dateFormat?: string;
  /** Updated currency */
  currency?: string;
  /** Updated trade matching method */
  tradeMatchingMethod?: "fifo" | "perPosition";
  /** Updated calculation method (alias) */
  calculationMethod?: "fifo" | "perPosition";
  /** Updated commission tier */
  commissionTier?: "fixed" | "1" | "2" | "3" | "4";
  /** Updated display preferences */
  displayPreferences?: Partial<DisplayPreferences>;
  /** Updated broker settings */
  brokerSettings?: Record<string, BrokerSetting | string>;
  /** Updated configured brokers */
  configuredBrokers?: UserPreferences["configuredBrokers"];
  /** Updated notification preferences */
  notifications?: Partial<NotificationPreferences>;
  /** Updated privacy settings */
  privacySettings?: Partial<PrivacySettings>;
}

/**
 * @interface TimezoneOption
 * @description Timezone selection option for pickers
 */
export interface TimezoneOption {
  /** IANA timezone value (e.g., 'America/New_York') */
  value: string;
  /** Human-readable label */
  label: string;
}

/**
 * @interface DateFormatOption
 * @description Date format selection option for pickers
 */
export interface DateFormatOption {
  /** Date format string (e.g., 'MM/DD/YYYY') */
  value: string;
  /** Example formatted date */
  label: string;
  /** Additional example text */
  example?: string;
}

/**
 * @interface CurrencyOption
 * @description Currency selection option for pickers
 */
export interface CurrencyOption {
  /** ISO currency code (e.g., 'USD') */
  value: string;
  /** Human-readable label with symbol */
  label: string;
  /** Currency symbol */
  symbol: string;
}

/**
 * @interface BrokerMapping
 * @description Available broker file format mapping for uploads
 */
export interface BrokerMapping {
  /** Unique mapping identifier (e.g., 'amp-cqg', 'ninjatrader') */
  mappingId: string;
  /** Human-readable display name */
  displayName: string;
  /** Description of the broker/format */
  description?: string;
  /** Supported file extensions */
  fileTypes: string[];
  /** Supported instrument types */
  instrumentTypes: string[];
  /** Default instrument type for uploads */
  defaultInstrumentType: string;
  /** Available commission tiers for this broker */
  commissionTiers?: { value: string; label: string }[];
}

/**
 * @interface BrokerMappingsResponse
 * @description Response from getBrokerMappings API
 */
export interface BrokerMappingsResponse {
  /** List of available broker mappings */
  mappings: BrokerMapping[];
}

/**
 * @interface UserAccount
 * @description User's broker/account combination from trade data
 */
export interface UserAccount {
  /** Broker display name */
  broker: string;
  /** Account identifier */
  account: string;
  /** Number of trades for this account */
  tradeCount: number;
  /** Mapping ID (e.g., 'generic' for custom, 'ninjatrader' for integrated) */
  mappingId?: string;
}
