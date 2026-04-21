import React from 'react';
import { View, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { AccountStackParamList } from '@/navigation/types';
import { RootState } from '@/store';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { Screen, Heading, Text, Card, Divider, Badge } from '@/components';
import BiometricService from '@/services/biometric.service';

type SecuritySettingsNavigationProp = StackNavigationProp<AccountStackParamList, 'SecuritySettings'>;

const SecuritySettingsScreen: React.FC = () => {
  const navigation = useNavigation<SecuritySettingsNavigationProp>();
  const user = useSelector((state: RootState) => state.auth.user);
  const [biometricEnabled, setBiometricEnabled] = React.useState(false);
  const [biometricType, setBiometricType] = React.useState<string>('');

  React.useEffect(() => {
    checkBiometricStatus();
  }, []);

  const checkBiometricStatus = async () => {
    const isEnrolled = await BiometricService.isEnrolled();
    const primaryType = await BiometricService.getPrimaryBiometricType();
    const typeName = primaryType ? BiometricService.getBiometricTypeName(primaryType) : '';
    setBiometricEnabled(isEnrolled);
    setBiometricType(typeName);
  };

  const handleBiometricToggle = async () => {
    if (biometricEnabled) {
      Alert.alert(
        'Disable Biometric',
        'Are you sure you want to disable biometric authentication?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Disable',
            style: 'destructive',
            onPress: async () => {
              // In production, you'd call an API to disable
              setBiometricEnabled(false);
            },
          },
        ]
      );
    } else {
      const authenticated = await BiometricService.authenticate('Enable biometric authentication');
      if (authenticated) {
        setBiometricEnabled(true);
        Alert.alert('Success', 'Biometric authentication enabled');
      }
    }
  };

  const renderMenuItem = (
    icon: keyof typeof Ionicons.glyphMap,
    title: string,
    description: string,
    onPress: () => void,
    badge?: string
  ) => (
    <View>
      <TouchableOpacity style={styles.menuItem} onPress={onPress}>
        <View style={styles.menuIcon}>
          <Ionicons name={icon} size={20} color={colors.primary} />
        </View>
        <View style={styles.menuContent}>
          <View style={styles.menuTitleRow}>
            <Text variant="body" weight="600" color={colors.gray[900]}>
              {title}
            </Text>
            {badge && <Badge text={badge} variant="info" size="small" />}
          </View>
          <Text variant="caption" color={colors.gray[600]}>
            {description}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.gray[400]} />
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
          <Heading level={3}>Security Settings</Heading>
          <View style={{ width: 24 }} />
        </View>

        {/* Security Score */}
        <Card variant="default" padding="lg">
          <View style={styles.scoreHeader}>
            <View style={styles.scoreIcon}>
              <Ionicons name="shield-checkmark" size={32} color={colors.success} />
            </View>
            <View style={styles.scoreContent}>
              <Text variant="caption" color={colors.gray[600]}>
                Security Score
              </Text>
              <Heading level={2} color={colors.success}>
                85/100
              </Heading>
            </View>
          </View>
          <Text variant="caption" color={colors.gray[600]} align="center" style={styles.scoreText}>
            Your account is well protected. Enable all security features for maximum protection.
          </Text>
        </Card>

        {/* Authentication */}
        <Card variant="default">
          <View style={styles.sectionHeader}>
            <Text variant="label" color={colors.gray[700]}>
              Authentication
            </Text>
          </View>
          {renderMenuItem(
            'key',
            'Change Password',
            'Update your account password',
            () => navigation.navigate('ChangePassword')
          )}
          {renderMenuItem(
            'keypad',
            'Change PIN',
            'Update your transaction PIN',
            () => navigation.navigate('ChangePin')
          )}
          {renderMenuItem(
            biometricEnabled ? 'finger-print' : 'finger-print-outline',
            biometricType || 'Biometric Authentication',
            biometricEnabled ? 'Biometric authentication is enabled' : 'Enable biometric authentication',
            handleBiometricToggle,
            biometricEnabled ? 'Active' : undefined
          )}
        </Card>

        {/* Account Security */}
        <Card variant="default">
          <View style={styles.sectionHeader}>
            <Text variant="label" color={colors.gray[700]}>
              Account Security
            </Text>
          </View>
          {renderMenuItem(
            user?.twoFactorEnabled ? 'shield-checkmark' : 'shield-outline',
            'Two-Factor Authentication',
            user?.twoFactorEnabled ? '2FA is enabled' : 'Add an extra layer of security',
            () => {
              Alert.alert('Coming Soon', 'This feature will be available soon');
            },
            user?.twoFactorEnabled ? 'Enabled' : undefined
          )}
          {renderMenuItem(
            'list',
            'Login Activity',
            'View recent account activity',
            () => {
              Alert.alert('Coming Soon', 'This feature will be available soon');
            }
          )}
          {renderMenuItem(
            'phone-portrait',
            'Trusted Devices',
            'Manage devices with access to your account',
            () => {
              Alert.alert('Coming Soon', 'This feature will be available soon');
            }
          )}
        </Card>

        {/* Data & Privacy */}
        <Card variant="default">
          <View style={styles.sectionHeader}>
            <Text variant="label" color={colors.gray[700]}>
              Data & Privacy
            </Text>
          </View>
          {renderMenuItem(
            'download',
            'Download Data',
            'Download a copy of your data',
            () => {
              Alert.alert('Coming Soon', 'This feature will be available soon');
            }
          )}
          {renderMenuItem(
            'trash',
            'Delete Account',
            'Permanently delete your account',
            () => {
              Alert.alert(
                'Delete Account',
                'This action cannot be undone. Are you sure you want to delete your account?',
                [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Delete', style: 'destructive' },
                ]
              );
            }
          )}
        </Card>

        {/* Info Card */}
        <Card variant="outlined" padding="sm">
          <View style={styles.infoRow}>
            <Ionicons name="information-circle-outline" size={16} color={colors.info} />
            <Text variant="caption" color={colors.gray[600]} style={styles.infoText}>
              Keep your account secure by enabling all security features and using a strong password.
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
  scoreHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
    marginBottom: spacing.md,
  },
  scoreIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: `${colors.success}15`,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scoreContent: {
    gap: spacing.xs,
  },
  scoreText: {
    marginTop: spacing.sm,
  },
  sectionHeader: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  menuIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: `${colors.primary}15`,
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuContent: {
    flex: 1,
    gap: spacing.xs,
  },
  menuTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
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

export default SecuritySettingsScreen;
