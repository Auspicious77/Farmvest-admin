import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Storage Service
 * Handles secure storage (tokens) and regular storage (preferences, cache)
 */

// Secure Store Keys
const STORAGE_KEYS = {
  ACCESS_TOKEN: 'access_token',
  REFRESH_TOKEN: 'refresh_token',
  BIOMETRIC_ENABLED: 'biometric_enabled',
  USER_PIN: 'user_pin',
} as const;

// AsyncStorage Keys
const ASYNC_KEYS = {
  USER_PREFERENCES: 'user_preferences',
  ONBOARDING_COMPLETED: 'onboarding_completed',
  CACHED_USER: 'cached_user',
  NOTIFICATION_SETTINGS: 'notification_settings',
} as const;

class StorageService {
  // ===== Secure Storage (for sensitive data) =====

  /**
   * Save access token securely
   */
  async saveAccessToken(token: string): Promise<void> {
    try {
      await SecureStore.setItemAsync(STORAGE_KEYS.ACCESS_TOKEN, token);
    } catch (error) {
      console.error('Error saving access token:', error);
      throw error;
    }
  }

  /**
   * Get access token
   */
  async getAccessToken(): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(STORAGE_KEYS.ACCESS_TOKEN);
    } catch (error) {
      console.error('Error getting access token:', error);
      return null;
    }
  }

  /**
   * Save refresh token securely
   */
  async saveRefreshToken(token: string): Promise<void> {
    try {
      await SecureStore.setItemAsync(STORAGE_KEYS.REFRESH_TOKEN, token);
    } catch (error) {
      console.error('Error saving refresh token:', error);
      throw error;
    }
  }

  /**
   * Get refresh token
   */
  async getRefreshToken(): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(STORAGE_KEYS.REFRESH_TOKEN);
    } catch (error) {
      console.error('Error getting refresh token:', error);
      return null;
    }
  }

  /**
   * Save both tokens
   */
  async saveTokens(accessToken: string, refreshToken: string): Promise<void> {
    try {
      await Promise.all([
        this.saveAccessToken(accessToken),
        this.saveRefreshToken(refreshToken),
      ]);
    } catch (error) {
      console.error('Error saving tokens:', error);
      throw error;
    }
  }

  /**
   * Clear all tokens
   */
  async clearTokens(): Promise<void> {
    try {
      await Promise.all([
        SecureStore.deleteItemAsync(STORAGE_KEYS.ACCESS_TOKEN),
        SecureStore.deleteItemAsync(STORAGE_KEYS.REFRESH_TOKEN),
      ]);
    } catch (error) {
      console.error('Error clearing tokens:', error);
    }
  }

  /**
   * Save biometric preference
   */
  async setBiometricEnabled(enabled: boolean): Promise<void> {
    try {
      await SecureStore.setItemAsync(
        STORAGE_KEYS.BIOMETRIC_ENABLED,
        enabled.toString()
      );
    } catch (error) {
      console.error('Error saving biometric preference:', error);
    }
  }

  /**
   * Get biometric preference
   */
  async isBiometricEnabled(): Promise<boolean> {
    try {
      const value = await SecureStore.getItemAsync(STORAGE_KEYS.BIOMETRIC_ENABLED);
      return value === 'true';
    } catch (error) {
      console.error('Error getting biometric preference:', error);
      return false;
    }
  }

  /**
   * Save user PIN (hashed)
   */
  async saveUserPin(pin: string): Promise<void> {
    try {
      await SecureStore.setItemAsync(STORAGE_KEYS.USER_PIN, pin);
    } catch (error) {
      console.error('Error saving user PIN:', error);
      throw error;
    }
  }

  /**
   * Get user PIN
   */
  async getUserPin(): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(STORAGE_KEYS.USER_PIN);
    } catch (error) {
      console.error('Error getting user PIN:', error);
      return null;
    }
  }

  /**
   * Clear user PIN
   */
  async clearUserPin(): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(STORAGE_KEYS.USER_PIN);
    } catch (error) {
      console.error('Error clearing user PIN:', error);
    }
  }

  // ===== Regular Storage (for non-sensitive data) =====

  /**
   * Save user preferences
   */
  async saveUserPreferences(preferences: Record<string, any>): Promise<void> {
    try {
      await AsyncStorage.setItem(
        ASYNC_KEYS.USER_PREFERENCES,
        JSON.stringify(preferences)
      );
    } catch (error) {
      console.error('Error saving user preferences:', error);
    }
  }

  /**
   * Get user preferences
   */
  async getUserPreferences(): Promise<Record<string, any> | null> {
    try {
      const value = await AsyncStorage.getItem(ASYNC_KEYS.USER_PREFERENCES);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      console.error('Error getting user preferences:', error);
      return null;
    }
  }

  /**
   * Set onboarding completed
   */
  async setOnboardingCompleted(completed: boolean): Promise<void> {
    try {
      await AsyncStorage.setItem(
        ASYNC_KEYS.ONBOARDING_COMPLETED,
        completed.toString()
      );
    } catch (error) {
      console.error('Error setting onboarding status:', error);
    }
  }

  /**
   * Check if onboarding completed
   */
  async isOnboardingCompleted(): Promise<boolean> {
    try {
      const value = await AsyncStorage.getItem(ASYNC_KEYS.ONBOARDING_COMPLETED);
      return value === 'true';
    } catch (error) {
      console.error('Error getting onboarding status:', error);
      return false;
    }
  }

  /**
   * Cache user data
   */
  async cacheUser(user: Record<string, any>): Promise<void> {
    try {
      await AsyncStorage.setItem(ASYNC_KEYS.CACHED_USER, JSON.stringify(user));
    } catch (error) {
      console.error('Error caching user:', error);
    }
  }

  /**
   * Get cached user
   */
  async getCachedUser(): Promise<Record<string, any> | null> {
    try {
      const value = await AsyncStorage.getItem(ASYNC_KEYS.CACHED_USER);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      console.error('Error getting cached user:', error);
      return null;
    }
  }

  /**
   * Clear cached user
   */
  async clearCachedUser(): Promise<void> {
    try {
      await AsyncStorage.removeItem(ASYNC_KEYS.CACHED_USER);
    } catch (error) {
      console.error('Error clearing cached user:', error);
    }
  }

  /**
   * Save notification settings
   */
  async saveNotificationSettings(settings: Record<string, any>): Promise<void> {
    try {
      await AsyncStorage.setItem(
        ASYNC_KEYS.NOTIFICATION_SETTINGS,
        JSON.stringify(settings)
      );
    } catch (error) {
      console.error('Error saving notification settings:', error);
    }
  }

  /**
   * Get notification settings
   */
  async getNotificationSettings(): Promise<Record<string, any> | null> {
    try {
      const value = await AsyncStorage.getItem(ASYNC_KEYS.NOTIFICATION_SETTINGS);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      console.error('Error getting notification settings:', error);
      return null;
    }
  }

  /**
   * Clear all storage
   */
  async clearAll(): Promise<void> {
    try {
      await Promise.all([
        this.clearTokens(),
        this.clearUserPin(),
        this.clearCachedUser(),
        AsyncStorage.clear(),
      ]);
    } catch (error) {
      console.error('Error clearing all storage:', error);
    }
  }
}

export default new StorageService();
