import React, { useState } from 'react';
import { View, StyleSheet, Alert, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { useDispatch } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { AuthStackParamList } from '@/navigation/types';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { Button, Input, Heading, Text, Screen, Card } from '@/components';
import { useSetTransactionPinMutation } from '@/store/api/authApi';
import { updateUserProfile } from '@/store/slices/authSlice';

type SetPinNavigationProp = StackNavigationProp<AuthStackParamList, 'SetPin'>;

const SetPinScreen: React.FC = () => {
  const navigation = useNavigation<SetPinNavigationProp>();
  const dispatch = useDispatch();
  const [setTransactionPin, { isLoading }] = useSetTransactionPinMutation();

  const [formData, setFormData] = useState({
    pin: '',
    confirmPin: '',
  });
  const [errors, setErrors] = useState<{ pin?: string; confirmPin?: string }>({});

  const updateField = (field: string, value: string) => {
    // Only allow numbers and limit to 6 digits
    const numericValue = value.replace(/[^0-9]/g, '').slice(0, 6);
    setFormData({ ...formData, [field]: numericValue });
    
    // Clear error when user types
    if (errors[field as keyof typeof errors]) {
      const newErrors = { ...errors };
      delete newErrors[field as keyof typeof errors];
      setErrors(newErrors);
    }
  };

  const validate = () => {
    const newErrors: { pin?: string; confirmPin?: string } = {};

    if (!formData.pin) {
      newErrors.pin = 'PIN is required';
    } else if (formData.pin.length !== 6) {
      newErrors.pin = 'PIN must be 6 digits';
    }

    if (!formData.confirmPin) {
      newErrors.confirmPin = 'Please confirm your PIN';
    } else if (formData.pin !== formData.confirmPin) {
      newErrors.confirmPin = 'PINs do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSetPin = async () => {
    if (!validate()) return;

    try {
      const response = await setTransactionPin({ pin: formData.pin }).unwrap();
      
      // Update user profile in Redux with response data if available
      if (response?.data?.user) {
        dispatch(updateUserProfile(response.data.user));
      } else {
        // Fallback: just update the transactionPinSet flag
        dispatch(updateUserProfile({ transactionPinSet: true }));
      }

      Alert.alert(
        'Success',
        'Transaction PIN set successfully. You can now use it for transactions.',
        [{ 
          text: 'Continue', 
          onPress: () => {
            // Check if we can go back (means we came from account screen)
            if (navigation.canGoBack()) {
              navigation.goBack();
            }
            // Otherwise, navigation will be handled by AppNavigator
          }
        }]
      );
    } catch (error: any) {
      Alert.alert(
        'Error',
        error?.data?.message || 'Failed to set transaction PIN. Please try again.'
      );
    }
  };

  return (
    <Screen safeArea scrollable keyboardAvoid>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.iconContainer}>
            <Ionicons name="lock-closed" size={64} color={colors.primary} />
          </View>
          <Heading level={1} align="center">
            Set Transaction PIN
          </Heading>
          <Text variant="body" color={colors.gray[600]} align="center" style={styles.subtitle}>
            Create a 6-digit PIN to secure your transactions
          </Text>
        </View>

        {/* Info Card */}
        <Card variant="outlined" style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Ionicons name="shield-checkmark" size={20} color={colors.primary} />
            <Text variant="body" style={styles.infoText}>
              Your PIN will be required for withdrawals and investments
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="lock-closed" size={20} color={colors.primary} />
            <Text variant="body" style={styles.infoText}>
              Choose a PIN that's easy to remember but hard to guess
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="eye-off" size={20} color={colors.primary} />
            <Text variant="body" style={styles.infoText}>
              Never share your PIN with anyone
            </Text>
          </View>
        </Card>

        {/* Form */}
        <View style={styles.form}>
          <Input
            label="Create PIN"
            placeholder="Enter 6-digit PIN"
            value={formData.pin}
            onChangeText={(text) => updateField('pin', text)}
            error={errors.pin}
            secureTextEntry
            keyboardType="number-pad"
            maxLength={6}
            leftIcon="keypad-outline"
            autoFocus
          />

          <Input
            label="Confirm PIN"
            placeholder="Re-enter 6-digit PIN"
            value={formData.confirmPin}
            onChangeText={(text) => updateField('confirmPin', text)}
            error={errors.confirmPin}
            secureTextEntry
            keyboardType="number-pad"
            maxLength={6}
            leftIcon="keypad-outline"
          />

          {/* PIN Strength Indicator */}
          {formData.pin.length > 0 && (
            <View style={styles.strengthContainer}>
              <Text variant="body" color={colors.gray[600]}>
                PIN Strength:
              </Text>
              <View style={styles.strengthBar}>
                <View
                  style={[
                    styles.strengthFill,
                    {
                      width: `${(formData.pin.length / 6) * 100}%`,
                      backgroundColor:
                        formData.pin.length === 6 ? colors.success : colors.warning,
                    },
                  ]}
                />
              </View>
              <Text
                variant="body"
                color={formData.pin.length === 6 ? colors.success : colors.gray[600]}
              >
                {formData.pin.length}/6 digits
              </Text>
            </View>
          )}

          <Button
            title="Set PIN"
            variant="primary"
            fullWidth
            onPress={handleSetPin}
            loading={isLoading}
            disabled={isLoading || formData.pin.length !== 6}
          />
        </View>

        {/* Warning */}
        <Card variant="outlined" style={styles.warningCard}>
          <View style={styles.warningRow}>
            <Ionicons name="warning" size={20} color={colors.warning} />
            <Text variant="body" color={colors.gray[600]} style={styles.warningText}>
              If you forget your PIN, you'll need to contact support to reset it.
              Make sure to remember it!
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
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  iconContainer: {
    marginBottom: spacing.md,
  },
  subtitle: {
    marginTop: spacing.sm,
  },
  infoCard: {
    marginBottom: spacing.lg,
    padding: spacing.md,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  infoText: {
    marginLeft: spacing.sm,
    flex: 1,
  },
  form: {
    marginBottom: spacing.lg,
  },
  strengthContainer: {
    marginVertical: spacing.md,
  },
  strengthBar: {
    height: 4,
    backgroundColor: colors.gray[200],
    borderRadius: 2,
    marginVertical: spacing.xs,
    overflow: 'hidden',
  },
  strengthFill: {
    height: '100%',
    borderRadius: 2,
  },
  warningCard: {
    marginTop: spacing.lg,
    padding: spacing.md,
    backgroundColor: colors.warning + '10',
    borderColor: colors.warning,
  },
  warningRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  warningText: {
    marginLeft: spacing.sm,
    flex: 1,
  },
});

export default SetPinScreen;
