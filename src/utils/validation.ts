import { z } from 'zod';

/**
 * Validation Schemas using Zod
 * Reusable validation rules for forms throughout the app
 */

// Base field validators
export const emailSchema = z
  .string()
  .min(1, 'Email is required')
  .email('Invalid email address');

export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number');

export const phoneSchema = z
  .string()
  .min(1, 'Phone number is required')
  .regex(/^[\d\s\-\+\(\)]+$/, 'Invalid phone number format')
  .min(10, 'Phone number must be at least 10 digits');

export const pinSchema = z
  .string()
  .length(4, 'PIN must be exactly 4 digits')
  .regex(/^\d+$/, 'PIN must contain only numbers');

export const otpSchema = z
  .string()
  .length(6, 'OTP must be exactly 6 digits')
  .regex(/^\d+$/, 'OTP must contain only numbers');

export const nameSchema = z
  .string()
  .min(2, 'Name must be at least 2 characters')
  .max(50, 'Name must not exceed 50 characters')
  .regex(/^[a-zA-Z\s]+$/, 'Name must contain only letters and spaces');

export const amountSchema = z
  .number()
  .positive('Amount must be positive')
  .min(1000, 'Minimum amount is ₦1,000');

export const bvnSchema = z
  .string()
  .length(11, 'BVN must be exactly 11 digits')
  .regex(/^\d+$/, 'BVN must contain only numbers');

export const ninSchema = z
  .string()
  .length(11, 'NIN must be exactly 11 digits')
  .regex(/^\d+$/, 'NIN must contain only numbers');

export const accountNumberSchema = z
  .string()
  .length(10, 'Account number must be exactly 10 digits')
  .regex(/^\d+$/, 'Account number must contain only numbers');

// Auth Schemas
export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Password is required'),
});

export const registerSchema = z.object({
  fullName: nameSchema,
  email: emailSchema,
  phoneNumber: phoneSchema,
  password: passwordSchema,
  confirmPassword: z.string().min(1, 'Please confirm your password'),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

export const verifyEmailSchema = z.object({
  email: emailSchema,
  otp: otpSchema,
});

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export const resetPasswordSchema = z.object({
  email: emailSchema,
  otp: otpSchema,
  password: passwordSchema,
  confirmPassword: z.string().min(1, 'Please confirm your password'),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: passwordSchema,
  confirmPassword: z.string().min(1, 'Please confirm your password'),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
}).refine((data) => data.currentPassword !== data.newPassword, {
  message: "New password must be different from current password",
  path: ['newPassword'],
});

export const changePinSchema = z.object({
  currentPin: pinSchema,
  newPin: pinSchema,
  confirmPin: pinSchema,
}).refine((data) => data.newPin === data.confirmPin, {
  message: "PINs don't match",
  path: ['confirmPin'],
}).refine((data) => data.currentPin !== data.newPin, {
  message: "New PIN must be different from current PIN",
  path: ['newPin'],
});

// Profile Schemas
export const editProfileSchema = z.object({
  fullName: nameSchema.optional(),
  phoneNumber: phoneSchema,
  address: z.string().optional(),
  dateOfBirth: z.string().optional(),
});

// KYC Schemas
export const verifyBVNSchema = z.object({
  bvn: bvnSchema,
  dateOfBirth: z.string().min(1, 'Date of birth is required'),
});

export const verifyNINSchema = z.object({
  nin: ninSchema,
});

// Wallet Schemas
export const fundWalletSchema = z.object({
  amount: amountSchema,
  channel: z.enum(['paystack', 'bank_transfer', 'palmpay'], {
    required_error: 'Please select a payment method',
  }),
});

export const withdrawFundsSchema = z.object({
  amount: amountSchema,
  pin: pinSchema,
  bankAccountId: z.string().min(1, 'Please select a bank account'),
});

export const addBankAccountSchema = z.object({
  bankCode: z.string().min(1, 'Please select a bank'),
  accountNumber: accountNumberSchema,
});

// Investment Schemas
export const createInvestmentSchema = z.object({
  productId: z.string().min(1, 'Product ID is required'),
  amount: amountSchema,
  pin: pinSchema,
});

// Type exports for use with react-hook-form
export type LoginFormData = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;
export type VerifyEmailFormData = z.infer<typeof verifyEmailSchema>;
export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;
export type ChangePasswordFormData = z.infer<typeof changePasswordSchema>;
export type ChangePinFormData = z.infer<typeof changePinSchema>;
export type EditProfileFormData = z.infer<typeof editProfileSchema>;
export type VerifyBVNFormData = z.infer<typeof verifyBVNSchema>;
export type VerifyNINFormData = z.infer<typeof verifyNINSchema>;
export type FundWalletFormData = z.infer<typeof fundWalletSchema>;
export type WithdrawFundsFormData = z.infer<typeof withdrawFundsSchema>;
export type AddBankAccountFormData = z.infer<typeof addBankAccountSchema>;
export type CreateInvestmentFormData = z.infer<typeof createInvestmentSchema>;
