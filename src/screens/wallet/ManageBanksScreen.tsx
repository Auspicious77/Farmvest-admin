import React from 'react';
import { View, StyleSheet, TouchableOpacity, FlatList, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { WalletStackParamList } from '@/navigation/types';
import { useGetBankAccountsQuery, useSetPrimaryBankMutation, useDeleteBankAccountMutation } from '@/store/api/walletApi';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { Screen, Heading, Text, Card, Loading, EmptyState, Badge, Button, Divider } from '@/components';

type ManageBanksNavigationProp = StackNavigationProp<WalletStackParamList, 'ManageBanks'>;

const ManageBanksScreen: React.FC = () => {
  const navigation = useNavigation<ManageBanksNavigationProp>();
  const { data: bankAccounts, isLoading } = useGetBankAccountsQuery();
  const [setPrimary] = useSetPrimaryBankMutation();
  const [deleteAccount] = useDeleteBankAccountMutation();



  const handleDelete = (bankId: string, bankName: string) => {
    Alert.alert(
      'Delete Bank Account',
      `Are you sure you want to remove ${bankName}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteAccount(bankId).unwrap();
              Alert.alert('Success', 'Bank account removed');
            } catch (error: any) {
              Alert.alert('Error', error?.data?.message || 'Failed to remove bank account');
            }
          },
        },
      ]
    );
  };

  if (isLoading) {
    return <Loading />;
  }

  return (
    <Screen safeArea>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color={colors.gray[900]} />
          </TouchableOpacity>
          <Heading level={3}>Manage Banks</Heading>
          <View style={{ width: 24 }} />
        </View>

        {/* Add Bank Button */}
        <Button
          title="Add Bank Account"
          variant="primary"
          fullWidth
          icon="add"
          iconPosition="left"
          onPress={() => navigation.navigate('AddBankAccount')}
        />

        {/* Bank Accounts List */}
        {!bankAccounts || bankAccounts.length === 0 ? (
          <EmptyState
            icon="card-outline"
            title="No Bank Accounts"
            description="Add a bank account to receive withdrawals"
          />
        ) : (
          <FlatList
            data={bankAccounts}
            keyExtractor={(item: any) => item._id || item.accountNumber}
            renderItem={({ item }: any) => (
              <Card variant="default">
                <View style={styles.bankCard}>
                  <View style={styles.bankHeader}>
                    <View style={styles.bankIcon}>
                      <Ionicons name="business" size={24} color={colors.primary} />
                    </View>
                    <View style={styles.bankInfo}>
                      <View style={styles.bankNameRow}>
                        <Text variant="body" weight="600" color={colors.gray[900]}>
                          {item.bankName}
                        </Text>
                        {item.isPrimary && (
                          <Badge text="Primary" variant="success" size="small" />
                        )}
                      </View>
                      <Text variant="caption" color={colors.gray[600]}>
                        {item.accountName}
                      </Text>
                      <Text variant="body" weight="600" color={colors.gray[800]} style={styles.accountNumber}>
                        {item.accountNumber}
                      </Text>
                    </View>
                  </View>

                  <Divider spacing="md" />

                  <View style={styles.bankActions}>
                    <TouchableOpacity
                      style={styles.actionButton}
                      onPress={() => handleDelete(item._id, item.bankName)}
                    >
                      <Ionicons name="trash-outline" size={20} color={colors.error} />
                      <Text variant="body" color={colors.error}>
                        Remove
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </Card>
            )}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
            contentContainerStyle={styles.listContainer}
          />
        )}
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: spacing.md,
    gap: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  listContainer: {
    paddingTop: spacing.lg,
  },
  separator: {
    height: spacing.md,
  },
  bankCard: {
    padding: spacing.md,
  },
  bankHeader: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  bankIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: `${colors.primary}15`,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bankInfo: {
    flex: 1,
    gap: spacing.xs,
  },
  bankNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  accountNumber: {
    letterSpacing: 1,
  },
  bankActions: {
    flexDirection: 'row',
    gap: spacing.lg,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
});

export default ManageBanksScreen;
