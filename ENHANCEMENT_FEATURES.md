# Enhancement Features Documentation

This document provides comprehensive guides for using the newly added enhancement features: Charts, Form Validation, and Image/Camera handling.

## Table of Contents

1. [Chart Components](#chart-components)
2. [Form Validation](#form-validation)
3. [Image & Camera Service](#image--camera-service)

---

## Chart Components

### Overview

We've integrated **Victory Native** for data visualization, providing two ready-to-use chart components:
- `PerformanceChart` - Line chart for time-series data
- `ROIChart` - Pie/donut chart for distribution data

### Installation

```bash
npm install victory-native react-native-svg
```

### PerformanceChart

A line chart component for displaying performance data over time (e.g., investment growth, portfolio value).

#### Props

| Prop | Type | Required | Description |
|------|------|----------|-------------|
| `data` | `Array<{date: string, value: number}>` | Yes | Array of data points with date and value |
| `title` | `string` | No | Chart title displayed at the top |
| `valuePrefix` | `string` | No | Prefix for values (e.g., "₦" for currency) |
| `height` | `number` | No | Chart height in pixels (default: 200) |

#### Usage Example

```tsx
import { PerformanceChart } from '@/components';

const MyScreen = () => {
  const performanceData = [
    { date: '2024-01-01', value: 100000 },
    { date: '2024-02-01', value: 105000 },
    { date: '2024-03-01', value: 108000 },
    { date: '2024-04-01', value: 112000 },
    { date: '2024-05-01', value: 115000 },
    { date: '2024-06-01', value: 120000 },
  ];

  return (
    <PerformanceChart
      data={performanceData}
      title="Investment Performance"
      valuePrefix="₦"
      height={220}
    />
  );
};
```

#### Features

- Automatic scaling and formatting
- Responsive grid background
- Formatted date labels (MMM DD format)
- Smooth line interpolation
- Primary color theme integration
- Formatted value labels with thousands separators

### ROIChart

A pie/donut chart component for displaying distribution data (e.g., portfolio breakdown, investment categories).

#### Props

| Prop | Type | Required | Description |
|------|------|----------|-------------|
| `data` | `Array<{label: string, value: number, color: string}>` | Yes | Array of segments with label, value, and color |
| `title` | `string` | No | Chart title displayed at the top |
| `centerLabel` | `string` | No | Label displayed in the center of donut |
| `centerValue` | `string` | No | Value displayed in the center of donut |

#### Usage Example

```tsx
import { ROIChart } from '@/components';
import { colors } from '@/theme/colors';

const MyScreen = () => {
  const distributionData = [
    { label: 'Principal', value: 100000, color: colors.primary },
    { label: 'Returns', value: 20000, color: colors.success },
  ];

  return (
    <ROIChart
      data={distributionData}
      title="Investment Breakdown"
      centerLabel="Total Value"
      centerValue="₦120,000"
    />
  );
};
```

#### Features

- Donut chart with inner radius
- Custom colors per segment
- Percentage labels on segments
- Center label and value display
- Legend with color indicators
- Automatic percentage calculations

### Best Practices

1. **Data Formatting**: Ensure dates are in ISO 8601 format (YYYY-MM-DD) for proper parsing
2. **Color Selection**: Use theme colors for consistency across the app
3. **Data Points**: Minimum 2 data points for line charts, 2 segments for pie charts
4. **Performance**: Limit to ~50 data points for line charts to maintain smooth rendering
5. **Responsive**: Charts automatically adapt to container width

### Styling

Both chart components use the app's color theme:
- Primary color: Main line/segments
- Gray colors: Axes, labels, backgrounds
- Success/Info/Error: Semantic colors for data visualization

---

## Form Validation

### Overview

We use **React Hook Form** + **Zod** for declarative, type-safe form validation with excellent performance and developer experience.

### Installation

```bash
npm install react-hook-form zod @hookform/resolvers
```

### Available Schemas

The `/mobile/src/utils/validation.ts` file provides pre-built Zod schemas for all app forms:

#### Auth Schemas
- `loginSchema` - Email + password
- `registerSchema` - Full registration with password confirmation
- `verifyEmailSchema` - OTP verification
- `forgotPasswordSchema` - Email for password reset
- `resetPasswordSchema` - New password with confirmation
- `changePasswordSchema` - Old + new password with confirmation
- `changePinSchema` - Old + new PIN with confirmation

#### Profile Schemas
- `editProfileSchema` - User profile updates

#### KYC Schemas
- `verifyBVNSchema` - BVN verification
- `verifyNINSchema` - NIN verification

#### Wallet Schemas
- `fundWalletSchema` - Amount + PIN for funding
- `withdrawFundsSchema` - Amount + account + PIN for withdrawal
- `addBankAccountSchema` - Bank account details

#### Investment Schemas
- `createInvestmentSchema` - Product + amount + PIN

### TypeScript Types

Each schema exports a corresponding TypeScript type:

```typescript
import { LoginFormData, RegisterFormData } from '@/utils/validation';
```

### Usage Example

#### Basic Form

```tsx
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, LoginFormData } from '@/utils/validation';

const LoginScreen = () => {
  const {
    control,
    handleSubmit,
    formState: { errors },
    setError,
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      await loginMutation(data).unwrap();
      // Handle success
    } catch (error: any) {
      // Handle field-specific errors from API
      if (error?.data?.errors) {
        Object.keys(error.data.errors).forEach((key) => {
          setError(key as keyof LoginFormData, {
            type: 'server',
            message: error.data.errors[key],
          });
        });
      }
    }
  };

  return (
    <View>
      <Controller
        control={control}
        name="email"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Email"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.email?.message}
            keyboardType="email-address"
          />
        )}
      />

      <Controller
        control={control}
        name="password"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Password"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.password?.message}
            secureTextEntry
          />
        )}
      />

      <Button
        title="Login"
        onPress={handleSubmit(onSubmit)}
      />
    </View>
  );
};
```

### Features

- **Real-time Validation**: Validates on blur, change, or submit
- **Type Safety**: Full TypeScript support with inferred types
- **Error Handling**: Automatic error messages from schema
- **Server Errors**: Easy integration of API validation errors
- **Performance**: Optimized re-renders, only validates changed fields
- **Composable**: Reusable schemas and validators

### Validation Rules

#### Email
```typescript
emailSchema: z.string()
  .email('Invalid email address')
  .min(5, 'Email must be at least 5 characters')
  .max(255, 'Email must not exceed 255 characters')
```

#### Password
```typescript
passwordSchema: z.string()
  .min(8, 'Password must be at least 8 characters')
  .max(128, 'Password must not exceed 128 characters')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number')
```

#### Phone Number
```typescript
phoneSchema: z.string()
  .min(11, 'Phone number must be 11 digits')
  .max(11, 'Phone number must be 11 digits')
  .regex(/^[0-9]+$/, 'Phone number must contain only digits')
```

#### PIN
```typescript
pinSchema: z.string()
  .length(4, 'PIN must be exactly 4 digits')
  .regex(/^[0-9]+$/, 'PIN must contain only digits')
```

#### Amount
```typescript
amountSchema: z.coerce.number()
  .positive('Amount must be greater than zero')
  .min(100, 'Minimum amount is ₦100')
```

### Custom Schemas

You can create custom schemas by composing validators:

```typescript
import { z } from 'zod';
import { emailSchema, nameSchema } from '@/utils/validation';

const customSchema = z.object({
  email: emailSchema,
  fullName: nameSchema,
  age: z.coerce.number().min(18, 'Must be 18 or older'),
});

type CustomFormData = z.infer<typeof customSchema>;
```

### Best Practices

1. **Schema Reuse**: Import existing schemas instead of redefining validation rules
2. **Type Safety**: Always use `z.infer<>` or exported types for form data
3. **Error Display**: Show field-specific errors using `errors.fieldName?.message`
4. **Server Integration**: Use `setError()` to map API validation errors to form fields
5. **Default Values**: Always provide default values matching the schema shape
6. **Validation Modes**: Use `mode: 'onBlur'` for better UX with long forms

---

## Image & Camera Service

### Overview

The `ImageService` provides a unified interface for image picking and camera access using Expo's image-picker and camera APIs.

### Installation

```bash
npm install expo-image-picker expo-camera
```

### Available Methods

#### 1. pickImage()

Pick an image from the device's media library.

```typescript
const result = await ImageService.pickImage({
  allowsEditing: true,
  aspect: [1, 1],
  quality: 0.8,
});

if (result) {
  console.log('Selected image:', result.uri);
  console.log('Dimensions:', result.width, result.height);
  console.log('File size:', result.fileSize);
}
```

**Options:**
- `allowsEditing?: boolean` - Show image editor (default: false)
- `aspect?: [number, number]` - Aspect ratio for cropping (e.g., [1, 1] for square)
- `quality?: number` - Image quality 0-1 (default: 0.8)

#### 2. takePhoto()

Capture a photo using the device camera.

```typescript
const result = await ImageService.takePhoto({
  allowsEditing: true,
  quality: 0.9,
});

if (result) {
  console.log('Captured photo:', result.uri);
}
```

**Options:** Same as `pickImage()`

#### 3. showImagePicker()

Show an alert dialog to choose between camera or gallery (recommended for best UX).

```typescript
const result = await ImageService.showImagePicker({
  allowsEditing: true,
  quality: 0.9,
});

if (result) {
  // User selected an image
}
```

#### 4. createImageFormData()

Prepare image for API upload as multipart/form-data.

```typescript
const formData = ImageService.createImageFormData(
  imageUri,
  'profilePicture'
);

// Use with fetch or axios
await fetch('/api/upload', {
  method: 'POST',
  body: formData,
  headers: {
    'Content-Type': 'multipart/form-data',
  },
});
```

#### 5. validateImageSize()

Validate image file size with user feedback.

```typescript
const isValid = await ImageService.validateImageSize(
  imageResult.fileSize,
  5 // Max 5MB
);

if (!isValid) {
  // Alert already shown to user
  return;
}
```

#### 6. validateImageDimensions()

Validate image dimensions with user feedback.

```typescript
const isValid = await ImageService.validateImageDimensions(
  imageResult.width,
  imageResult.height,
  200 // Min 200px both dimensions
);

if (!isValid) {
  // Alert already shown to user
  return;
}
```

#### 7. Permission Methods

```typescript
// Request camera permission
const granted = await ImageService.requestCameraPermission();

// Request media library permission
const granted = await ImageService.requestMediaLibraryPermission();

// Check if device has camera
const hasCamera = await ImageService.hasCameraHardware();
```

### Complete Example

```tsx
import React, { useState } from 'react';
import { View, Image, TouchableOpacity, Alert } from 'react-native';
import ImageService from '@/services/image.service';
import { useUploadProfilePictureMutation } from '@/store/api/userApi';

const ProfilePhotoUpload = () => {
  const [photo, setPhoto] = useState<string | null>(null);
  const [uploadPhoto, { isLoading }] = useUploadProfilePictureMutation();

  const handleSelectPhoto = async () => {
    try {
      const result = await ImageService.showImagePicker({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (result) {
        // Validate size (max 5MB)
        const isValidSize = await ImageService.validateImageSize(
          result.fileSize,
          5
        );
        if (!isValidSize) return;

        // Validate dimensions (min 200x200)
        const isValidDimensions = await ImageService.validateImageDimensions(
          result.width,
          result.height,
          200
        );
        if (!isValidDimensions) return;

        // Upload to server
        const formData = ImageService.createImageFormData(
          result.uri,
          'profilePicture'
        );

        await uploadPhoto(formData).unwrap();
        setPhoto(result.uri);
        Alert.alert('Success', 'Photo uploaded successfully');
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to upload photo');
    }
  };

  return (
    <View>
      {photo && (
        <Image
          source={{ uri: photo }}
          style={{ width: 100, height: 100, borderRadius: 50 }}
        />
      )}
      <TouchableOpacity
        onPress={handleSelectPhoto}
        disabled={isLoading}
      >
        <Text>Change Photo</Text>
      </TouchableOpacity>
    </View>
  );
};
```

### Return Type

All picker methods return an `ImageResult` object:

```typescript
interface ImageResult {
  uri: string;          // Local file URI
  width: number;        // Image width in pixels
  height: number;       // Image height in pixels
  fileSize?: number;    // File size in bytes (may be undefined)
  fileName?: string;    // Original filename (may be undefined)
  mimeType?: string;    // MIME type (e.g., 'image/jpeg')
}
```

### Permission Handling

The service automatically:
1. Checks current permission status
2. Requests permission if needed
3. Shows appropriate alert if permission denied
4. Provides guidance to enable permissions in settings

### Error Handling

All methods throw errors that should be caught:

```typescript
try {
  const result = await ImageService.pickImage();
} catch (error: any) {
  if (error.code === 'E_PICKER_CANCELLED') {
    // User cancelled
  } else {
    Alert.alert('Error', error.message);
  }
}
```

### Best Practices

1. **Always Validate**: Use validation methods before uploading
2. **Image Quality**: Use 0.7-0.9 quality for photos (0.8 recommended)
3. **Size Limits**: Enforce reasonable file size limits (5MB recommended)
4. **Aspect Ratios**: Use `[1, 1]` for profile pics, `[16, 9]` for banners
5. **Loading States**: Show loading indicator during upload
6. **Error Feedback**: Always inform users of success/failure
7. **Permission UX**: Request permissions at appropriate times, not on app launch

### Platform Considerations

#### iOS
- Camera usage requires `NSCameraUsageDescription` in app.json
- Photo library requires `NSPhotoLibraryUsageDescription`

#### Android
- Camera requires `CAMERA` permission
- Storage requires `READ_EXTERNAL_STORAGE` and `WRITE_EXTERNAL_STORAGE`

Add to `app.json`:

```json
{
  "expo": {
    "ios": {
      "infoPlist": {
        "NSCameraUsageDescription": "This app uses the camera to take photos.",
        "NSPhotoLibraryUsageDescription": "This app accesses your photos to select images."
      }
    },
    "android": {
      "permissions": [
        "CAMERA",
        "READ_EXTERNAL_STORAGE",
        "WRITE_EXTERNAL_STORAGE"
      ]
    }
  }
}
```

---

## Integration Guide

### Adding Charts to a Screen

1. Import the chart component
2. Prepare your data in the correct format
3. Render the chart with appropriate props

```tsx
import { PerformanceChart } from '@/components';

const data = investment.dailyPerformance.map(item => ({
  date: item.date,
  value: item.marketValue,
}));

return <PerformanceChart data={data} title="Performance" valuePrefix="₦" />;
```

### Converting a Form to Use Validation

1. Import React Hook Form and Zod
2. Import or create validation schema
3. Replace useState with useForm
4. Wrap inputs with Controller
5. Use handleSubmit for form submission

See the **LoginScreenWithValidation** example for reference.

### Adding Image Upload

1. Import ImageService
2. Add state for image URI
3. Create handler using ImageService methods
4. Validate image before upload
5. Create FormData and send to API

See the **EditProfileScreen** and **VerifyKYCScreen** examples for reference.

---

## Testing

### Chart Components

- Test with empty data arrays
- Test with single data point
- Test with large datasets (50+ points)
- Verify responsive behavior
- Check color theme integration

### Form Validation

- Test all validation rules (min, max, regex)
- Test error messages display correctly
- Test form submission with valid/invalid data
- Test server error integration
- Verify TypeScript types are correct

### Image Service

- Test camera permission flow
- Test gallery permission flow
- Test with permission denied
- Test image size validation
- Test image dimension validation
- Test FormData creation
- Test on iOS and Android

---

## Troubleshooting

### Charts Not Displaying

- Verify react-native-svg is installed
- Check data format matches prop types
- Ensure container has sufficient height
- Verify data contains valid numbers

### Validation Not Working

- Check schema is properly imported
- Verify zodResolver is used
- Ensure Controller wraps each input
- Check error.fieldName?.message syntax

### Image Picker Issues

- Verify Expo modules are installed
- Check permissions in app.json
- Test permissions on actual device (not simulator)
- Verify error handling catches all cases

---

## Resources

- [Victory Native Docs](https://formidable.com/open-source/victory/docs/native)
- [React Hook Form Docs](https://react-hook-form.com/)
- [Zod Documentation](https://zod.dev/)
- [Expo Image Picker](https://docs.expo.dev/versions/latest/sdk/imagepicker/)
- [Expo Camera](https://docs.expo.dev/versions/latest/sdk/camera/)

---

## Examples

All example screens are available:

- **Charts**: `InvestmentDetailsEnhanced.tsx`
- **Validation**: `LoginScreenWithValidation.tsx`, `RegisterScreen.tsx`
- **Images**: `EditProfileScreen.tsx`, `VerifyKYCScreen.tsx`

## Contributing

When adding new validation schemas:
1. Add to `/mobile/src/utils/validation.ts`
2. Export the schema and type
3. Document validation rules
4. Add example usage in this doc

When creating new charts:
1. Use Victory Native components
2. Follow existing pattern and styling
3. Make responsive and themeable
4. Document props and usage
5. Add to component exports
