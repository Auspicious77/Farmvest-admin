# Navigation Structure

Complete navigation system for Nestly mobile app with type-safe React Navigation.

## Navigation Hierarchy

```
AppNavigator (Root)
│
├── Splash Screen
├── Onboarding Screen
│
├── Auth Stack
│   ├── Welcome
│   ├── Login
│   ├── Register
│   ├── VerifyEmail
│   ├── ForgotPassword
│   └── ResetPassword
│
└── Main Tabs
    │
    ├── Home Tab (Stack)
    │   ├── Home
    │   ├── ProductDetails
    │   ├── InvestmentDetails
    │   ├── AllInvestments
    │   └── Notifications
    │
    ├── Marketplace Tab (Stack)
    │   ├── Marketplace
    │   ├── ProductDetails
    │   ├── CreateInvestment
    │   └── InvestmentSuccess
    │
    ├── Wallet Tab (Stack)
    │   ├── Wallet
    │   ├── FundWallet
    │   ├── WithdrawFunds
    │   ├── TransactionDetails
    │   ├── TransactionHistory
    │   ├── ManageBanks
    │   └── AddBankAccount
    │
    └── Account Tab (Stack)
        ├── Account
        ├── EditProfile
        ├── VerifyKYC
        ├── KYCStatus
        ├── NotificationSettings
        ├── SecuritySettings
        ├── ChangePassword
        ├── ChangePin
        ├── Support
        └── About
```

## Usage Examples

### Basic Navigation

```typescript
import { useHomeNavigation, useAuthNavigation } from '@/navigation/hooks';

// In a component
const MyComponent = () => {
  const navigation = useHomeNavigation();
  
  // Navigate to ProductDetails with params
  navigation.navigate('ProductDetails', { productId: '123' });
  
  // Go back
  navigation.goBack();
  
  // Replace current screen
  navigation.replace('Home');
};
```

### Getting Route Params

```typescript
import { useRoute } from '@react-navigation/native';
import { HomeStackRouteProp } from '@/navigation/hooks';

const ProductDetailsScreen = () => {
  const route = useRoute<HomeStackRouteProp<'ProductDetails'>>();
  const { productId } = route.params;
  
  return <Text>Product ID: {productId}</Text>;
};
```

### Type-Safe Navigation Props

```typescript
import { StackScreenProps } from '@react-navigation/stack';
import { HomeStackParamList } from '@/navigation/types';

type Props = StackScreenProps<HomeStackParamList, 'ProductDetails'>;

const ProductDetailsScreen = ({ route, navigation }: Props) => {
  const { productId } = route.params;
  
  return (
    <View>
      <Text>Product: {productId}</Text>
      <Button 
        title="Invest Now" 
        onPress={() => navigation.navigate('CreateInvestment', { productId })}
      />
    </View>
  );
};
```

### Cross-Tab Navigation

```typescript
import { useNavigation } from '@react-navigation/native';
import { CompositeNavigationProp } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { StackNavigationProp } from '@react-navigation/stack';

// Navigate from Home to Marketplace
const navigation = useNavigation();
navigation.navigate('MarketplaceTab', {
  screen: 'ProductDetails',
  params: { productId: '123' }
});
```

## Deep Linking

### URL Schemes

- `nestly://` - Custom scheme
- `https://nestly.com` - Universal links
- `https://*.nestly.com` - Subdomains

### Example URLs

```
# Authentication
nestly://login
nestly://register
nestly://verify-email/user@example.com
nestly://reset-password/TOKEN123

# Products & Investments
nestly://products/PRODUCT_ID
nestly://investments/INVESTMENT_ID
nestly://invest/PRODUCT_ID

# Wallet
nestly://wallet
nestly://wallet/fund
nestly://wallet/transactions/TRANSACTION_ID

# Account
nestly://account
nestly://account/kyc/verify
nestly://account/security
```

### Handling Deep Links

```typescript
import { handleDeepLink } from '@/navigation/linking';

// In App.tsx or useEffect
Linking.addEventListener('url', (event) => {
  const { path, queryParams } = handleDeepLink(event.url);
  // Handle navigation based on path
});
```

## Navigation Guards

### Protected Routes

```typescript
// In AppNavigator
const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);

{!isAuthenticated ? (
  <Stack.Screen name="Auth" component={AuthNavigator} />
) : (
  <Stack.Screen name="Main" component={MainNavigator} />
)}
```

### Onboarding Check

```typescript
const [showOnboarding, setShowOnboarding] = useState(false);

useEffect(() => {
  const checkOnboarding = async () => {
    const completed = await storageService.isOnboardingCompleted();
    setShowOnboarding(!completed);
  };
  checkOnboarding();
}, []);
```

## Screen Options

### Custom Headers

```typescript
<Stack.Screen 
  name="Home" 
  component={HomeScreen}
  options={{
    headerShown: false, // Hide default header
  }}
/>
```

### Header Styling

```typescript
screenOptions={{
  headerStyle: {
    backgroundColor: colors.primary,
    elevation: 0,
    shadowOpacity: 0,
  },
  headerTintColor: '#FFFFFF',
  headerTitleStyle: {
    fontWeight: '600',
    fontSize: 18,
  },
}}
```

### Prevent Back Navigation

```typescript
<Stack.Screen 
  name="InvestmentSuccess" 
  component={InvestmentSuccessScreen}
  options={{
    headerLeft: () => null,
    gestureEnabled: false,
  }}
/>
```

## Tab Bar Customization

### Custom Tab Icons

```typescript
tabBarIcon: ({ color, size, focused }) => (
  <Ionicons 
    name={focused ? 'home' : 'home-outline'} 
    size={size} 
    color={color} 
  />
)
```

### Badge on Tab

```typescript
tabBarBadge: unreadCount > 0 ? unreadCount : undefined,
tabBarBadgeStyle: {
  backgroundColor: colors.error,
}
```

### Hide Tab Bar on Specific Screens

```typescript
// In screen options
tabBarStyle: { display: 'none' }
```

## Navigation Events

### Listen to Focus Events

```typescript
import { useFocusEffect } from '@react-navigation/native';

useFocusEffect(
  React.useCallback(() => {
    // Called when screen comes into focus
    console.log('Screen focused');
    
    return () => {
      // Called when screen goes out of focus
      console.log('Screen blurred');
    };
  }, [])
);
```

### Before Remove Event

```typescript
React.useEffect(() => {
  const unsubscribe = navigation.addListener('beforeRemove', (e) => {
    if (!hasUnsavedChanges) {
      return;
    }
    
    e.preventDefault();
    Alert.alert(
      'Discard changes?',
      'You have unsaved changes. Are you sure you want to discard them?',
      [
        { text: "Don't leave", style: 'cancel' },
        { text: 'Discard', style: 'destructive', onPress: () => navigation.dispatch(e.data.action) },
      ]
    );
  });
  
  return unsubscribe;
}, [navigation, hasUnsavedChanges]);
```

## Best Practices

1. **Always use typed hooks**: Import from `@/navigation/hooks` for type safety
2. **Use route params for data**: Pass IDs in params, not entire objects
3. **Deep link all important screens**: Make screens accessible via URLs
4. **Handle loading states**: Show loading while checking auth/onboarding
5. **Prevent unnecessary re-renders**: Use `useFocusEffect` for screen-specific logic
6. **Reset navigation state**: Use `navigation.reset()` after logout
7. **Handle back button**: Add listeners for Android back button
8. **Lazy load screens**: Import screens dynamically to reduce bundle size

## Files Structure

```
navigation/
├── types.ts              # All navigation param types
├── hooks.ts              # Type-safe navigation hooks
├── linking.ts            # Deep linking configuration
├── AppNavigator.tsx      # Root navigator with auth logic
├── AuthNavigator.tsx     # Authentication flow
├── MainNavigator.tsx     # Bottom tabs
├── HomeNavigator.tsx     # Home stack
├── MarketplaceNavigator.tsx  # Marketplace stack
├── WalletNavigator.tsx   # Wallet stack
├── AccountNavigator.tsx  # Account stack
└── index.ts              # Exports
```

## Integration with Redux

```typescript
// Check authentication state
const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);

// Navigate after successful login
dispatch(login(credentials)).then(() => {
  navigation.reset({
    index: 0,
    routes: [{ name: 'Main' }],
  });
});

// Navigate after logout
dispatch(logout()).then(() => {
  navigation.reset({
    index: 0,
    routes: [{ name: 'Auth' }],
  });
});
```

## Next Steps

Phase 3 will implement:
- Base UI components (Button, Input, Card, etc.)
- Screen placeholders will be replaced with actual implementations
- Custom headers with balance, notifications badge
- Loading states and error boundaries
- Navigation animations and transitions
