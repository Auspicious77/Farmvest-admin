import React from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { AccountStackParamList } from '@/navigation/types';
import { RootState } from '@/store';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { Screen, Heading, Text, Card, Avatar, Badge, Divider } from '@/components';
import { useLogoutMutation } from '@/store/api/authApi';
import { clearAuth } from '@/store/slices/authSlice';
import storageService from '@/services/storage.service';

type AccountNavigationProp = StackNavigationProp<AccountStackParamList, 'Account'>;

interface MenuItemProps {
  icon: string;
  title: string;
  subtitle?: string;
  onPress: () => void;
  showBadge?: boolean;
  badgeText?: string;
  badgeVariant?: 'success' | 'warning' | 'error';
}

const MenuItem: React.FC<MenuItemProps> = ({
  icon,
  title,
  subtitle,
  onPress,
  showBadge,
  badgeText,
  badgeVariant = 'warning',
}) => (
  <TouchableOpacity style={styles.menuItem} onPress={onPress}>
    <View style={styles.menuLeft}>
      <View style={styles.menuIcon}>
        <Ionicons name={icon as any} size={22} color={colors.gray[700]} />
      </View>
      <View style={styles.menuContent}>
        <Text variant="body" weight="600">
          {title}
        </Text>
        {subtitle && (
          <Text variant="caption" color={colors.gray[600]}>
            {subtitle}
          </Text>
        )}
      </View>
    </View>
    <View style={styles.menuRight}>
      {showBadge && badgeText && (
        <Badge text={badgeText} variant={badgeVariant} size="small" />
      )}
      <Ionicons name="chevron-forward" size={20} color={colors.gray[400]} />
    </View>
  </TouchableOpacity>
);

const AccountScreen: React.FC = () => {
  const navigation = useNavigation<AccountNavigationProp>();
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.auth.user);
  const [logout, { isLoading }] = useLogoutMutation();

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await logout().unwrap();
              await storageService.clearAll();
              // Clear auth state to trigger navigation to login
              dispatch(clearAuth());
            } catch (error) {
              console.error('Logout error:', error);
            }
          },
        },
      ]
    );
  };

  const getKYCStatusBadge = () => {
    switch (user?.kycStatus) {
      case 'verified':
        return { text: 'Verified', variant: 'success' as const };
      case 'pending':
        return { text: 'Pending', variant: 'warning' as const };
      case 'rejected':
        return { text: 'Rejected', variant: 'error' as const };
      default:
        return { text: 'Unverified', variant: 'warning' as const };
    }
  };

  const kycBadge = getKYCStatusBadge();

  return (
    <Screen safeArea>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Profile Section */}
        <View style={styles.profileSection}>
          <Card variant="default" padding="lg">
            <View style={styles.profileContent}>
              <Avatar
                name={user?.fullName || ''}
                uri={user?.profilePicture}
                size={80}
                showBadge={user?.isEmailVerified}
              />
              <View style={styles.profileInfo}>
                <Heading level={4}>{user?.fullName}</Heading>
                <Text variant="body" color={colors.gray[600]}>
                  {user?.email}
                </Text>
                <Text variant="caption" color={colors.gray[600]}>
                  {user?.phone}
                </Text>
                <View style={styles.badgeRow}>
                  <Badge text={user?.walletTier || 'basic'} variant="info" size="small" />
                  <Badge text={kycBadge.text} variant={kycBadge.variant} size="small" />
                </View>
              </View>
              <TouchableOpacity
                style={styles.editButton}
                onPress={() => navigation.navigate('EditProfile')}
              >
                <Ionicons name="create-outline" size={20} color={colors.primary} />
              </TouchableOpacity>
            </View>
          </Card>
        </View>

        {/* Account Menu */}
        <View style={styles.section}>
          <Text variant="label" color={colors.gray[600]} style={styles.sectionTitle}>
            ACCOUNT
          </Text>
          <Card variant="outlined">
            <MenuItem
              icon="wallet-outline"
              title="Wallet"
              subtitle="Manage your wallet and transactions"
              onPress={() => navigation.navigate('Wallet')}
            />
            <Divider spacing="xs" />
            <MenuItem
              icon="shield-checkmark-outline"
              title="KYC Verification"
              subtitle={user?.kycStatus === 'verified' ? 'Verified' : 'Complete your verification'}
              onPress={() =>
                user?.kycStatus === 'verified'
                  ? navigation.navigate('KYCStatus')
                  : navigation.navigate('VerifyKYC')
              }
              showBadge={user?.kycStatus !== 'verified'}
              badgeText="Action Required"
              badgeVariant="warning"
            />
            <Divider spacing="xs" />
            <MenuItem
              icon="notifications-outline"
              title="Notifications"
              subtitle="Manage notification preferences"
              onPress={() => navigation.navigate('NotificationSettings')}
            />
            <Divider spacing="xs" />
            <MenuItem
              icon="lock-closed-outline"
              title="Security"
              subtitle="Password, PIN, and biometrics"
              onPress={() => navigation.navigate('SecuritySettings')}
            />
            <Divider spacing="xs" />
            <MenuItem
              icon="card-outline"
              title="Bank Accounts"
              subtitle="Manage withdrawal bank accounts"
              onPress={() => navigation.navigate('ManageBanks')}
            />
            <Divider spacing="xs" />
            <MenuItem
              icon="keypad-outline"
              title={user?.transactionPinSet ? "Change Transaction PIN" : "Set Transaction PIN"}
              subtitle={user?.transactionPinSet ? "Update your transaction PIN" : "Create a PIN to secure transactions"}
              onPress={() => user?.transactionPinSet ? navigation.navigate('ChangePin') : navigation.navigate('SetPin')}
              showBadge={!user?.transactionPinSet}
              badgeText="Required"
              badgeVariant="error"
            />
          </Card>
        </View>

        {/* Support Menu */}
        <View style={styles.section}>
          <Text variant="label" color={colors.gray[600]} style={styles.sectionTitle}>
            SUPPORT
          </Text>
          <Card variant="outlined">
            <MenuItem
              icon="chatbubble-ellipses-outline"
              title="Help & Support"
              subtitle="Get help with your account"
              onPress={() => navigation.navigate('Support')}
            />
            <Divider spacing="xs" />
            <MenuItem
              icon="information-circle-outline"
              title="About Nestly"
              subtitle="Learn more about us"
              onPress={() => navigation.navigate('About')}
            />
          </Card>
        </View>

        {/* Logout */}
        <View style={styles.section}>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout} disabled={isLoading}>
            <Ionicons name="log-out-outline" size={22} color={colors.error} />
            <Text variant="body" weight="600" color={colors.error}>
              {isLoading ? 'Logging out...' : 'Logout'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* App Version */}
        <View style={styles.versionSection}>
          <Text variant="caption" color={colors.gray[500]} align="center">
            Version 1.0.0
          </Text>
        </View>
      </ScrollView>
    </Screen>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  profileSection: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    marginBottom: spacing.xl,
  },
  profileContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  profileInfo: {
    flex: 1,
    gap: spacing.xs / 2,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  editButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.gray[100],
    justifyContent: 'center',
    alignItems: 'center',
  },
  section: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    marginBottom: spacing.sm,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.gray[100],
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  menuContent: {
    flex: 1,
  },
  menuRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    borderRadius: 12,
    backgroundColor: `${colors.error}10`,
  },
  versionSection: {
    paddingVertical: spacing.xl,
  },
});

export default AccountScreen;
