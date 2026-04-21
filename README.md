# Nestly - Mobile App (Expo)

## Overview
React Native mobile application built with Expo for **Nestly**, an agriculture investment platform enabling users to invest in local agricultural products (palm oil, palm kernel oil, yam, maize, cocoa pod ash) with real-time performance tracking, secure wallet management, and transparent ROI updates.

## Tech Stack
- **Framework**: React Native (Expo SDK 54+)
- **Language**: TypeScript
- **Navigation**: React Navigation 6
- **State Management**: Redux Toolkit + RTK Query
- **API Client**: Axios + RTK Query
- **UI Library**: React Native Paper / Custom Components
- **Charts**: react-native-chart-kit / Victory Native
- **Forms**: React Hook Form + Zod validation
- **Storage**: AsyncStorage
- **Push Notifications**: Expo Notifications
- **Biometrics**: expo-local-authentication
- **Image Upload**: expo-image-picker

## Key Features (MVP)
- ✅ Email verification at signup
- ✅ Secure authentication (JWT + optional biometrics)
- ✅ 4-tab navigation (Home, Invest, Wallet/History, Account)
- ✅ Real-time investment charts with daily updates
- ✅ Percentage growth/decline indicators
- ✅ Wallet management (fund via Bank Transfer, Paystack, PalmPay)
- ✅ Secure withdrawals with transaction PIN
- ✅ BVN/NIN verification for higher limits
- ✅ Investment marketplace with product details
- ✅ Active and completed investments tracking
- ✅ Transaction and investment history
- ✅ Personalized recommendations
- ✅ Push notifications
- ✅ Profile management

## Project Structure
```
mobile/
├── src/
│   ├── components/
│   │   ├── common/
│   │   │   ├── Button.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Loading.tsx
│   │   │   └── EmptyState.tsx
│   │   ├── charts/
│   │   │   ├── PerformanceChart.tsx
│   │   │   └── ROIChart.tsx
│   │   ├── cards/
│   │   │   ├── ProductCard.tsx
│   │   │   ├── InvestmentCard.tsx
│   │   │   └── TransactionCard.tsx
│   │   └── forms/
│   │       ├── LoginForm.tsx
│   │       ├── RegisterForm.tsx
│   │       └── InvestmentForm.tsx
│   ├── screens/
│   │   ├── auth/
│   │   │   ├── SplashScreen.tsx
│   │   │   ├── OnboardingScreen.tsx
│   │   │   ├── WelcomeScreen.tsx
│   │   │   ├── RegisterScreen.tsx
│   │   │   ├── LoginScreen.tsx
│   │   │   ├── EmailVerificationScreen.tsx
│   │   │   ├── ForgotPasswordScreen.tsx
│   │   │   └── ResetPasswordScreen.tsx
│   │   ├── home/
│   │   │   └── HomeScreen.tsx
│   │   ├── invest/
│   │   │   ├── MarketplaceScreen.tsx
│   │   │   ├── ProductDetailScreen.tsx
│   │   │   ├── InvestNowScreen.tsx
│   │   │   ├── MyInvestmentsScreen.tsx
│   │   │   └── InvestmentDetailScreen.tsx
│   │   ├── wallet/
│   │   │   ├── WalletScreen.tsx
│   │   │   ├── FundWalletScreen.tsx
│   │   │   ├── WithdrawScreen.tsx
│   │   │   └── HistoryScreen.tsx
│   │   └── account/
│   │       ├── AccountScreen.tsx
│   │       ├── EditProfileScreen.tsx
│   │       ├── KYCVerificationScreen.tsx
│   │       ├── SettingsScreen.tsx
│   │       ├── ChangePasswordScreen.tsx
│   │       └── SetTransactionPINScreen.tsx
│   ├── navigation/
│   │   ├── AppNavigator.tsx
│   │   ├── AuthNavigator.tsx
│   │   ├── MainNavigator.tsx
│   │   └── types.ts
│   ├── store/
│   │   ├── index.ts
│   │   ├── slices/
│   │   │   ├── authSlice.ts
│   │   │   ├── userSlice.ts
│   │   │   ├── walletSlice.ts
│   │   │   ├── productsSlice.ts
│   │   │   ├── investmentsSlice.ts
│   │   │   └── notificationsSlice.ts
│   │   └── api/
│   │       ├── authApi.ts
│   │       ├── userApi.ts
│   │       ├── walletApi.ts
│   │       ├── productsApi.ts
│   │       └── investmentsApi.ts
│   ├── services/
│   │   ├── api.service.ts
│   │   ├── storage.service.ts
│   │   ├── notification.service.ts
│   │   ├── biometric.service.ts
│   │   └── socket.service.ts
│   ├── hooks/
│   │   ├── useAuth.ts
│   │   ├── useWallet.ts
│   │   ├── useInvestments.ts
│   │   └── useNotifications.ts
│   ├── utils/
│   │   ├── formatters.ts
│   │   ├── validators.ts
│   │   ├── constants.ts
│   │   └── helpers.ts
│   ├── theme/
│   │   ├── colors.ts
│   │   ├── typography.ts
│   │   └── spacing.ts
│   └── types/
│       ├── auth.types.ts
│       ├── user.types.ts
│       ├── wallet.types.ts
│       ├── product.types.ts
│       └── investment.types.ts
├── assets/
│   ├── images/
│   ├── icons/
│   └── fonts/
├── App.tsx
├── app.json
├── package.json
├── tsconfig.json
└── .env.example
```

## Screen Flows

### 🔐 Authentication Flow

#### 1. Splash Screen
- App logo + tagline: "Invest in Agriculture, Grow Your Wealth"
- Auto-redirect logic:
  - First-time user → Onboarding
  - Returning user → Login/Home

#### 2. Onboarding (3-4 slides)
- **Slide 1**: "Invest in Agriculture" (farm illustrations)
- **Slide 2**: "Daily Transparency" (charts & ROI updates)
- **Slide 3**: "Secure Wallet" (fund & withdraw seamlessly)
- **CTA**: "Get Started" → Sign Up

#### 3. Sign Up Screen
```
Fields:
- Full Name
- Email
- Phone Number
- Password
- Confirm Password

Button: Create Account
Link: Already have an account? Log In

Success → Email Verification Screen
```

#### 4. Email Verification Screen
```
- 6-digit OTP input
- Resend code option
- Countdown timer (60 seconds)

Success → Login Screen
```

#### 5. Login Screen
```
Fields:
- Email
- Password

Options:
- Forgot Password?
- Don't have an account? Sign Up
- Optional: Biometric login (FaceID/Fingerprint)

Success → Home Tab
```

#### 6. Forgot Password Screen
```
Input: Email
CTA: Send Reset Link
→ Email sent confirmation
→ Redirect to Reset Password
```

#### 7. Reset Password Screen
```
Fields:
- New Password
- Confirm Password

CTA: Reset Password
Success → Login Screen
```

### 📱 Main App (4 Tabs)

## Tab 1: Home 🏠

### Layout Sections:

#### 1. Header
```
- Greeting: "Hello, Elisha 👋"
- Profile picture (tap → Account tab)
```

#### 2. Wallet Snapshot Card
```
- Current balance: ₦50,000.00
- CTA: Tap to view details → Wallet tab
```

#### 3. Quick Actions (4 buttons in grid)
```
┌──────────────┬──────────────┐
│ Fund Wallet  │  Invest Now  │
├──────────────┼──────────────┤
│  Withdraw    │ Bill Payment │
│              │ (Coming soon)│
└──────────────┴──────────────┘
```

#### 4. Recommendations Section
```
Title: "Recommended for You"
Horizontal scroll of product cards:
- Product image
- Name: "Palm Oil"
- ROI: "8% in 90 days"
- Status badge: "Open"
- CTA: "View" → Product Detail Screen
```

#### 5. Active Investments Snapshot
```
Title: "My Active Investments"
Small cards showing:
- Product name: "Palm Kernel Oil"
- Amount invested: ₦25,000
- Current ROI: +2.5% 📈 (green if positive, red if negative)
- Status: "Active"

Tap → Investment Detail Screen (with full chart)
```

---

## Tab 2: Invest 💰

### Investment Marketplace Screen
```
- Search bar
- Filter chips: All | Oils | Grains | Tubers | Ash
- Grid/List of products:
  
  Each card shows:
  - Product image/icon
  - Name: "Palm Kernel Oil"
  - ROI range: "5-15%"
  - Duration: "90 days"
  - Min investment: "₦5,000"
  - Status badge: "Open" (green) / "Closed" (gray)
  
  Tap → Product Detail Screen
```

### Product Detail Screen
```
- Product banner image
- Product name & category
- Full description
- ROI range: 5-15%
- Duration: 90 days
- Min/Max investment: ₦5,000 - ₦1,000,000
- Status: Open/Closed

Performance Chart Preview (if available):
- Small line chart showing historical ROI
- Last update: "Updated today at 3:00 PM"
- Percentage indicator: "+2.3% today" 📈

CTA: "Invest Now" (disabled if closed)
→ Invest Now Screen
```

### Invest Now Screen
```
- Product summary card
- Wallet balance displayed
- Input: Amount to invest
- Slider: Min ₦5,000 → Max ₦1,000,000
- Expected ROI calculation (dynamic)
- Transaction PIN prompt
- CTA: "Confirm Investment"

Success:
- Receipt modal
- Redirect → My Investments
```

### My Investments Screen
```
Tabs:
- Active (default)
- Completed

Each investment card:
- Product name
- Amount invested
- Start/End date
- Current ROI percentage
- Growth indicator: 
  • ↗️ +12.5% (green, if positive)
  • ↘️ -2.1% (red, if negative)

Tap → Investment Detail Screen
```

### Investment Detail Screen (Chart View) 📊
```
Header:
- Product name: "Palm Oil"
- Amount invested: ₦25,000

ROI Card:
- ROI earned so far: ₦3,125
- Total growth: +12.5% ↗️ (large, prominent)
- Today's change: +2.3% 📈

Performance Chart:
- Daily line chart (last 30/60/90 days)
- X-axis: Dates
- Y-axis: ROI %
- Tap data points for exact values
- Zoom/pan enabled

Timeline:
- Start date: Jan 1, 2025
- End date: Apr 1, 2025
- Days remaining: 45 days

Status: Active / Completed
```

---

## Tab 3: Wallet/History 💳

### Wallet Overview Screen
```
Balance Card (large):
- Current balance: ₦50,000.00
- Visual balance bar

Quick Actions:
┌──────────────────┬──────────────────┐
│   Fund Wallet    │    Withdraw      │
└──────────────────┴──────────────────┘

Recent Transactions (last 3):
- Date, type, amount, status
- "View All" → History Screen
```

### Fund Wallet Screen
```
Payment Methods:

1️⃣ Bank Transfer
   - Virtual account details displayed
   - Account number (copyable)
   - Bank name
   - Account name

2️⃣ Paystack (Card/USSD/QR)
   - Input: Amount
   - CTA: "Fund with Paystack"
   → Opens Paystack payment modal

3️⃣ PalmPay
   - Input: Amount
   - CTA: "Fund with PalmPay"
   → Redirects to PalmPay app

Success: Wallet balance updates + confirmation
```

### Withdraw Screen
```
- Input: Amount to withdraw
- Wallet balance displayed
- Saved bank account:
  • Account number
  • Bank name
  • "Change account" link → Account settings

- Transaction PIN prompt (6-digit)
- CTA: "Withdraw Funds"

Success:
- Confirmation message
- "Processing withdrawal..." 
- Wallet balance updates
```

### History Screen
```
Toggle / Tabs:
- Wallet Transactions
- Investment History

Wallet Transactions:
- Date, Type (Funding/Withdrawal), Amount, Status

Investment History:
- Date, Product, Amount, ROI earned, Status

Each entry expandable for more details
Filter by: Date range, Type, Status
```

---

## Tab 4: Account ⚙️

### Account Screen
```
Profile Header:
- Profile picture (editable)
- Name: "Elisha Oderinde"
- Email: "elisha@example.com"
- Wallet Tier: Basic / Verified

Menu Items:

📝 Edit Profile
   → Edit Profile Screen

✅ KYC Verification
   → KYC Verification Screen
   Badge: Unverified / Pending / Verified ✓

🔒 Security
   → Settings Screen

📬 Notifications
   Toggle: Email / Push notifications

❓ Help & Support
   → External link or chat

🚪 Logout
   → Confirmation modal → Login Screen
```

### Edit Profile Screen
```
Fields:
- Profile picture (upload new)
- Full name
- Phone number
- Address

CTA: Save Changes
```

### KYC Verification Screen
```
Tier Status:
- Current: Basic (max ₦100,000)
- After Verification: Verified (higher limits)

Fields:
- BVN (11 digits)
- NIN (11 digits)

CTA: Submit for Verification

Status indicators:
- ⏳ Pending verification
- ✅ Verified
- ❌ Rejected (with reason)
```

### Settings Screen
```
Security:
- Change Password
- Set/Change Transaction PIN
- Enable Biometric Login (toggle)
- Enable 2FA (toggle)

Notifications:
- Email notifications (toggle)
- Push notifications (toggle)

Account:
- Update Primary Bank Account
  • Account number
  • Bank name
  • Account name
```

---

## State Management (Redux Toolkit)

### Slices
```typescript
// authSlice
{
  user: User | null,
  token: string | null,
  isAuthenticated: boolean,
  loading: boolean
}

// walletSlice
{
  balance: number,
  virtualAccount: VirtualAccount,
  primaryAccount: BankAccount,
  transactions: Transaction[],
  loading: boolean
}

// productsSlice
{
  products: Product[],
  featured: Product[],
  recommendations: Product[],
  filters: FilterState,
  loading: boolean
}

// investmentsSlice
{
  active: Investment[],
  completed: Investment[],
  current: Investment | null,
  loading: boolean
}

// notificationsSlice
{
  notifications: Notification[],
  unreadCount: number
}
```

---

## Real-time Updates (WebSocket)

```typescript
// socket.service.ts
import io from 'socket.io-client';

const socket = io(API_URL, {
  auth: { token: getAuthToken() }
});

// Subscribe to product performance
socket.emit('subscribe:product', { productId });

// Listen for updates
socket.on('performance:update', (data) => {
  // Update investment chart in real-time
  dispatch(updatePerformance(data));
});

socket.on('wallet:update', (data) => {
  // Update wallet balance
  dispatch(updateWalletBalance(data));
});

socket.on('notification', (data) => {
  // Show push notification
  showNotification(data);
});
```

---

## Charts Implementation

### Using Victory Native
```typescript
import { VictoryLine, VictoryChart, VictoryAxis } from 'victory-native';

const PerformanceChart = ({ data }) => {
  return (
    <VictoryChart>
      <VictoryLine
        data={data}
        x="date"
        y="roi"
        style={{
          data: { stroke: data[data.length - 1].roi > 0 ? "#10B981" : "#EF4444" }
        }}
      />
      <VictoryAxis dependentAxis />
      <VictoryAxis />
    </VictoryChart>
  );
};
```

### Percentage Indicators
```typescript
const ROIIndicator = ({ value, change }) => {
  const isPositive = change >= 0;
  const color = isPositive ? '#10B981' : '#EF4444';
  const icon = isPositive ? '↗️' : '↘️';
  
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <Text style={{ fontSize: 32, fontWeight: 'bold', color }}>
        {value}%
      </Text>
      <Text style={{ fontSize: 20, color, marginLeft: 8 }}>
        {icon} {Math.abs(change)}%
      </Text>
    </View>
  );
};
```

---

## Environment Variables
```env
# .env
API_URL=https://api.nestly.com
SOCKET_URL=https://socket.nestly.com
PAYSTACK_PUBLIC_KEY=pk_test_xxxxx
```

---

## Installation

```bash
# Clone repository
git clone <repository-url>
cd mobile

# Install dependencies
npm install

# Create environment file
cp .env.example .env
# Edit with your backend API URL

# Start Expo dev server
npx expo start

# Run on iOS
npx expo start --ios

# Run on Android
npx expo start --android

# Run on web
npx expo start --web
```

---

## Development Commands

```bash
# Start dev server
npm start

# Clear cache
npm start -- --clear

# Type check
npm run type-check

# Lint
npm run lint

# Test
npm test
```

---

## Push Notifications Setup

```typescript
// services/notification.service.ts
import * as Notifications from 'expo-notifications';

// Register for push notifications
async registerForPushNotifications() {
  const { status } = await Notifications.requestPermissionsAsync();
  if (status !== 'granted') return;
  
  const token = await Notifications.getExpoPushTokenAsync();
  // Send token to backend
  await api.post('/notifications/register-device', { token });
}

// Handle notifications
Notifications.addNotificationReceivedListener((notification) => {
  // Show in-app notification
});

Notifications.addNotificationResponseReceivedListener((response) => {
  // Handle notification tap
  // Navigate to relevant screen
});
```

---

## Biometric Authentication

```typescript
// services/biometric.service.ts
import * as LocalAuthentication from 'expo-local-authentication';

async authenticateWithBiometrics() {
  const hasHardware = await LocalAuthentication.hasHardwareAsync();
  const isEnrolled = await LocalAuthentication.isEnrolledAsync();
  
  if (hasHardware && isEnrolled) {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Authenticate to login',
      fallbackLabel: 'Use password'
    });
    return result.success;
  }
  return false;
}
```

---

## Dependencies

```json
{
  "expo": "~49.0.0",
  "react": "18.2.0",
  "react-native": "0.72.0",
  "typescript": "^5.1.0",
  
  "@react-navigation/native": "^6.1.0",
  "@react-navigation/stack": "^6.3.0",
  "@react-navigation/bottom-tabs": "^6.5.0",
  
  "@reduxjs/toolkit": "^1.9.0",
  "react-redux": "^8.1.0",
  
  "axios": "^1.4.0",
  "socket.io-client": "^4.6.0",
  
  "react-hook-form": "^7.45.0",
  "zod": "^3.22.0",
  
  "victory-native": "^36.6.0",
  "react-native-svg": "^13.9.0",
  
  "expo-notifications": "~0.20.0",
  "expo-local-authentication": "~13.4.0",
  "expo-image-picker": "~14.3.0",
  "@react-native-async-storage/async-storage": "^1.19.0"
}
```

---

## Build & Deploy

### Development Build
```bash
eas build --profile development --platform ios
eas build --profile development --platform android
```

### Production Build
```bash
eas build --platform ios
eas build --platform android
```

### Submit to Stores
```bash
eas submit --platform ios
eas submit --platform android
```

---

## Security
- JWT tokens stored securely in AsyncStorage
- Biometric authentication
- Transaction PIN for withdrawals
- SSL pinning
- Input validation
- Encrypted sensitive data

---

## Performance Optimization
- Image lazy loading
- FlatList virtualization
- React.memo for expensive components
- useMemo/useCallback hooks
- Code splitting
- Hermes engine (Android)

---

## Testing
```bash
npm test                 # Unit tests
npm run test:e2e        # E2E tests (Detox)
```

---

## License
MIT

## Support
For issues: GitHub Issues or support@nestly.com
