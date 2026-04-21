import React, { useState, useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { useDispatch } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import * as SecureStore from 'expo-secure-store';
import { AuthStackParamList } from '@/navigation/types';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { Button, Input, Heading, Text, Screen } from '@/components';
import { useVerifyEmailMutation, useResendVerificationEmailMutation } from '@/store/api/authApi';
import { setUser } from '@/store/slices/authSlice';
import storageService from '@/services/storage.service';

type VerifyEmailNavigationProp = StackNavigationProp<AuthStackParamList, 'VerifyEmail'>;
type VerifyEmailRouteProp = RouteProp<AuthStackParamList, 'VerifyEmail'>;

const VerifyEmailScreen: React.FC = () => {
  const navigation = useNavigation<VerifyEmailNavigationProp>();
  const route = useRoute<VerifyEmailRouteProp>();
  const dispatch = useDispatch();
  const { email } = route.params;

  const [verifyEmail, { isLoading }] = useVerifyEmailMutation();
  const [resendVerification, { isLoading: resending }] = useResendVerificationEmailMutation();

  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [timer, setTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);

  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(interval);
    } else {
      setCanResend(true);
    }
  }, [timer]);

  const validate = () => {
    if (!otp.trim()) {
      setError('OTP is required');
      return false;
    }
    if (otp.length !== 6) {
      setError('OTP must be 6 digits');
      return false;
    }
    setError('');
    return true;
  };

  const handleVerify = async () => {
    if (!validate()) return;

    try {
      console.log('🔐 Verifying email with OTP:', { email, otp });
      const result = await verifyEmail({ email, otp }).unwrap();

      console.log('✅ Email verification successful:', result);

      // CRITICAL: Store tokens FIRST before dispatching user
      console.log('💾 Storing tokens before navigation...');
      await SecureStore.setItemAsync('access_token', result.token);
      await SecureStore.setItemAsync('refresh_token', result.refreshToken);
      console.log('✅ Tokens stored successfully');

      // Now safe to dispatch user
      dispatch(setUser(result.user));
      console.log('✅ User saved to Redux');

      // Check if user needs to set transaction PIN
      if (!result.user.transactionPinSet) {
        console.log('📌 User needs to set transaction PIN');
        navigation.replace('SetPin');
      } else {
        console.log('✅ Transaction PIN already set, navigation will happen automatically');
        // Navigation to dashboard will be handled by AppNavigator
      }
    } catch (error: any) {
      console.error('❌ Email verification error:', error);
      setError(error?.data?.message || 'Invalid OTP. Please try again.');
    }
  };

  const handleResend = async () => {
    if (!canResend) return;

    try {
      await resendVerification({ email }).unwrap();
      setTimer(60);
      setCanResend(false);
      Alert.alert('Success', 'Verification code sent to your email');
    } catch (error: any) {
      Alert.alert('Error', error?.data?.message || 'Failed to resend code');
    }
  };

  return (
    <Screen scrollable keyboardAvoid safeArea>
      <View style={styles.container}>
        {/* Header */}
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={colors.gray[900]} />
        </TouchableOpacity>

        <View style={styles.iconContainer}>
          <Ionicons name="mail-unread" size={64} color={colors.primary} />
        </View>

        <View style={styles.header}>
          <Heading level={1} align="center">
            Verify Your Email
          </Heading>
          <Text variant="body" color={colors.gray[600]} align="center" style={styles.subtitle}>
            We've sent a 6-digit verification code to
          </Text>
          <Text variant="label" color={colors.gray[900]} align="center">
            {email}
          </Text>
        </View>

        {/* Form */}
        <View style={styles.form}>
          <Input
            label="Verification Code"
            placeholder="Enter 6-digit code"
            value={otp}
            onChangeText={(text) => {
              setOtp(text.replace(/[^0-9]/g, ''));
              if (error) setError('');
            }}
            error={error}
            keyboardType="number-pad"
            maxLength={6}
            leftIcon="keypad-outline"
          />

          <Button
            title="Verify Email"
            variant="primary"
            fullWidth
            onPress={handleVerify}
            loading={isLoading}
            disabled={isLoading}
          />

          {/* Resend Code */}
          <View style={styles.resendSection}>
            <Text variant="body" color={colors.gray[600]}>
              Didn't receive the code?{' '}
            </Text>
            {canResend ? (
              <TouchableOpacity onPress={handleResend} disabled={resending}>
                <Text variant="label" color={colors.primary}>
                  {resending ? 'Sending...' : 'Resend Code'}
                </Text>
              </TouchableOpacity>
            ) : (
              <Text variant="label" color={colors.gray[400]}>
                Resend in {timer}s
              </Text>
            )}
          </View>
        </View>
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: spacing.xl,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    marginTop: spacing.md,
    marginBottom: spacing.lg,
  },
  iconContainer: {
    alignItems: 'center',
    marginVertical: spacing.xl,
  },
  header: {
    marginBottom: spacing.xl,
  },
  subtitle: {
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
  },
  form: {
    gap: spacing.lg,
  },
  resendSection: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
});

export default VerifyEmailScreen;
