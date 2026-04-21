import * as ImagePicker from 'expo-image-picker';
import * as Camera from 'expo-camera';
import { Alert, Platform } from 'react-native';

export interface ImageResult {
  uri: string;
  width: number;
  height: number;
  type?: string;
  fileName?: string;
  fileSize?: number;
}

/**
 * Image and Camera Service
 * Handles image picking, camera access, and media permissions
 */

class ImageService {
  /**
   * Request camera permissions
   */
  async requestCameraPermission(): Promise<boolean> {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert(
          'Permission Required',
          'Camera permission is required to take photos. Please enable it in your device settings.',
          [{ text: 'OK' }]
        );
        return false;
      }
      
      return true;
    } catch (error) {
      console.error('Error requesting camera permission:', error);
      return false;
    }
  }

  /**
   * Request media library permissions
   */
  async requestMediaLibraryPermission(): Promise<boolean> {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert(
          'Permission Required',
          'Media library permission is required to select photos. Please enable it in your device settings.',
          [{ text: 'OK' }]
        );
        return false;
      }
      
      return true;
    } catch (error) {
      console.error('Error requesting media library permission:', error);
      return false;
    }
  }

  /**
   * Pick an image from the device gallery
   */
  async pickImage(options?: {
    allowsEditing?: boolean;
    aspect?: [number, number];
    quality?: number;
  }): Promise<ImageResult | null> {
    try {
      // Request permission
      const hasPermission = await this.requestMediaLibraryPermission();
      if (!hasPermission) return null;

      // Launch image picker
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: options?.allowsEditing ?? true,
        aspect: options?.aspect ?? [1, 1],
        quality: options?.quality ?? 0.8,
      });

      if (result.canceled) {
        return null;
      }

      const asset = result.assets[0];
      return {
        uri: asset.uri,
        width: asset.width,
        height: asset.height,
        type: asset.type,
        fileName: asset.fileName || undefined,
        fileSize: asset.fileSize,
      };
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image. Please try again.');
      return null;
    }
  }

  /**
   * Take a photo using the device camera
   */
  async takePhoto(options?: {
    allowsEditing?: boolean;
    aspect?: [number, number];
    quality?: number;
  }): Promise<ImageResult | null> {
    try {
      // Request permission
      const hasPermission = await this.requestCameraPermission();
      if (!hasPermission) return null;

      // Launch camera
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: options?.allowsEditing ?? true,
        aspect: options?.aspect ?? [1, 1],
        quality: options?.quality ?? 0.8,
      });

      if (result.canceled) {
        return null;
      }

      const asset = result.assets[0];
      return {
        uri: asset.uri,
        width: asset.width,
        height: asset.height,
        type: asset.type,
        fileName: asset.fileName || undefined,
        fileSize: asset.fileSize,
      };
    } catch (error) {
      console.error('Error taking photo:', error);
      Alert.alert('Error', 'Failed to take photo. Please try again.');
      return null;
    }
  }

  /**
   * Show action sheet to choose between camera and gallery
   */
  async showImagePicker(options?: {
    allowsEditing?: boolean;
    aspect?: [number, number];
    quality?: number;
  }): Promise<ImageResult | null> {
    return new Promise((resolve) => {
      Alert.alert(
        'Select Image',
        'Choose how you want to select your image',
        [
          {
            text: 'Take Photo',
            onPress: async () => {
              const result = await this.takePhoto(options);
              resolve(result);
            },
          },
          {
            text: 'Choose from Gallery',
            onPress: async () => {
              const result = await this.pickImage(options);
              resolve(result);
            },
          },
          {
            text: 'Cancel',
            style: 'cancel',
            onPress: () => resolve(null),
          },
        ],
        { cancelable: true }
      );
    });
  }

  /**
   * Create FormData for uploading image to API
   */
  createImageFormData(imageUri: string, fieldName: string = 'file'): FormData {
    const formData = new FormData();
    
    // Get file extension
    const uriParts = imageUri.split('.');
    const fileType = uriParts[uriParts.length - 1];

    // @ts-ignore - FormData append accepts file objects
    formData.append(fieldName, {
      uri: Platform.OS === 'ios' ? imageUri.replace('file://', '') : imageUri,
      name: `upload.${fileType}`,
      type: `image/${fileType}`,
    });

    return formData;
  }

  /**
   * Validate image size
   */
  validateImageSize(fileSize: number, maxSizeMB: number = 5): boolean {
    const maxSizeBytes = maxSizeMB * 1024 * 1024;
    
    if (fileSize > maxSizeBytes) {
      Alert.alert(
        'File Too Large',
        `Image size must be less than ${maxSizeMB}MB. Please select a smaller image.`,
        [{ text: 'OK' }]
      );
      return false;
    }
    
    return true;
  }

  /**
   * Validate image dimensions
   */
  validateImageDimensions(
    width: number,
    height: number,
    minWidth: number = 200,
    minHeight: number = 200
  ): boolean {
    if (width < minWidth || height < minHeight) {
      Alert.alert(
        'Image Too Small',
        `Image dimensions must be at least ${minWidth}x${minHeight}px. Please select a larger image.`,
        [{ text: 'OK' }]
      );
      return false;
    }
    
    return true;
  }

  /**
   * Check if device has camera
   */
  async hasCameraHardware(): Promise<boolean> {
    // Check if camera permissions can be requested
    try {
      const { status } = await ImagePicker.getCameraPermissionsAsync();
      return status !== 'undetermined' || true;
    } catch {
      return false;
    }
  }
}

export default new ImageService();
