import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import Constants from 'expo-constants';

/**
 * Notification Service
 * Handles push notifications setup and management
 */

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

interface NotificationData {
  type: string;
  id?: string;
  [key: string]: any;
}

class NotificationService {
  private expoPushToken: string | null = null;

  /**
   * Request notification permissions
   */
  async requestPermissions(): Promise<boolean> {
    try {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') {
        console.warn('Failed to get push notification permissions');
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error requesting notification permissions:', error);
      return false;
    }
  }

  /**
   * Register for push notifications and get Expo push token
   */
  async registerForPushNotifications(): Promise<string | null> {
    try {
      // Request permissions
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) {
        return null;
      }

      // Get Expo push token
      const token = await Notifications.getExpoPushTokenAsync({
        projectId: Constants.expoConfig?.extra?.eas?.projectId,
      });

      this.expoPushToken = token.data;

      // Configure notification channel for Android
      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('default', {
          name: 'default',
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#10B981',
        });
      }

      return this.expoPushToken;
    } catch (error) {
      console.error('Error registering for push notifications:', error);
      return null;
    }
  }

  /**
   * Get current Expo push token
   */
  getExpoPushToken(): string | null {
    return this.expoPushToken;
  }

  /**
   * Schedule a local notification
   */
  async scheduleNotification(
    title: string,
    body: string,
    data?: NotificationData,
    trigger?: Notifications.NotificationTriggerInput
  ): Promise<string> {
    try {
      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          data,
          sound: true,
        },
        trigger: trigger || null, // null = show immediately
      });

      return id;
    } catch (error) {
      console.error('Error scheduling notification:', error);
      throw error;
    }
  }

  /**
   * Cancel a scheduled notification
   */
  async cancelNotification(notificationId: string): Promise<void> {
    try {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
    } catch (error) {
      console.error('Error canceling notification:', error);
    }
  }

  /**
   * Cancel all scheduled notifications
   */
  async cancelAllNotifications(): Promise<void> {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
    } catch (error) {
      console.error('Error canceling all notifications:', error);
    }
  }

  /**
   * Get notification badge count
   */
  async getBadgeCount(): Promise<number> {
    try {
      return await Notifications.getBadgeCountAsync();
    } catch (error) {
      console.error('Error getting badge count:', error);
      return 0;
    }
  }

  /**
   * Set notification badge count
   */
  async setBadgeCount(count: number): Promise<void> {
    try {
      await Notifications.setBadgeCountAsync(count);
    } catch (error) {
      console.error('Error setting badge count:', error);
    }
  }

  /**
   * Clear badge
   */
  async clearBadge(): Promise<void> {
    await this.setBadgeCount(0);
  }

  /**
   * Add notification received listener
   */
  addNotificationReceivedListener(
    callback: (notification: Notifications.Notification) => void
  ): Notifications.Subscription {
    return Notifications.addNotificationReceivedListener(callback);
  }

  /**
   * Add notification response listener (when user taps notification)
   */
  addNotificationResponseReceivedListener(
    callback: (response: Notifications.NotificationResponse) => void
  ): Notifications.Subscription {
    return Notifications.addNotificationResponseReceivedListener(callback);
  }

  /**
   * Remove notification listener
   */
  removeNotificationListener(subscription: Notifications.Subscription): void {
    subscription.remove();
  }

  /**
   * Get last notification response (useful for handling notification when app was closed)
   */
  async getLastNotificationResponse(): Promise<Notifications.NotificationResponse | null> {
    try {
      return await Notifications.getLastNotificationResponseAsync();
    } catch (error) {
      console.error('Error getting last notification response:', error);
      return null;
    }
  }

  /**
   * Show local notification for investment maturity reminder
   */
  async scheduleMaturityReminder(
    productName: string,
    amount: number,
    daysRemaining: number,
    investmentId: string
  ): Promise<string> {
    return this.scheduleNotification(
      'Investment Maturity Reminder',
      `Your ${productName} investment of ₦${amount.toLocaleString()} matures in ${daysRemaining} days`,
      {
        type: 'maturity_reminder',
        id: investmentId,
      },
      {
        seconds: daysRemaining * 24 * 60 * 60, // Convert days to seconds
      }
    );
  }

  /**
   * Show notification for ROI payment
   */
  async notifyROIPayment(productName: string, amount: number, investmentId: string): Promise<void> {
    await this.scheduleNotification(
      'ROI Payment Received',
      `You've received ₦${amount.toLocaleString()} from your ${productName} investment`,
      {
        type: 'roi_payment',
        id: investmentId,
      }
    );
  }

  /**
   * Show notification for wallet funding
   */
  async notifyWalletFunded(amount: number, transactionId: string): Promise<void> {
    await this.scheduleNotification(
      'Wallet Funded Successfully',
      `Your wallet has been credited with ₦${amount.toLocaleString()}`,
      {
        type: 'wallet_funding',
        id: transactionId,
      }
    );
  }

  /**
   * Show notification for withdrawal
   */
  async notifyWithdrawal(amount: number, transactionId: string): Promise<void> {
    await this.scheduleNotification(
      'Withdrawal Initiated',
      `Your withdrawal of ₦${amount.toLocaleString()} is being processed`,
      {
        type: 'wallet_withdrawal',
        id: transactionId,
      }
    );
  }

  /**
   * Show notification for KYC update
   */
  async notifyKYCUpdate(status: string, message: string): Promise<void> {
    await this.scheduleNotification('KYC Verification Update', message, {
      type: 'kyc_update',
      status,
    });
  }
}

export default new NotificationService();
