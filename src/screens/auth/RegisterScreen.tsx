import React from 'react';
import { View, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AuthStackParamList } from '@/navigation/types';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { Button, Input, Heading, Text, Screen } from '@/components';
import { useRegisterMutation } from '@/store/api/authApi';
import { registerSchema, type RegisterFormData } from '@/utils/validation';

type RegisterNavigationProp = StackNavigationProp<AuthStackParamList, 'Register'>;

const RegisterScreen: React.FC = () => {
  const navigation = useNavigation<RegisterNavigationProp>();
  const [register, { isLoading }] = useRegisterMutation();

  const {
    control,
    handleSubmit,
    formState: { errors },
    setError,
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: 'Aremu moses',
      email: 'aremumoses@gmail.com',
      phoneNumber: '08124079525',
      password: 'Password123!',
      confirmPassword: 'Password123!',
    },
  });

  const onSubmit = async (data: RegisterFormData) => {
    try {
      console.log('📝 Registering user with data:', {
        fullName: data.fullName,
        email: data.email,
        phone: data.phoneNumber,
      });

      const result = await register({
        fullName: data.fullName,
        email: data.email,
        phone: data.phoneNumber,
        password: data.password,
      }).unwrap();

      console.log('✅ Registration successful:', result);

      // Show success message
      Alert.alert(
        'Registration Successful',
        'Please check your email for a verification code.',
        [
          {
            text: 'OK',
            onPress: () => navigation.navigate('VerifyEmail', { email: data.email }),
          },
        ]
      );
    } catch (error: any) {
      console.error('❌ Registration error:', error);
      
      // Handle network/connection errors
      if (error?.status === 'FETCH_ERROR' || error?.error?.includes('Aborted')) {
        Alert.alert(
          'Connection Error',
          'Unable to connect to the server. Please check your internet connection and try again.',
          [{ text: 'OK' }]
        );
        return;
      }

      // Handle timeout errors
      if (error?.status === 'TIMEOUT_ERROR') {
        Alert.alert(
          'Request Timeout',
          'The request took too long. Please try again.',
          [{ text: 'OK' }]
        );
        return;
      }
      
      // Handle field-specific validation errors from API
      if (error?.data?.errors) {
        Object.keys(error.data.errors).forEach((key) => {
          setError(key as keyof RegisterFormData, {
            type: 'server',
            message: error.data.errors[key],
          });
        });
        return;
      }

      // Handle general API errors
      if (error?.data?.message) {
        Alert.alert(
          'Registration Failed',
          error.data.message,
          [{ text: 'OK' }]
        );
        return;
      }

      // Handle unknown errors
      Alert.alert(
        'Registration Failed',
        'An unexpected error occurred. Please try again later.',
        [{ text: 'OK' }]
      );
    }
  };

  return (
    <Screen scrollable keyboardAvoid safeArea>
      <View style={styles.container}>
        {/* Header */}
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={colors.gray[900]} />
        </TouchableOpacity>

        <View style={styles.header}>
          <Heading level={1}>Create Account</Heading>
          <Text variant="body" color={colors.gray[600]} style={styles.subtitle}>
            Start your investment journey today
          </Text>
        </View>

        {/* Form */}
        <View style={styles.form}>
          <Controller
            control={control}
            name="fullName"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Full Name"
                placeholder="Enter your full name"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.fullName?.message}
                leftIcon="person-outline"
              />
            )}
          />

          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Email Address"
                placeholder="Enter your email"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.email?.message}
                keyboardType="email-address"
                autoCapitalize="none"
                leftIcon="mail-outline"
              />
            )}
          />

          <Controller
            control={control}
            name="phoneNumber"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Phone Number"
                placeholder="08012345678"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.phoneNumber?.message}
                keyboardType="phone-pad"
                leftIcon="call-outline"
              />
            )}
          />

          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Password"
                placeholder="Create a password"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.password?.message}
                secureTextEntry
                leftIcon="lock-closed-outline"
                helperText="Must be at least 8 characters"
              />
            )}
          />

          <Controller
            control={control}
            name="confirmPassword"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Confirm Password"
                placeholder="Confirm your password"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.confirmPassword?.message}
                secureTextEntry
                leftIcon="lock-closed-outline"
              />
            )}
          />

          <Button
            title="Create Account"
            variant="primary"
            fullWidth
            onPress={handleSubmit(onSubmit)}
            loading={isLoading}
            disabled={isLoading}
          />
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text variant="body" color={colors.gray[600]}>
            Already have an account?{' '}
            <Text
              variant="body"
              weight="600"
              color={colors.primary}
              onPress={() => navigation.navigate('Login')}
            >
              Sign In
            </Text>
          </Text>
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
  header: {
    marginBottom: spacing.xl,
  },
  subtitle: {
    marginTop: spacing.sm,
  },
  form: {
    gap: spacing.lg,
  },
  footer: {
    alignItems: 'center',
    marginTop: spacing.xl,
    marginBottom: spacing.xl,
  },
});

export default RegisterScreen;