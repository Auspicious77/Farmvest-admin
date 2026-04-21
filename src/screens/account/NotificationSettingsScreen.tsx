import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, Switch, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { AccountStackParamList } from '@/navigation/types';
import { RootState } from '@/store';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { Screen, Heading, Text, Card, Divider } from '@/components';
type NotificationSettingsNavigationProp = StackNavigationProp<AccountStackParamList, 'NotificationSettings'>;

const NotificationSettingsScreen: React.FC = () => {
  const navigation = useNavigation<NotificationSettingsNavigationProp>();
  const user = useSelector((state: RootState) => state.auth.user);

  const [settings, setSettings] = useState({
    pushNotifications: true,
    emailNotifications: true,
    smsNotifications: false,
    investmentUpdates: true,
    paymentAlerts: true,
    marketingMessages: false,
    weeklyReports: true,
  });

  const handleToggle = async (key: keyof typeof settings) => {
    const newValue = !settings[key];
    setSettings({ ...settings, [key]: newValue });
    // In production, call API to update settings
  };

  const renderSettingItem = (
    icon: keyof typeof Ionicons.glyphMap,
    title: string,
    description: string,
    key: keyof typeof settings
  ) => (
    <View>
      <TouchableOpacity
        style={styles.settingItem}
        onPress={() => handleToggle(key)}
      >
        <View style={styles.settingIcon}>
          <Ionicons name={icon} size={20} color={colors.primary} />
        </View>
        <View style={styles.settingContent}>
          <Text variant="body" weight="600" color={colors.gray[900]}>
            {title}
          </Text>
          <Text variant="caption" color={colors.gray[600]}>
            {description}
          </Text>
        </View>
        <Switch
          value={settings[key]}
          onValueChange={() => handleToggle(key)}
          trackColor={{ false: colors.gray[300], true: colors.primary }}
          thumbColor={colors.white}
        />
      </TouchableOpacity>
      <Divider spacing="xs" />
    </View>
  );

  return (
    <Screen safeArea scrollable>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color={colors.gray[900]} />
          </TouchableOpacity>
          <Heading level={3}>Notification Settings</Heading>
          <View style={{ width: 24 }} />
        </View>

        {/* General Notifications */}
        <Card variant="default">
          <View style={styles.sectionHeader}>
            <Text variant="label" color={colors.gray[700]}>
              General
            </Text>
          </View>
          {renderSettingItem(
            'notifications',
            'Push Notifications',
            'Receive push notifications on your device',
            'pushNotifications'
          )}
          {renderSettingItem(
            'mail',
            'Email Notifications',
            'Receive notifications via email',
            'emailNotifications'
          )}
          {renderSettingItem(
            'chatbox',
            'SMS Notifications',
            'Receive notifications via SMS',
            'smsNotifications'
          )}
        </Card>

        {/* Activity Notifications */}
        <Card variant="default">
          <View style={styles.sectionHeader}>
            <Text variant="label" color={colors.gray[700]}>
              Activity
            </Text>
          </View>
          {renderSettingItem(
            'trending-up',
            'Investment Updates',
            'Get notified about your investments',
            'investmentUpdates'
          )}
          {renderSettingItem(
            'wallet',
            'Payment Alerts',
            'Receive alerts for transactions',
            'paymentAlerts'
          )}
          {renderSettingItem(
            'stats-chart',
            'Weekly Reports',
            'Receive weekly portfolio reports',
            'weeklyReports'
          )}
        </Card>

        {/* Marketing */}
        <Card variant="default">
          <View style={styles.sectionHeader}>
            <Text variant="label" color={colors.gray[700]}>
              Marketing
            </Text>
          </View>
          {renderSettingItem(
            'megaphone',
            'Promotional Messages',
            'Receive offers and promotions',
            'marketingMessages'
          )}
        </Card>

        {/* Info Card */}
        <Card variant="outlined" padding="sm">
          <View style={styles.infoRow}>
            <Ionicons name="information-circle-outline" size={16} color={colors.info} />
            <Text variant="caption" color={colors.gray[600]} style={styles.infoText}>
              You can manage your notification preferences at any time. Some critical notifications cannot be disabled.
            </Text>
          </View>
        </Card>
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: spacing.lg,
    gap: spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionHeader: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  settingIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: `${colors.primary}15`,
    justifyContent: 'center',
    alignItems: 'center',
  },
  settingContent: {
    flex: 1,
    gap: spacing.xs,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.xs,
  },
  infoText: {
    flex: 1,
  },
});

export default NotificationSettingsScreen;
