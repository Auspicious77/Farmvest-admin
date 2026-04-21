import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { WalletStackParamList } from '@/navigation/types';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { Screen, Heading, Text, Input, Button, Card } from '@/components';
import { useGetWalletQuery, useWithdrawFundsMutation } from '@/store/api/walletApi';

type WithdrawNavigationProp = StackNavigationProp<WalletStackParamList, 'WithdrawFunds'>;

const WithdrawFundsScreen: React.FC = () => {
  const navigation = useNavigation<WithdrawNavigationProp>();
  const { data: wallet } = useGetWalletQuery();
  const [withdraw, { isLoading }] = useWithdrawFundsMutation();

  const [amount, setAmount] = useState('');
  const [pin, setPin] = useState('');
  const [errors, setErrors] = useState<{ amount?: string; pin?: string }>({});

  const validate = () => {
    const newErrors: { amount?: string; pin?: string } = {};
    
    if (!amount || parseFloat(amount) <= 0) {
      newErrors.amount = 'Enter a valid amount';
    } else if (parseFloat(amount) > (wallet?.balance || 0)) {
      newErrors.amount = 'Insufficient balance';
    }
    
    if (!pin || pin.length !== 6) {
      newErrors.pin = 'PIN must be 6 digits';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleWithdraw = async () => {
    if (!validate()) return;

    try {
      // Note: You'll need to select a bank account first
      // For now, using placeholder - implement bank account selection
      await withdraw({
        amount: parseFloat(amount),
        bankAccountId: 'default', // TODO: Implement bank account selection
        pin,
      }).unwrap();

      Alert.alert('Success', 'Withdrawal request submitted successfully', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error: any) {
      Alert.alert('Error', error?.data?.message || 'Failed to process withdrawal');
    }
  };

  return (
    <Screen safeArea scrollable keyboardAvoid>
      <View style={styles.container}>
        {/* Balance */}
        <Card variant="default" padding="md">
          <Text variant="caption" color={colors.gray[600]}>
            Available Balance
          </Text>
          <Heading level={3}>₦{wallet?.balance.toLocaleString() || '0.00'}</Heading>
        </Card>

        {/* Form */}
        <Card variant="default" padding="lg">
          <Input
            label="Amount"
            placeholder="Enter amount"
            value={amount}
            onChangeText={(text) => {
              setAmount(text);
              if (errors.amount) {
                const newErrors = { ...errors };
                delete newErrors.amount;
                setErrors(newErrors);
              }
            }}
            error={errors.amount}
            keyboardType="numeric"
            leftIcon="cash-outline"
          />

          <Input
            label="Transaction PIN"
            placeholder="Enter 4-digit PIN"
            value={pin}
            onChangeText={(text) => {
              setPin(text);
              if (errors.pin) {
                const newErrors = { ...errors };
                delete newErrors.pin;
                setErrors(newErrors);
              }
            }}
            error={errors.pin}
            secureTextEntry
            keyboardType="number-pad"
            maxLength={6}
            leftIcon="lock-closed-outline"
          />

          <Button
            title="Withdraw"
            variant="primary"
            fullWidth
            onPress={handleWithdraw}
            loading={isLoading}
          />
        </Card>

        {/* Info */}
        <Card variant="outlined" padding="md">
          <View style={styles.infoRow}>
            <Ionicons name="information-circle-outline" size={20} color={colors.info} />
            <Text variant="caption" color={colors.gray[600]} style={styles.infoText}>
              Withdrawals are processed within 24 hours to your registered bank account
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
    padding: spacing.md,
    gap: spacing.md,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  infoText: {
    flex: 1,
  },
});

export default WithdrawFundsScreen;
