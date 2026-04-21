import * as LocalAuthentication from 'expo-local-authentication';
import { Platform } from 'react-native';
import storageService from './storage.service';

/**
 * Biometric Authentication Service
 * Handles Face ID, Touch ID, and Fingerprint authentication
 */

export enum BiometricType {
  NONE = 0,
  TOUCH_ID = 1,
  FACE_ID = 2,
  FINGERPRINT = 3,
  FACE_AUTHENTICATION = 4,
  IRIS_AUTHENTICATION = 5,
}

interface BiometricAuthResult {
  success: boolean;
  error?: string;
  biometricType?: BiometricType;
}

class BiometricService {
  /**
   * Check if device has biometric hardware
   */
  async hasHardware(): Promise<boolean> {
    try {
      return await LocalAuthentication.hasHardwareAsync();
    } catch (error) {
      console.error('Error checking biometric hardware:', error);
      return false;
    }
  }

  /**
   * Check if biometrics are enrolled
   */
  async isEnrolled(): Promise<boolean> {
    try {
      return await LocalAuthentication.isEnrolledAsync();
    } catch (error) {
      console.error('Error checking biometric enrollment:', error);
      return false;
    }
  }

  /**
   * Get available biometric types
   */
  async getSupportedTypes(): Promise<BiometricType[]> {
    try {
      const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
      return types.map(type => type as unknown as BiometricType);
    } catch (error) {
      console.error('Error getting biometric types:', error);
      return [];
    }
  }

  /**
   * Get human-readable biometric type name
   */
  getBiometricTypeName(type: BiometricType): string {
    switch (type) {
      case BiometricType.TOUCH_ID:
        return 'Touch ID';
      case BiometricType.FACE_ID:
        return 'Face ID';
      case BiometricType.FINGERPRINT:
        return 'Fingerprint';
      case BiometricType.FACE_AUTHENTICATION:
        return 'Face Authentication';
      case BiometricType.IRIS_AUTHENTICATION:
        return 'Iris Authentication';
      default:
        return 'Biometric';
    }
  }

  /**
   * Get primary biometric type available on device
   */
  async getPrimaryBiometricType(): Promise<BiometricType | null> {
    const types = await this.getSupportedTypes();
    if (types.length === 0) return null;

    // Prioritize Face ID on iOS, Fingerprint on Android
    if (Platform.OS === 'ios') {
      if (types.includes(BiometricType.FACE_ID)) return BiometricType.FACE_ID;
      if (types.includes(BiometricType.TOUCH_ID)) return BiometricType.TOUCH_ID;
    } else {
      if (types.includes(BiometricType.FINGERPRINT)) return BiometricType.FINGERPRINT;
      if (types.includes(BiometricType.FACE_AUTHENTICATION)) return BiometricType.FACE_AUTHENTICATION;
    }

    return types[0] || null;
  }

  /**
   * Check if biometric authentication is available
   */
  async isAvailable(): Promise<boolean> {
    const hasHardware = await this.hasHardware();
    const isEnrolled = await this.isEnrolled();
    return hasHardware && isEnrolled;
  }

  /**
   * Authenticate user with biometrics
   */
  async authenticate(
    promptMessage: string = 'Authenticate to continue',
    cancelLabel: string = 'Cancel',
    fallbackLabel: string = 'Use Password'
  ): Promise<BiometricAuthResult> {
    try {
      // Check if biometric is available
      const available = await this.isAvailable();
      if (!available) {
        return {
          success: false,
          error: 'Biometric authentication not available',
        };
      }

      // Get biometric type
      const biometricType = await this.getPrimaryBiometricType();

      // Authenticate
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage,
        cancelLabel,
        fallbackLabel,
        disableDeviceFallback: false, // Allow device passcode fallback
      });

      if (result.success) {
        return {
          success: true,
          biometricType: biometricType || undefined,
        };
      } else {
        return {
          success: false,
          error: result.error || 'Authentication failed',
        };
      }
    } catch (error: any) {
      console.error('Biometric authentication error:', error);
      return {
        success: false,
        error: error.message || 'Authentication error',
      };
    }
  }

  /**
   * Authenticate for login
   */
  async authenticateForLogin(): Promise<BiometricAuthResult> {
    const biometricType = await this.getPrimaryBiometricType();
    const typeName = biometricType ? this.getBiometricTypeName(biometricType) : 'Biometric';
    
    return this.authenticate(
      `Use ${typeName} to login`,
      'Cancel',
      'Use Password'
    );
  }

  /**
   * Authenticate for transaction
   */
  async authenticateForTransaction(): Promise<BiometricAuthResult> {
    const biometricType = await this.getPrimaryBiometricType();
    const typeName = biometricType ? this.getBiometricTypeName(biometricType) : 'Biometric';
    
    return this.authenticate(
      `Use ${typeName} to confirm transaction`,
      'Cancel',
      'Use PIN'
    );
  }

  /**
   * Authenticate for sensitive action (e.g., changing password)
   */
  async authenticateForSensitiveAction(action: string): Promise<BiometricAuthResult> {
    const biometricType = await this.getPrimaryBiometricType();
    const typeName = biometricType ? this.getBiometricTypeName(biometricType) : 'Biometric';
    
    return this.authenticate(
      `Use ${typeName} to ${action}`,
      'Cancel',
      'Use Password'
    );
  }

  /**
   * Enable biometric authentication for the app
   */
  async enableBiometric(): Promise<{ success: boolean; error?: string }> {
    try {
      // Check if available
      const available = await this.isAvailable();
      if (!available) {
        return {
          success: false,
          error: 'Biometric authentication not available on this device',
        };
      }

      // Authenticate to confirm
      const result = await this.authenticate(
        'Authenticate to enable biometric login',
        'Cancel',
        'Cancel'
      );

      if (!result.success) {
        return {
          success: false,
          error: result.error || 'Authentication failed',
        };
      }

      // Save preference
      await storageService.setBiometricEnabled(true);

      return { success: true };
    } catch (error: any) {
      console.error('Error enabling biometric:', error);
      return {
        success: false,
        error: error.message || 'Failed to enable biometric',
      };
    }
  }

  /**
   * Disable biometric authentication for the app
   */
  async disableBiometric(): Promise<void> {
    await storageService.setBiometricEnabled(false);
  }

  /**
   * Check if user has enabled biometric for the app
   */
  async isBiometricEnabledForApp(): Promise<boolean> {
    return await storageService.isBiometricEnabled();
  }

  /**
   * Get biometric capability info for UI display
   */
  async getBiometricInfo(): Promise<{
    available: boolean;
    enrolled: boolean;
    type: BiometricType | null;
    typeName: string;
    enabledForApp: boolean;
  }> {
    const hasHardware = await this.hasHardware();
    const isEnrolled = await this.isEnrolled();
    const type = await this.getPrimaryBiometricType();
    const enabledForApp = await this.isBiometricEnabledForApp();

    return {
      available: hasHardware && isEnrolled,
      enrolled: isEnrolled,
      type,
      typeName: type ? this.getBiometricTypeName(type) : 'Biometric',
      enabledForApp,
    };
  }
}

export default new BiometricService();
