import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { AccountStackParamList } from '@/navigation/types';
import { RootState } from '@/store';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { Screen, Heading, Input, Button, Avatar, Card } from '@/components';
import { useUpdateProfileMutation, useUploadProfilePictureMutation } from '@/store/api/userApi';
import { updateUserProfile } from '@/store/slices/authSlice';
import ImageService from '@/services/image.service';

type EditProfileNavigationProp = StackNavigationProp<AccountStackParamList, 'EditProfile'>;

const EditProfileScreen: React.FC = () => {
  const navigation = useNavigation<EditProfileNavigationProp>();
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.auth.user);
  const [updateProfile, { isLoading }] = useUpdateProfileMutation();
  const [uploadProfilePicture, { isLoading: isUploading }] = useUploadProfilePictureMutation();

  const [formData, setFormData] = useState({
    fullName: user?.fullName || '',
    email: user?.email || '',
    phoneNumber: user?.phone || '',
    address: user?.address || '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const updateField = (field: string, value: string) => {
    setFormData({ ...formData, [field]: value });
    if (errors[field]) {
      const newErrors = { ...errors };
      delete newErrors[field];
      setErrors(newErrors);
    }
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Full name is required';
    }

    if (!formData.phoneNumber.trim()) {
      newErrors.phoneNumber = 'Phone number is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;

    try {
      const result = await updateProfile({
        phoneNumber: formData.phoneNumber,
        address: formData.address || undefined,
      }).unwrap();

      dispatch(updateUserProfile(result));
      Alert.alert('Success', 'Profile updated successfully', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error: any) {
      Alert.alert('Error', error?.data?.message || 'Failed to update profile');
    }
  };

  const handleChangePhoto = async () => {
    const image = await ImageService.showImagePicker({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!image) return;

    // Validate image
    if (image.fileSize && !ImageService.validateImageSize(image.fileSize, 5)) {
      return;
    }

    if (!ImageService.validateImageDimensions(image.width, image.height, 200, 200)) {
      return;
    }

    try {
      const formData = ImageService.createImageFormData(image.uri, 'profilePicture');
      const result = await uploadProfilePicture(formData).unwrap();
      
      dispatch(updateUserProfile({
        ...user,
        profilePicture: result.profilePicture,
      }));
      
      Alert.alert('Success', 'Profile picture updated successfully');
    } catch (error: any) {
      Alert.alert('Error', error?.data?.message || 'Failed to upload profile picture');
    }
  };

  return (
    <Screen safeArea scrollable keyboardAvoid>
      <View style={styles.container}>
        {/* Header */}
        {/* Avatar Section */}
        <View style={styles.avatarSection}>
          <Avatar
            name={formData.fullName}
            uri={user?.profilePicture}
            size={100}
          />
          <TouchableOpacity 
            style={styles.changePhotoButton}
            onPress={handleChangePhoto}
            disabled={isUploading}
          >
            <Ionicons name="camera" size={20} color={colors.primary} />
          </TouchableOpacity>
        </View>

        {/* Form */}
        <Card variant="default" padding="lg">
          <Input
            label="Full Name"
            placeholder="Enter your full name"
            value={formData.fullName}
            onChangeText={(text) => updateField('fullName', text)}
            error={errors.fullName}
            leftIcon="person-outline"
          />

          <Input
            label="Email Address"
            placeholder="Enter your email"
            value={formData.email}
            editable={false}
            leftIcon="mail-outline"
            helperText="Email cannot be changed"
          />

          <Input
            label="Phone Number"
            placeholder="08012345678"
            value={formData.phoneNumber}
            onChangeText={(text) => updateField('phoneNumber', text)}
            error={errors.phoneNumber}
            keyboardType="phone-pad"
            leftIcon="call-outline"
          />

          <Input
            label="Address"
            placeholder="Enter your address (optional)"
            value={formData.address}
            onChangeText={(text) => updateField('address', text)}
            leftIcon="location-outline"
            multiline
          />

          <View style={styles.buttons}>
            <Button
              title="Save Changes"
              variant="primary"
              fullWidth
              onPress={handleSave}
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
  avatarSection: {
    alignItems: 'center',
    marginVertical: spacing.lg,
    position: 'relative',
  },
  changePhotoButton: {
    position: 'absolute',
    bottom: 0,
    right: '35%',
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  buttons: {
    gap: spacing.md,
    marginTop: spacing.md,
  },
});

export default EditProfileScreen;
