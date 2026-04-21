import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { AccountStackParamList } from '@/navigation/types';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { Screen, Heading, Input, Button, Card } from '@/components';
import { useChangeTransactionPinMutation } from '@/store/api/authApi';

type ChangePinNavigationProp = StackNavigationProp<AccountStackParamList, 'ChangePin'>;

const ChangePinScreen: React.FC = () => {
  const navigation = useNavigation<ChangePinNavigationProp>();
  const [changePin, { isLoading }] = useChangeTransactionPinMutation();

  const [formData, setFormData] = useState({
    currentPin: '',
    newPin: '',
    confirmPin: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const updateField = (field: string, value: string) => {
    // Only allow numbers and limit to 4 digits
    const numericValue = value.replace(/[^0-9]/g, '').slice(0, 6);
    setFormData({ ...formData, [field]: numericValue });
    if (errors[field]) {
      const newErrors = { ...errors };
      delete newErrors[field];
      setErrors(newErrors);
    }
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.currentPin) {
      newErrors.currentPin = 'Current PIN is required';
    } else if (formData.currentPin.length !== 6) {
      newErrors.currentPin = 'PIN must be 6 digits';
    }

    if (!formData.newPin) {
      newErrors.newPin = 'New PIN is required';
    } else if (formData.newPin.length !== 6) {
      newErrors.newPin = 'PIN must be 6 digits';
    }

    if (!formData.confirmPin) {
      newErrors.confirmPin = 'Please confirm your PIN';
    } else if (formData.newPin !== formData.confirmPin) {
      newErrors.confirmPin = 'PINs do not match';
    }

    if (formData.currentPin === formData.newPin) {
      newErrors.newPin = 'New PIN must be different from current PIN';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    try {
      await changePin({
        currentPin: formData.currentPin,
        newPin: formData.newPin,
      }).unwrap();

      Alert.alert('Success', 'PIN changed successfully', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error: any) {
      Alert.alert('Error', error?.data?.message || 'Failed to change PIN');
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
          <Heading level={3}>Change Transaction PIN</Heading>
          <View style={{ width: 24 }} />
        </View>

        {/* Form */}
        <Card variant="default" padding="lg">
          <Input
            label="Current PIN"
            placeholder="Enter 6-digit PIN"
            value={formData.currentPin}
            onChangeText={(text) => updateField('currentPin', text)}
            error={errors.currentPin}
            secureTextEntry
            keyboardType="number-pad"
            maxLength={6}
            leftIcon="keypad-outline"
          />

          <Input
            label="New PIN"
            placeholder="Enter 6-digit PIN"
            value={formData.newPin}
            onChangeText={(text) => updateField('newPin', text)}
            error={errors.newPin}
            secureTextEntry
            keyboardType="number-pad"
            maxLength={6}
            leftIcon="keypad-outline"
          />

          <Input
            label="Confirm New PIN"
            placeholder="Re-enter 6-digit PIN"
            value={formData.confirmPin}
            onChangeText={(text) => updateField('confirmPin', text)}
            error={errors.confirmPin}
            secureTextEntry
            keyboardType="number-pad"
            maxLength={6}
            leftIcon="keypad-outline"
          />

          <View style={styles.buttons}>
            <Button
              title="Change PIN"
              variant="primary"
              fullWidth
              onPress={handleSubmit}
              loading={isLoading}
            />
            <Button
              title="Cancel"
              variant="outline"
              fullWidth
              onPress={() => navigation.goBack()}
            />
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
  buttons: {
    gap: spacing.md,
    marginTop: spacing.md,
  },
});

export default ChangePinScreen;
