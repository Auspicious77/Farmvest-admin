import React, { useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { WalletStackParamList } from '@/navigation/types';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { Screen, Heading, Text, Button, Card, Loading } from '@/components';
import { useGetWalletQuery } from '@/store/api/walletApi';
import * as Clipboard from 'expo-clipboard';

type VirtualAccountNavigationProp = StackNavigationProp<
  WalletStackParamList,
  'VirtualAccount'
>;

const VirtualAccountScreen: React.FC = () => {
  const navigation = useNavigation<VirtualAccountNavigationProp>();
  const { data: wallet, isLoading, error, refetch } = useGetWalletQuery();

  useEffect(() => {
    // Refresh wallet data when screen is focused
    refetch();
  }, []);

  const copyToClipboard = async (text: string, label: string) => {
    await Clipboard.setStringAsync(text);
    Alert.alert('Copied', `${label} copied to clipboard`);
  };

  if (isLoading) {
    return (
      <Screen safeArea>
        <Loading />
      </Screen>
    );
  }

  if (error || !wallet?.virtualAccount) {
    return (
      <Screen safeArea>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={64} color={colors.error} />
          <Heading level={3} style={styles.errorText}>
            Virtual Account Not Available
          </Heading>
          <Text variant="body" color={colors.gray[600]} style={styles.errorSubtext}>
            Unable to load your virtual account details. Please try again.
          </Text>
          <Button title="Retry" onPress={() => refetch()} variant="primary" />
        </View>
      </Screen>
    );
  }

  const { virtualAccount } = wallet;

  return (
    <Screen safeArea scrollable>
      <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
        <View style={styles.header}>
          <Ionicons name="business-outline" size={48} color={colors.primary[600]} />
          <Heading level={3}>Fund via Bank Transfer</Heading>
          <Text variant="body" color={colors.gray[600]} style={styles.subtitle}>
            Transfer money to your dedicated account number below
          </Text>
        </View>

        <Card variant="default" padding="lg">
          <View style={styles.accountDetails}>
            {/* Bank Name */}
            <View style={styles.detailRow}>
              <View style={styles.detailContent}>
                <Text variant="label" color={colors.gray[600]}>
                  Bank Name
                </Text>
                <Text variant="body" style={styles.detailValue}>
                  {virtualAccount.bankName}
                </Text>
              </View>
            </View>

            {/* Account Number */}
            <View style={styles.detailRow}>
              <View style={styles.detailContent}>
                <Text variant="label" color={colors.gray[600]}>
                  Account Number
                </Text>
                <Text variant="body" style={styles.accountNumber}>
                  {virtualAccount.accountNumber}
                </Text>
              </View>
              <Button
                title="Copy"
                variant="outline"
                size="small"
                onPress={() =>
                  copyToClipboard(virtualAccount.accountNumber, 'Account number')
                }
              />
            </View>

            {/* Account Name */}
            <View style={styles.detailRow}>
              <View style={styles.detailContent}>
                <Text variant="label" color={colors.gray[600]}>
                  Account Name
                </Text>
                <Text variant="body" style={styles.detailValue}>
                  {virtualAccount.accountName}
                </Text>
              </View>
              <Button
                title="Copy"
                variant="outline"
                size="small"
                onPress={() =>
                  copyToClipboard(virtualAccount.accountName, 'Account name')
                }
              />
            </View>
          </View>
        </Card>

        {/* Instructions */}
        <Card variant="outlined" padding="md">
          <View style={styles.instructionsHeader}>
            <Ionicons name="information-circle" size={24} color={colors.info} />
            <Text variant="body" weight="700">Important Information</Text>
          </View>
          
          <View style={styles.instructions}>
            <View style={styles.instruction}>
              <Ionicons name="checkmark-circle" size={20} color={colors.success} />
              <Text variant="body" style={styles.instructionText}>
                This is your dedicated virtual account number
              </Text>
            </View>
            
            <View style={styles.instruction}>
              <Ionicons name="checkmark-circle" size={20} color={colors.success} />
              <Text variant="body" style={styles.instructionText}>
                Funds are credited instantly after transfer
              </Text>
            </View>
            
            <View style={styles.instruction}>
              <Ionicons name="checkmark-circle" size={20} color={colors.success} />
              <Text variant="body" style={styles.instructionText}>
                You can transfer from any Nigerian bank
              </Text>
            </View>
            
            <View style={styles.instruction}>
              <Ionicons name="checkmark-circle" size={20} color={colors.success} />
              <Text variant="body" style={styles.instructionText}>
                There are no additional charges
              </Text>
            </View>
          </View>
        </Card>

        <Button
          title="Done"
          variant="primary"
          fullWidth
          onPress={() => navigation.goBack()}
        />
      </ScrollView>
    </Screen>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    padding: spacing.lg,
    gap: spacing.lg,
  },
  header: {
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  subtitle: {
    textAlign: 'center',
  },
  accountDetails: {
    gap: spacing.lg,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.md,
  },
  detailContent: {
    flex: 1,
    gap: spacing.xs,
  },
  detailValue: {
    marginTop: spacing.xs,
  },
  accountNumber: {
    color: colors.primary[600],
    letterSpacing: 2,
    marginTop: spacing.xs,
  },
  instructionsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  instructions: {
    gap: spacing.md,
  },
  instruction: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  instructionText: {
    flex: 1,
    color: colors.gray[700],
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
    gap: spacing.md,
  },
  errorText: {
    textAlign: 'center',
    marginTop: spacing.md,
  },
  errorSubtext: {
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
});

export default VirtualAccountScreen;
