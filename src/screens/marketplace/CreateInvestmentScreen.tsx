import React, { useState } from 'react';
import { View, StyleSheet, Alert, TouchableOpacity, Modal, ScrollView, Platform } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { MarketplaceStackParamList } from '@/navigation/types';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { Screen, Heading, Text, Input, Button, Card } from '@/components';
import { useCreateInvestmentMutation } from '@/store/api/investmentsApi';
import { useGetProductQuery } from '@/store/api/productsApi';
import DateTimePicker from '@react-native-community/datetimepicker';

type CreateInvestmentNavigationProp = StackNavigationProp<MarketplaceStackParamList, 'CreateInvestment'>;
type CreateInvestmentRouteProp = RouteProp<MarketplaceStackParamList, 'CreateInvestment'>;

const DURATION_PRESETS = [
  { label: '2 Months', months: 2 },
  { label: '3 Months', months: 3 },
  { label: '6 Months', months: 6 },
  { label: '1 Year', months: 12 },
  { label: 'Custom Date', months: 0 },
];

const CreateInvestmentScreen: React.FC = () => {
  const navigation = useNavigation<CreateInvestmentNavigationProp>();
  const route = useRoute<CreateInvestmentRouteProp>();
  const { productId } = route.params;

  const { data: productResponse } = useGetProductQuery(productId);
  const product = (productResponse as any)?.data || productResponse;
  
  const [createInvestment, { isLoading }] = useCreateInvestmentMutation();

  // Safe currency formatter
  const formatCurrency = (value: number | undefined | null): string => {
    try {
      const num = Number(value);
      if (isNaN(num) || num === null || num === undefined) return '0';
      return num.toLocaleString();
    } catch (error) {
      return '0';
    }
  };

  const [quantity, setQuantity] = useState('');
  const [pin, setPin] = useState('');
  const [showDurationSheet, setShowDurationSheet] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedDuration, setSelectedDuration] = useState<number | null>(null);
  const [customEndDate, setCustomEndDate] = useState<Date | null>(null);
  const [errors, setErrors] = useState<{ quantity?: string; pin?: string; duration?: string }>({});

  const startDate = new Date();

  // Calculate total investment amount using current market price
  const calculateTotalAmount = (): number => {
    try {
      const qty = parseFloat(quantity);
      if (!qty || isNaN(qty)) return 0;
      // Use currentPrice (market price) if available, otherwise fall back to unitPrice
      const price = product?.currentPrice && product.currentPrice > 0 ? product.currentPrice : product?.unitPrice || 0;
      const total = qty * price;
      return isNaN(total) ? 0 : total;
    } catch (error) {
      return 0;
    }
  };

  // Get the actual price investor will pay
  const getInvestmentPrice = (): number => {
    try {
      const price = product?.currentPrice && product.currentPrice > 0 ? product.currentPrice : product?.unitPrice || 0;
      return isNaN(price) ? 0 : price;
    } catch (error) {
      return 0;
    }
  };

  // Check if there's a price increase from base
  const getPriceIncrease = (): number | null => {
    try {
      if (!product?.currentPrice || !product?.unitPrice) return null;
      if (product.currentPrice === product.unitPrice) return null;
      const increase = ((product.currentPrice - product.unitPrice) / product.unitPrice) * 100;
      return isNaN(increase) ? null : increase;
    } catch (error) {
      return null;
    }
  };

  // Get unit label
  const getUnitLabel = (): string => {
    if (!product?.unitType) return 'units';
    return product.unitType === 'gallon' ? 'gallons' :
           product.unitType === 'bag' ? 'bags' : 'units';
  };

  const calculateEndDate = (months: number): Date => {
    const end = new Date(startDate);
    end.setMonth(end.getMonth() + months);
    return end;
  };

  const getDurationInDays = (endDate: Date): number => {
    const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getSelectedEndDate = (): Date | null => {
    if (customEndDate) return customEndDate;
    if (selectedDuration && selectedDuration > 0) return calculateEndDate(selectedDuration);
    return null;
  };

  const getDurationLabel = (): string => {
    if (customEndDate) {
      return `Custom (${customEndDate.toLocaleDateString()})`;
    }
    if (selectedDuration) {
      const preset = DURATION_PRESETS.find(p => p.months === selectedDuration);
      return preset?.label || '';
    }
    return 'Select Duration';
  };

  const handleDurationSelect = (months: number) => {
    if (months === 0) {
      // Custom date
      setShowDurationSheet(false);
      setShowDatePicker(true);
    } else {
      // Validate against product duration (both in months)
      if (product?.duration && months > product.duration) {
        Alert.alert(
          'Invalid Duration',
          `This preset exceeds the product's maximum duration of ${product.duration} months. Please select a shorter duration or use custom date.`
        );
        return;
      }
      setSelectedDuration(months);
      setCustomEndDate(null);
      setShowDurationSheet(false);
    }
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }
    
    if (selectedDate) {
      // Ensure selected date is in the future
      if (selectedDate <= startDate) {
        Alert.alert('Invalid Date', 'End date must be in the future');
        return;
      }
      
      // Validate against product's maximum duration
      if (product?.duration) {
        const selectedDurationDays = getDurationInDays(selectedDate);
        const selectedDurationMonths = Math.ceil(selectedDurationDays / 30);
        if (selectedDurationMonths > product.duration) {
          const excessMonths = selectedDurationMonths - product.duration;
          Alert.alert(
            'Invalid Duration',
            `This product has a maximum duration of ${product.duration} months. Your selected date exceeds this limit by ${excessMonths} month(s).`
          );
          return;
        }
      }
      
      setCustomEndDate(selectedDate);
      setSelectedDuration(null);
      if (Platform.OS === 'ios') {
        setShowDatePicker(false);
      }
    }
  };

  const validate = () => {
    const newErrors: { quantity?: string; pin?: string; duration?: string } = {};
    
    const qty = parseFloat(quantity);
    
    if (!quantity || qty <= 0) {
      newErrors.quantity = 'Enter a valid quantity';
    } else if (product?.minQuantity && qty < product.minQuantity) {
      newErrors.quantity = `Minimum quantity is ${product.minQuantity} ${getUnitLabel()}`;
    } else if (product?.maxQuantity && qty > product.maxQuantity) {
      newErrors.quantity = `Maximum quantity is ${product.maxQuantity} ${getUnitLabel()}`;
    }
    
    if (!pin || pin.length !== 6) {
      newErrors.pin = 'PIN must be 6 digits';
    }
    
    if (!selectedDuration && !customEndDate) {
      newErrors.duration = 'Please select investment duration';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInvest = async () => {
    if (!validate()) return;

    const endDate = getSelectedEndDate();
    if (!endDate) {
      Alert.alert('Error', 'Please select investment duration');
      return;
    }

    // Calculate duration in months (not days)
    let durationInMonths: number;
    if (selectedDuration) {
      // User selected a preset (already in months)
      durationInMonths = selectedDuration;
    } else if (customEndDate) {
      // User selected custom date - convert days to months
      const durationInDays = getDurationInDays(endDate);
      durationInMonths = Math.ceil(durationInDays / 30);
    } else {
      Alert.alert('Error', 'Please select investment duration');
      return;
    }

    try {
      const response = await createInvestment({
        productId,
        quantity: parseFloat(quantity),
        pin,
        duration: durationInMonths, // Duration in months
      });

      // Check if there's an error in the response
      if ('error' in response) {
        console.error('Investment creation error response:', response);
        console.log('Detailed error info:', response);
        // Handle error case
        let errorMessage = 'Failed to create investment';
        try {
          const error = response.error as any;
          if (error?.data?.message && typeof error.data.message === 'string') {
            errorMessage = error.data.message;
          } else if (error?.message && typeof error.message === 'string') {
            errorMessage = error.message;
          }
        } catch (e) {
          // Keep default message
        }
        Alert.alert('Error', errorMessage);
        return;
      }

      // Success case
      const result = response.data as any;
      const investmentId = result?.data?.investment?._id || result?.investment?._id || result?._id;
      
      // Show success and navigate
      Alert.alert(
        'Success', 
        'Investment created successfully!',
        [
          {
            text: 'OK',
            onPress: () => {
              if (investmentId) {
                navigation.navigate('InvestmentSuccess', { investmentId });
              } else {
                navigation.navigate('Marketplace');
              }
            }
          }
        ]
      );
    } catch (error: any) {
      console.error('Investment creation error:', error);
      Alert.alert('Error', 'An unexpected error occurred. Please try again.');
    }
  };

  return (
    <Screen scrollable keyboardAvoid>
      <View style={styles.container}>
        {product && (
          <Card variant="default" padding="sm" style={styles.productInfoCard}>
            <Text variant="body" weight="700">
              {product.name}
            </Text>
            <View style={styles.priceContainer}>
              <View>
                <Text variant="caption" color={colors.gray[500]}>
                  Current Price (Entry Price)
                </Text>
                <Text variant="body" weight="700" color={colors.primary[600]}>
                  ₦{formatCurrency(getInvestmentPrice())} per {product.unitType || 'unit'}
                </Text>
                {getPriceIncrease() && (
                  <Text variant="caption" color={colors.success}>
                    +{getPriceIncrease()?.toFixed(2)}% from base
                  </Text>
                )}
              </View>
              {product.unitPrice !== getInvestmentPrice() && (
                <View>
                  <Text variant="caption" color={colors.gray[500]}>
                    Base Price
                  </Text>
                  <Text variant="caption" color={colors.gray[600]}>
                    ₦{formatCurrency(product.unitPrice)}
                  </Text>
                </View>
              )}
            </View>
            <Text variant="caption" color={colors.gray[600]} style={{ marginTop: spacing.xs }}>
              Range: {product.minQuantity || 0} - {product.maxQuantity || 0} {getUnitLabel()}
            </Text>
            <Text variant="caption" color={colors.gray[600]}>
              Maximum Duration: {product.duration || 0} months
            </Text>
          </Card>
        )}
        
        <Card variant="default" padding="lg">
          <Input
            label={`Quantity (${getUnitLabel()})`}
            placeholder={`Enter number of ${getUnitLabel()}`}
            value={quantity}
            onChangeText={setQuantity}
            error={errors.quantity}
            keyboardType="numeric"
            leftIcon="cube-outline"
          />
          
          {/* Display calculated total */}
          {parseFloat(quantity) > 0 && (
            <Card variant="default" padding="sm" style={styles.totalCard}>
              <Text variant="body" weight="600" color={colors.primary[600]}>
                Total Investment: ₦{formatCurrency(calculateTotalAmount())}
              </Text>
            </Card>
          )}

          {/* Duration Selector */}
          <View style={styles.fieldContainer}>
            <Text variant="label" style={styles.label}>
              Investment Duration
            </Text>
            <TouchableOpacity
              style={[
                styles.durationButton,
                errors.duration && styles.durationButtonError,
              ]}
              onPress={() => setShowDurationSheet(true)}
            >
              <Text
                variant="body"
                style={[
                  styles.durationButtonText,
                  !selectedDuration && !customEndDate && styles.durationButtonPlaceholder,
                ]}
              >
                {getDurationLabel()}
              </Text>
            </TouchableOpacity>
            {errors.duration && (
              <Text variant="caption" style={styles.errorText}>
                {errors.duration}
              </Text>
            )}
            {(selectedDuration || customEndDate) && (
              <View style={styles.dateInfo}>
                <Text variant="caption" color={colors.gray[600]}>
                  Start: {startDate.toLocaleDateString()}
                </Text>
                <Text variant="caption" color={colors.gray[600]}>
                  End: {getSelectedEndDate()?.toLocaleDateString()}
                </Text>
                <Text variant="caption" color={colors.primary[600]}>
                  Duration: {getDurationInDays(getSelectedEndDate()!)} days
                </Text>
              </View>
            )}
          </View>

          <Input
            label="Transaction PIN"
            placeholder="Enter 6-digit PIN"
            value={pin}
            onChangeText={setPin}
            error={errors.pin}
            secureTextEntry
            keyboardType="number-pad"
            maxLength={6}
            leftIcon="lock-closed-outline"
          />

          <Button
            title="Confirm Investment"
            variant="primary"
            fullWidth
            onPress={handleInvest}
            loading={isLoading}
          />
        </Card>

        {/* Duration Bottom Sheet */}
        <Modal
          visible={showDurationSheet}
          transparent
          animationType="slide"
          onRequestClose={() => setShowDurationSheet(false)}
        >
          <TouchableOpacity
            style={styles.modalOverlay}
            activeOpacity={1}
            onPress={() => setShowDurationSheet(false)}
          >
            <View style={styles.bottomSheet}>
              <View style={styles.sheetHandle} />
              <Text variant="body" style={styles.sheetTitle}>
                Select Duration
              </Text>
              <ScrollView style={styles.sheetContent}>
                {DURATION_PRESETS.map((preset, index) => (
                  <TouchableOpacity
                    key={index}
                    style={styles.durationOption}
                    onPress={() => handleDurationSelect(preset.months)}
                  >
                    <Text variant="body" style={styles.durationOptionText}>
                      {preset.label}
                    </Text>
                    {preset.months > 0 && (
                      <Text variant="caption" color={colors.gray[600]}>
                        Ends: {calculateEndDate(preset.months).toLocaleDateString()}
                      </Text>
                    )}
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </TouchableOpacity>
        </Modal>

        {/* Date Picker */}
        {showDatePicker && (
          <Modal
            visible={showDatePicker}
            transparent
            animationType="fade"
            onRequestClose={() => setShowDatePicker(false)}
          >
            <View style={styles.datePickerModal}>
              <View style={styles.datePickerContainer}>
                <Text variant="body" style={styles.datePickerTitle}>
                  Select End Date
                </Text>
                <DateTimePicker
                  value={customEndDate || new Date(startDate.getTime() + 60 * 24 * 60 * 60 * 1000)}
                  mode="date"
                  display="spinner"
                  minimumDate={new Date(startDate.getTime() + 24 * 60 * 60 * 1000)}
                  onChange={handleDateChange}
                />
                {Platform.OS === 'ios' && (
                  <View style={styles.datePickerButtons}>
                    <Button
                      title="Cancel"
                      variant="outline"
                      onPress={() => setShowDatePicker(false)}
                      style={styles.datePickerButton}
                    />
                    <Button
                      title="Done"
                      variant="primary"
                      onPress={() => setShowDatePicker(false)}
                      style={styles.datePickerButton}
                    />
                  </View>
                )}
              </View>
            </View>
          </Modal>
        )}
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
  productInfoCard: {
    backgroundColor: colors.primary[50],
    borderColor: colors.primary[200],
  },
  priceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginVertical: spacing.sm,
    gap: spacing.md,
  },
  totalCard: {
    backgroundColor: colors.success[50],
    borderWidth: 1,
    borderColor: colors.success[200],
    marginTop: spacing.md,
  },
  fieldContainer: {
    marginBottom: spacing.md,
  },
  label: {
    marginBottom: spacing.xs,
    color: colors.gray[700],
  },
  durationButton: {
    borderWidth: 1,
    borderColor: colors.gray[300],
    borderRadius: 8,
    padding: spacing.md,
    backgroundColor: colors.white,
  },
  durationButtonError: {
    borderColor: colors.error[500],
  },
  durationButtonText: {
    color: colors.gray[900],
  },
  durationButtonPlaceholder: {
    color: colors.gray[400],
  },
  errorText: {
    color: colors.error[500],
    marginTop: spacing.xs,
  },
  dateInfo: {
    marginTop: spacing.sm,
    padding: spacing.sm,
    backgroundColor: colors.gray[50],
    borderRadius: 8,
    gap: spacing.xs,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  bottomSheet: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: spacing.xl,
    maxHeight: '70%',
  },
  sheetHandle: {
    width: 40,
    height: 4,
    backgroundColor: colors.gray[300],
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: spacing.sm,
    marginBottom: spacing.md,
  },
  sheetTitle: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  sheetContent: {
    paddingHorizontal: spacing.lg,
  },
  durationOption: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray[100],
  },
  durationOptionText: {
    fontSize: 16,
    color: colors.gray[900],
    marginBottom: spacing.xs,
  },
  datePickerModal: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  datePickerContainer: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: spacing.lg,
    width: '90%',
    maxWidth: 400,
  },
  datePickerTitle: {
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  datePickerButtons: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.md,
  },
  datePickerButton: {
    flex: 1,
  },
});

export default CreateInvestmentScreen;
