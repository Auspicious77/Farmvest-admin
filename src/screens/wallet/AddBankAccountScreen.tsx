import React, { useState, useMemo } from 'react';
import { View, StyleSheet, TouchableOpacity, Alert, Modal, FlatList, TextInput } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { WalletStackParamList } from '@/navigation/types';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { Screen, Heading, Input, Button, Card, Text, Loading } from '@/components';
import {
  useGetBanksListQuery,
  useVerifyBankAccountMutation,
  useAddBankAccountMutation,
} from '@/store/api/walletApi';

type AddBankAccountNavigationProp = StackNavigationProp<WalletStackParamList, 'AddBankAccount'>;

type Bank = {
  name: string;
  code: string;
  slug?: string;
  longcode?: string;
  active?: boolean;
};

const AddBankAccountScreen: React.FC = () => {
  const navigation = useNavigation<AddBankAccountNavigationProp>();
  const { data: banks, isLoading: isLoadingBanks, error: banksError } = useGetBanksListQuery();
  const [verifyAccount, { isLoading: isVerifying }] = useVerifyBankAccountMutation();
  const [addBank, { isLoading: isAdding }] = useAddBankAccountMutation();

  const [formData, setFormData] = useState({
    bankCode: '',
    bankName: '',
    accountNumber: '',
    accountName: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isVerified, setIsVerified] = useState(false);
  const [showBankSheet, setShowBankSheet] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Filter banks based on search query
  const filteredBanks = useMemo(() => {
    if (!banks) return [];
    if (!searchQuery.trim()) return banks;
    
    const query = searchQuery.toLowerCase();
    return banks.filter((bank) => 
      bank.name.toLowerCase().includes(query)
    );
  }, [banks, searchQuery]);

  const handleBankSelect = (bank: Bank) => {
    setFormData({ 
      ...formData, 
      bankCode: bank.code,
      bankName: bank.name,
      accountName: '',
    });
    setIsVerified(false);
    setShowBankSheet(false);
    setSearchQuery('');
    if (errors.bankCode) {
      const newErrors = { ...errors };
      delete newErrors.bankCode;
      setErrors(newErrors);
    }
  };

  const updateAccountNumber = (value: string) => {
    setFormData({ ...formData, accountNumber: value, accountName: '' });
    setIsVerified(false);
    if (errors.accountNumber) {
      const newErrors = { ...errors };
      delete newErrors.accountNumber;
      setErrors(newErrors);
    }
  };

  const handleVerify = async () => {
    if (!formData.bankCode) {
      setErrors({ bankCode: 'Please select a bank' });
      return;
    }

    if (!formData.accountNumber) {
      setErrors({ accountNumber: 'Account number is required' });
      return;
    }

    if (formData.accountNumber.length !== 10) {
      setErrors({ accountNumber: 'Account number must be 10 digits' });
      return;
    }

    try {
      const result = await verifyAccount({
        bankCode: formData.bankCode,
        accountNumber: formData.accountNumber,
      }).unwrap();

      setFormData({ ...formData, accountName: result.accountName });
      setIsVerified(true);
      Alert.alert('Success', 'Account verified successfully');
    } catch (error: any) {
      Alert.alert('Error', error?.data?.message || 'Failed to verify account');
    }
  };

  const handleSubmit = async () => {
    if (!isVerified) {
      Alert.alert('Error', 'Please verify the account first');
      return;
    }

    try {
      await addBank({
        accountNumber: formData.accountNumber,
        bankCode: formData.bankCode,
      }).unwrap();

      Alert.alert('Success', 'Bank account added successfully', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error: any) {
      Alert.alert('Error', error?.data?.message || 'Failed to add bank account');
    }
  };

  return (
    <Screen safeArea scrollable keyboardAvoid>
      <View style={styles.container}>
        {/* Form */}
        <Card variant="default" padding="lg">
          {/* Bank Selection */}
          <View style={styles.inputGroup}>
            <Text variant="label" color={colors.gray[700]}>
              Select Bank
            </Text>
            <TouchableOpacity 
              style={styles.selectButton}
              onPress={() => setShowBankSheet(true)}
              disabled={isLoadingBanks}
            >
              <View style={styles.selectContent}>
                <Ionicons name="business-outline" size={20} color={formData.bankName ? colors.gray[900] : colors.gray[500]} />
                <Text 
                  variant="body" 
                  color={formData.bankName ? colors.gray[900] : colors.gray[500]}
                  style={styles.selectText}
                >
                  {isLoadingBanks ? 'Loading banks...' : formData.bankName || 'Tap to select bank'}
                </Text>
              </View>
              <Ionicons name="chevron-down" size={20} color={colors.gray[500]} />
            </TouchableOpacity>
            {errors.bankCode && (
              <Text variant="caption" color={colors.error} style={styles.errorText}>
                {errors.bankCode}
              </Text>
            )}
          </View>

          <Input
            label="Account Number"
            placeholder="Enter 10-digit account number"
            value={formData.accountNumber}
            onChangeText={(text) =>
              updateAccountNumber(text.replace(/[^0-9]/g, ''))
            }
            error={errors.accountNumber}
            keyboardType="number-pad"
            maxLength={10}
            leftIcon="card-outline"
          />

          {!isVerified && (
            <Button
              title="Verify Account"
              variant="outline"
              fullWidth
              onPress={handleVerify}
              loading={isVerifying}
              disabled={!formData.bankCode || !formData.accountNumber}
            />
          )}

          {isVerified && formData.accountName && (
            <View style={styles.verifiedSection}>
              <View style={styles.verifiedHeader}>
                <Ionicons name="checkmark-circle" size={24} color={colors.success} />
                <Text variant="body" weight="600" color={colors.success}>
                  Account Verified
                </Text>
              </View>
              <Card variant="outlined" padding="md">
                <Text variant="caption" color={colors.gray[600]}>
                  Account Name
                </Text>
                <Text variant="body" weight="600" color={colors.gray[900]}>
                  {formData.accountName}
                </Text>
              </Card>
            </View>
          )}

          <View style={styles.buttons}>
            <Button
              title="Add Bank Account"
              variant="primary"
              fullWidth
              onPress={handleSubmit}
              loading={isAdding}
              disabled={!isVerified}
            />
            <Button
              title="Cancel"
              variant="outline"
              fullWidth
              onPress={() => navigation.goBack()}
            />
          </View>
        </Card>

        {/* Info Card */}
        <Card variant="outlined" padding="sm">
          <View style={styles.infoRow}>
            <Ionicons name="information-circle-outline" size={16} color={colors.info} />
            <Text variant="caption" color={colors.gray[600]} style={styles.infoText}>
              This bank account will be used for receiving withdrawals from your wallet.
            </Text>
          </View>
        </Card>
      </View>

      {/* Bank Selection Bottom Sheet */}
      <Modal
        visible={showBankSheet}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowBankSheet(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.bottomSheet}>
            {/* Header */}
            <View style={styles.sheetHeader}>
              <View style={styles.sheetHandle} />
              <View style={styles.sheetTitleRow}>
                <Text variant="body" weight="600" color={colors.gray[900]} style={styles.sheetTitle}>
                  Select Bank
                </Text>
                <TouchableOpacity onPress={() => setShowBankSheet(false)}>
                  <Ionicons name="close" size={24} color={colors.gray[600]} />
                </TouchableOpacity>
              </View>
              
              {/* Search Input */}
              <View style={styles.searchContainer}>
                <Ionicons name="search" size={20} color={colors.gray[500]} />
                <TextInput
                  style={styles.searchInput}
                  placeholder="Search bank name..."
                  placeholderTextColor={colors.gray[500]}
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  autoFocus
                />
                {searchQuery.length > 0 && (
                  <TouchableOpacity onPress={() => setSearchQuery('')}>
                    <Ionicons name="close-circle" size={20} color={colors.gray[500]} />
                  </TouchableOpacity>
                )}
              </View>
            </View>

            {/* Banks List */}
            {isLoadingBanks ? (
              <View style={styles.loadingContainer}>
                <Loading />
              </View>
            ) : filteredBanks.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Ionicons name="search-outline" size={48} color={colors.gray[400]} />
                <Text variant="body" color={colors.gray[600]}>
                  No banks found
                </Text>
                {searchQuery && (
                  <Text variant="caption" color={colors.gray[500]}>
                    Try a different search term
                  </Text>
                )}
              </View>
            ) : (
              <FlatList
                data={filteredBanks}
                keyExtractor={(item) => item.code}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={styles.bankItem}
                    onPress={() => handleBankSelect(item)}
                  >
                    <View style={styles.bankIcon}>
                      <Ionicons name="business" size={20} color={colors.primary} />
                    </View>
                    <Text variant="body" color={colors.gray[900]} style={styles.bankName}>
                      {item.name}
                    </Text>
                    {formData.bankCode === item.code && (
                      <Ionicons name="checkmark-circle" size={20} color={colors.primary} />
                    )}
                  </TouchableOpacity>
                )}
                contentContainerStyle={styles.banksList}
                showsVerticalScrollIndicator={false}
              />
            )}
          </View>
        </View>
      </Modal>
    </Screen>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: spacing.lg,
    gap: spacing.lg,
  },
  inputGroup: {
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  selectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.gray[300],
    borderRadius: 8,
    backgroundColor: colors.white,
    minHeight: 50,
  },
  selectContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flex: 1,
  },
  selectText: {
    flex: 1,
  },
  errorText: {
    marginTop: spacing.xs,
  },
  verifiedSection: {
    gap: spacing.md,
    marginTop: spacing.md,
  },
  verifiedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  buttons: {
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  infoText: {
    flex: 1,
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  bottomSheet: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
    paddingBottom: spacing.xl,
  },
  sheetHeader: {
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray[200],
  },
  sheetHandle: {
    width: 40,
    height: 4,
    backgroundColor: colors.gray[300],
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: spacing.md,
  },
  sheetTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  sheetTitle: {
    fontSize: 18,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
    backgroundColor: colors.gray[100],
    borderRadius: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: colors.gray[900],
    padding: spacing.xs,
  },
  loadingContainer: {
    padding: spacing.xl,
    alignItems: 'center',
  },
  emptyContainer: {
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.sm,
  },
  banksList: {
    paddingHorizontal: spacing.lg,
  },
  bankItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray[100],
  },
  bankIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bankName: {
    flex: 1,
  },
});

export default AddBankAccountScreen;
