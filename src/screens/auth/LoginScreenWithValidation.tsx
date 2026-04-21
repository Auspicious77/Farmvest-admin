import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Ionicons } from '@expo/vector-icons';
import * as SecureStore from 'expo-secure-store';
import { AuthStackParamList } from '@/navigation/types';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { Screen, Heading, Text, Input, Button, Card } from '@/components';
import { useLoginMutation } from '@/store/api/authApi';
import { setUser } from '@/store/slices/authSlice';
import { useDispatch } from 'react-redux';
import { loginSchema, type LoginFormData } from '@/utils/validation';

type LoginNavigationProp = StackNavigationProp<AuthStackParamList, 'Login'>;

const LoginScreenWithValidation: React.FC = () => {
  const navigation = useNavigation<LoginNavigationProp>();
  const dispatch = useDispatch();
  const [login, { isLoading }] = useLoginMutation();
  const [showPassword, setShowPassword] = React.useState(false);

  // React Hook Form with Zod validation
  const {
    control,
    handleSubmit,
    formState: { errors },
    setError,
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: 'aremumoses@gmail.com',
      password: 'Password123!',
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      const result = await login(data).unwrap();

      // CRITICAL: Store tokens FIRST before dispatching user
      console.log('💾 Storing tokens before navigation...');
      await SecureStore.setItemAsync('access_token', result.token);
      await SecureStore.setItemAsync('refresh_token', result.refreshToken);
      
      // Add small delay to ensure SecureStore persistence completes
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // Verify tokens are actually stored
      const storedToken = await SecureStore.getItemAsync('access_token');
      if (!storedToken) {
        console.error('❌ Failed to store tokens!');
        throw new Error('Failed to store authentication tokens');
      }
      console.log('✅ Tokens stored and verified:', storedToken.substring(0, 20) + '...');

      // Now safe to dispatch user and trigger navigation
      dispatch(setUser(result.user));
      console.log('✅ Login successful, user saved to Redux');
    } catch (error: any) {
      console.error('❌ Login error:', error);
      // Handle specific field errors from API
      if (error?.data?.field === 'email') {
        setError('email', { message: error?.data?.message });
      } else if (error?.data?.field === 'password') {
        setError('password', { message: error?.data?.message });
      } else {
        setError('root', { message: error?.data?.message || error?.message || 'Login failed' });
      }
    }
  };

  return (
    <Screen safeArea scrollable keyboardAvoid>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color={colors.gray[900]} />
          </TouchableOpacity>
        </View>

        {/* Title */}
        <View style={styles.titleSection}>
          <Heading level={1}>Welcome Back</Heading>
          <Text variant="body" color={colors.gray[600]} style={styles.subtitle}>
            Sign in to continue investing
          </Text>
        </View>

        {/* Form */}
        <Card variant="default" padding="lg">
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
            name="password"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Password"
                placeholder="Enter your password"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.password?.message}
                secureTextEntry={!showPassword}
                leftIcon="lock-closed-outline"
                rightIcon={showPassword ? 'eye-off-outline' : 'eye-outline'}
                onRightIconPress={() => setShowPassword(!showPassword)}
              />
            )}
          />

          {/* Display root errors */}
          {errors.root && (
            <Text variant="caption" color={colors.error} style={styles.errorText}>
              {errors.root.message}
            </Text>
          )}

          <TouchableOpacity
            style={styles.forgotPassword}
            onPress={() => navigation.navigate('ForgotPassword')}
          >
            <Text variant="body" color={colors.primary}>
              Forgot Password?
            </Text>
          </TouchableOpacity>

          <Button
            title="Sign In"
            variant="primary"
            fullWidth
            onPress={handleSubmit(onSubmit)}
            loading={isLoading}
          />
        </Card>

        {/* Sign Up Link */}
        <View style={styles.signUpSection}>
          <Text variant="body" color={colors.gray[600]}>
            Don't have an account?{' '}
          </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Register')}>
            <Text variant="body" weight="600" color={colors.primary}>
              Sign Up
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: spacing.lg,
    gap: spacing.xl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  titleSection: {
    gap: spacing.sm,
  },
  subtitle: {
    marginTop: spacing.xs,
  },
  forgotPassword: {
    alignSelf: 'flex-end',
    marginBottom: spacing.md,
  },
  signUpSection: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    marginTop: spacing.sm,
  },
});

export default LoginScreenWithValidation;
