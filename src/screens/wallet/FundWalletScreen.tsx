import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { WalletStackParamList } from '@/navigation/types';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { Screen, Heading, Text, Input, Button, Card, Chip } from '@/components';
import { useInitializeFundingMutation } from '@/store/api/walletApi';

type FundWalletNavigationProp = StackNavigationProp<WalletStackParamList, 'FundWallet'>;

const quickAmounts = [5000, 10000, 25000, 50000, 100000];

const FundWalletScreen: React.FC = () => {
  const navigation = useNavigation<FundWalletNavigationProp>();
  const [fundWallet, { isLoading }] = useInitializeFundingMutation();

  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'bank_transfer' | 'paystack' | 'palmpay'>('paystack');
  const [error, setError] = useState('');

  const validate = () => {
    if (!amount || parseFloat(amount) <= 0) {
      setError('Enter a valid amount');
      return false;
    }
    if (parseFloat(amount) < 100) {
      setError('Minimum funding amount is ₦100');
      return false;
    }
    setError('');
    return true;
  };

  const handleFund = async () => {
    if (!validate()) return;

    try {
      if (paymentMethod === 'paystack') {
        // Initialize Paystack payment
        const result = await fundWallet({
          amount: parseFloat(amount),
          channel: paymentMethod,
        }).unwrap();

        // Navigate to Paystack WebView payment screen
        navigation.navigate('PaystackPayment', {
          authorizationUrl: result.authorizationUrl,
          reference: result.reference,
        });
      } else if (paymentMethod === 'bank_transfer') {
        // Navigate to virtual account details
        navigation.navigate('VirtualAccount');
      } else if (paymentMethod === 'palmpay') {
        Alert.alert('Coming Soon', 'PalmPay integration is coming soon');
      }
    } catch (error: any) {
      Alert.alert('Error', error?.data?.message || 'Failed to initialize payment');
    }
  };

  return (
    <Screen safeArea scrollable keyboardAvoid>
      <View style={styles.container}>
        {/* Quick Amounts */}
        <View style={styles.section}>
          <Text variant="label" color={colors.gray[700]}>
            Quick Select
          </Text>
          <View style={styles.quickAmounts}>
            {quickAmounts.map((quickAmount) => (
              <Chip
                key={quickAmount}
                label={`₦${quickAmount.toLocaleString()}`}
                selected={amount === quickAmount.toString()}
                onPress={() => setAmount(quickAmount.toString())}
                variant="outlined"
              />
            ))}
          </View>
        </View>

        {/* Amount Input */}
        <Card variant="default" padding="lg">
          <Input
            label="Amount"
            placeholder="Enter amount"
            value={amount}
            onChangeText={(text) => {
              setAmount(text);
              if (error) setError('');
            }}
            error={error}
            keyboardType="numeric"
            leftIcon="cash-outline"
          />

          {/* Payment Method */}
          <View style={styles.paymentSection}>
            <Text variant="label" color={colors.gray[700]}>
              Payment Method
            </Text>
            <View style={styles.paymentMethods}>
              <Chip
                label="Paystack"
                icon="card-outline"
                selected={paymentMethod === 'paystack'}
                onPress={() => setPaymentMethod('paystack')}
              />
              <Chip
                label="Bank Transfer"
                icon="business-outline"
                selected={paymentMethod === 'bank_transfer'}
                onPress={() => setPaymentMethod('bank_transfer')}
              />
              <Chip
                label="PalmPay"
                icon="wallet-outline"
                selected={paymentMethod === 'palmpay'}
                onPress={() => setPaymentMethod('palmpay')}
              />
            </View>
          </View>

          <Button
            title="Continue"
            variant="primary"
            fullWidth
            onPress={handleFund}
            loading={isLoading}
          />
        </Card>

        {/* Info */}
        <Card variant="outlined" padding="md">
          <View style={styles.infoRow}>
            <Ionicons name="information-circle-outline" size={20} color={colors.info} />
            <Text variant="caption" color={colors.gray[600]} style={styles.infoText}>
              Funds will be credited to your wallet instantly after successful payment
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
  section: {
    gap: spacing.sm,
  },
  quickAmounts: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  paymentSection: {
    gap: spacing.sm,
  },
  paymentMethods: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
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

export default FundWalletScreen;
