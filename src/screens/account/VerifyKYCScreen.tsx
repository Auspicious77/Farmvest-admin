import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, Alert, Image, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { AccountStackParamList } from '@/navigation/types';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { Screen, Heading, Text, Input, Button, Card } from '@/components';
import { useVerifyBVNMutation } from '@/store/api/userApi';
import ImageService from '@/services/image.service';

type VerifyKYCNavigationProp = StackNavigationProp<AccountStackParamList, 'VerifyKYC'>;

const VerifyKYCScreen: React.FC = () => {
  const navigation = useNavigation<VerifyKYCNavigationProp>();
  const [verifyBVN, { isLoading }] = useVerifyBVNMutation();

  const [formData, setFormData] = useState({
    bvn: '',
    nin: '',
    idType: 'bvn' as 'bvn' | 'nin',
    dateOfBirth: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [idDocument, setIdDocument] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const updateField = (field: string, value: string) => {
    setFormData({ ...formData, [field]: value });
    if (errors[field]) {
      const newErrors = { ...errors };
      delete newErrors[field];
      setErrors(newErrors);
    }
  };

  const handleSelectDocument = async () => {
    try {
      Alert.alert(
        'Upload ID Document',
        'Choose a clear photo of your government-issued ID',
        [
          {
            text: 'Take Photo',
            onPress: async () => {
              const result = await ImageService.takePhoto({
                allowsEditing: true,
                quality: 0.9,
              });

              if (result) {
                if (result.fileSize && result.fileSize > 5 * 1024 * 1024) {
                  Alert.alert('File Too Large', 'Please select an image smaller than 5MB');
                  return;
                }
                setIdDocument(result.uri);
              }
            },
          },
          {
            text: 'Choose from Library',
            onPress: async () => {
              const result = await ImageService.pickImage({
                allowsEditing: true,
                quality: 0.9,
              });

              if (result) {
                if (result.fileSize && result.fileSize > 5 * 1024 * 1024) {
                  Alert.alert('File Too Large', 'Please select an image smaller than 5MB');
                  return;
                }
                setIdDocument(result.uri);
              }
            },
          },
          { text: 'Cancel', style: 'cancel' },
        ]
      );
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to select document');
    }
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (formData.idType === 'bvn' && !formData.bvn) {
      newErrors.bvn = 'BVN is required';
    } else if (formData.idType === 'bvn' && formData.bvn.length !== 11) {
      newErrors.bvn = 'BVN must be 11 digits';
    }

    if (formData.idType === 'nin' && !formData.nin) {
      newErrors.nin = 'NIN is required';
    } else if (formData.idType === 'nin' && formData.nin.length !== 11) {
      newErrors.nin = 'NIN must be 11 digits';
    }

    if (!idDocument) {
      Alert.alert('Document Required', 'Please upload a photo of your ID document');
      return false;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    try {
      await verifyBVN({
        bvn: formData.idType === 'bvn' ? formData.bvn : formData.nin,
        dateOfBirth: formData.dateOfBirth || '1990-01-01',
      }).unwrap();

      Alert.alert(
        'Success',
        'KYC verification submitted successfully. We will review your information and update your status shortly.',
        [{ text: 'OK', onPress: () => navigation.navigate('KYCStatus') }]
      );
    } catch (error: any) {
      Alert.alert('Error', error?.data?.message || 'Failed to submit KYC verification');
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
          <Heading level={3}>KYC Verification</Heading>
          <View style={{ width: 24 }} />
        </View>

        {/* Info Card */}
        <Card variant="default" padding="md">
          <View style={styles.infoHeader}>
            <Ionicons name="shield-checkmark" size={32} color={colors.primary} />
          </View>
          <Heading level={4} align="center">
            Verify Your Identity
          </Heading>
          <Text variant="body" color={colors.gray[600]} align="center" style={styles.infoText}>
            Complete your KYC verification to unlock higher transaction limits and access premium features
          </Text>
        </Card>

        {/* Benefits */}
        <Card variant="outlined" padding="md">
          <Text variant="label" color={colors.gray[700]} style={styles.benefitsTitle}>
            Benefits of KYC Verification:
          </Text>
          <View style={styles.benefitsList}>
            <View style={styles.benefitItem}>
              <Ionicons name="checkmark-circle" size={20} color={colors.success} />
              <Text variant="body" color={colors.gray[700]} style={styles.benefitText}>
                Increased transaction limits
              </Text>
            </View>
            <View style={styles.benefitItem}>
              <Ionicons name="checkmark-circle" size={20} color={colors.success} />
              <Text variant="body" color={colors.gray[700]} style={styles.benefitText}>
                Access to premium investment opportunities
              </Text>
            </View>
            <View style={styles.benefitItem}>
              <Ionicons name="checkmark-circle" size={20} color={colors.success} />
              <Text variant="body" color={colors.gray[700]} style={styles.benefitText}>
                Faster withdrawal processing
              </Text>
            </View>
            <View style={styles.benefitItem}>
              <Ionicons name="checkmark-circle" size={20} color={colors.success} />
              <Text variant="body" color={colors.gray[700]} style={styles.benefitText}>
                Enhanced account security
              </Text>
            </View>
          </View>
        </Card>

        {/* ID Type Selection */}
        <View style={styles.section}>
          <Text variant="label" color={colors.gray[700]}>
            Select ID Type
          </Text>
          <View style={styles.idTypeButtons}>
            <TouchableOpacity
              style={[
                styles.idTypeButton,
                formData.idType === 'bvn' && styles.idTypeButtonActive,
              ]}
              onPress={() => setFormData({ ...formData, idType: 'bvn' })}
            >
              <Text
                variant="body"
                weight="600"
                color={formData.idType === 'bvn' ? colors.primary : colors.gray[600]}
              >
                BVN
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.idTypeButton,
                formData.idType === 'nin' && styles.idTypeButtonActive,
              ]}
              onPress={() => setFormData({ ...formData, idType: 'nin' })}
            >
              <Text
                variant="body"
                weight="600"
                color={formData.idType === 'nin' ? colors.primary : colors.gray[600]}
              >
                NIN
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Form */}
        <Card variant="default" padding="lg">
          {formData.idType === 'bvn' ? (
            <Input
              label="Bank Verification Number (BVN)"
              placeholder="Enter your 11-digit BVN"
              value={formData.bvn}
              onChangeText={(text) => updateField('bvn', text.replace(/[^0-9]/g, ''))}
              error={errors.bvn}
              keyboardType="number-pad"
              maxLength={11}
              leftIcon="card-outline"
            />
          ) : (
            <Input
              label="National Identification Number (NIN)"
              placeholder="Enter your 11-digit NIN"
              value={formData.nin}
              onChangeText={(text) => updateField('nin', text.replace(/[^0-9]/g, ''))}
              error={errors.nin}
              keyboardType="number-pad"
              maxLength={11}
              leftIcon="card-outline"
            />
          )}

          {/* Document Upload */}
          <View style={styles.documentSection}>
            <Text variant="label" color={colors.gray[700]}>
              Upload ID Document
            </Text>
            <Text variant="caption" color={colors.gray[600]} style={{ marginTop: spacing.xs }}>
              Upload a clear photo of your government-issued ID card
            </Text>

            {idDocument ? (
              <View style={styles.documentPreview}>
                <Image source={{ uri: idDocument }} style={styles.documentImage} />
                <TouchableOpacity
                  style={styles.removeButton}
                  onPress={() => setIdDocument(null)}
                >
                  <Ionicons name="close-circle" size={24} color={colors.error} />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.changeButton}
                  onPress={handleSelectDocument}
                >
                  <Ionicons name="camera-outline" size={16} color={colors.primary} />
                  <Text variant="caption" color={colors.primary}>
                    Change
                  </Text>
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                style={styles.uploadButton}
                onPress={handleSelectDocument}
                disabled={isUploading}
              >
                <Ionicons name="cloud-upload-outline" size={32} color={colors.gray[400]} />
                <Text variant="body" color={colors.gray[600]} style={{ marginTop: spacing.xs }}>
                  Tap to upload document
                </Text>
                <Text variant="caption" color={colors.gray[500]}>
                  Max file size: 5MB
                </Text>
              </TouchableOpacity>
            )}
          </View>

          <Button
            title="Submit for Verification"
            variant="primary"
            fullWidth
            onPress={handleSubmit}
            loading={isLoading || isUploading}
            disabled={!idDocument}
          />
        </Card>

        {/* Privacy Notice */}
        <Card variant="outlined" padding="sm">
          <View style={styles.privacyNotice}>
            <Ionicons name="lock-closed-outline" size={16} color={colors.info} />
            <Text variant="caption" color={colors.gray[600]} style={styles.privacyText}>
              Your personal information is encrypted and securely stored. We comply with all data protection regulations.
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
    gap: spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  infoHeader: {
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  infoText: {
    marginTop: spacing.sm,
  },
  benefitsTitle: {
    marginBottom: spacing.md,
  },
  benefitsList: {
    gap: spacing.sm,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  benefitText: {
    flex: 1,
  },
  section: {
    gap: spacing.sm,
  },
  idTypeButtons: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  idTypeButton: {
    flex: 1,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.gray[300],
    alignItems: 'center',
  },
  idTypeButtonActive: {
    borderColor: colors.primary,
    backgroundColor: `${colors.primary}10`,
  },
  privacyNotice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.xs,
  },
  privacyText: {
    flex: 1,
  },
  documentSection: {
    marginTop: spacing.md,
  },
  uploadButton: {
    marginTop: spacing.md,
    padding: spacing.xl,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.gray[300],
    borderRadius: 8,
    alignItems: 'center',
    backgroundColor: colors.gray[50],
  },
  documentPreview: {
    marginTop: spacing.md,
    position: 'relative',
    borderRadius: 8,
    overflow: 'hidden',
  },
  documentImage: {
    width: '100%',
    height: 200,
    borderRadius: 8,
  },
  removeButton: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    backgroundColor: colors.white,
    borderRadius: 12,
  },
  changeButton: {
    position: 'absolute',
    bottom: spacing.sm,
    right: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.white,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: 16,
    ...Platform.select({
      ios: {
        shadowColor: colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },
});

export default VerifyKYCScreen;
