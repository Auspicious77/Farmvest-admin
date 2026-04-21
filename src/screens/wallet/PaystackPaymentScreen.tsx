import React, { useState, useRef } from 'react';
import { View, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { WebView, WebViewNavigation } from 'react-native-webview';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { WalletStackParamList } from '@/navigation/types';
import { colors } from '@/theme/colors';
import { Screen, Button, Text } from '@/components';
import { useVerifyPaymentMutation } from '@/store/api/walletApi';

type PaystackPaymentNavigationProp = StackNavigationProp<
  WalletStackParamList,
  'PaystackPayment'
>;
type PaystackPaymentRouteProp = RouteProp<WalletStackParamList, 'PaystackPayment'>;

const PaystackPaymentScreen: React.FC = () => {
  const navigation = useNavigation<PaystackPaymentNavigationProp>();
  const route = useRoute<PaystackPaymentRouteProp>();
  const { authorizationUrl, reference } = route.params;

  const [loading, setLoading] = useState(true);
  const [paymentCompleted, setPaymentCompleted] = useState(false);
  const [timeOnPage, setTimeOnPage] = useState(0);
  const [verifyPayment, { isLoading: verifying }] = useVerifyPaymentMutation();
  const webViewRef = useRef<WebView>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Auto-detect if user has been on the page for a while (likely payment completed)
  React.useEffect(() => {
    if (!loading && !paymentCompleted) {
      const interval = setInterval(() => {
        setTimeOnPage((prev) => {
          const newTime = prev + 1;
          // After 30 seconds on the page, assume payment might be complete
          if (newTime >= 30 && !paymentCompleted) {
            setPaymentCompleted(true);
          }
          return newTime;
        });
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [loading, paymentCompleted]);

  const handleNavigationStateChange = async (navState: WebViewNavigation) => {
    const { url } = navState;
    
    console.log('WebView URL changed:', url);
    
    // Check if payment was successful (callback URL or close after success)
    if (
      url.includes('payment-callback') || 
      url.includes('trxref') || 
      url.includes('reference') ||
      url.includes('checkout/success') ||
      url.includes('transaction/success')
    ) {
      try {
        setLoading(true);
        const result = await verifyPayment({ reference }).unwrap();
        
        Alert.alert(
          'Payment Successful',
          `Your wallet has been funded with ₦${result.amount.toLocaleString()}`,
          [
            {
              text: 'OK',
              onPress: () => navigation.navigate('Wallet'),
            },
          ]
        );
      } catch (error: any) {
        console.error('Payment verification error:', error);
        Alert.alert(
          'Payment Verification Failed',
          error?.data?.message || 'Failed to verify payment. Please contact support.',
          [
            {
              text: 'OK',
              onPress: () => navigation.goBack(),
            },
          ]
        );
      }
    }

    // Detect if user is on success page (Paystack shows "Transaction Successful")
    if (url.includes('checkout.paystack.com') && !loading) {
      // Check if we've been on the page for a while - likely completed
      setPaymentCompleted(true);
    }

    // Check if payment was cancelled
    if (url.includes('cancel') || url.includes('close')) {
      Alert.alert(
        'Payment Cancelled',
        'You cancelled the payment process',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    }
  };

  const handleManualVerify = async () => {
    try {
      console.log('Manually verifying payment:', reference);
      const result = await verifyPayment({ reference }).unwrap();
      
      console.log('Verification result:', result);
      
      Alert.alert(
        'Payment Verified! 🎉',
        `Your wallet has been funded with ₦${result.amount.toLocaleString()}\n\nNew balance: ₦${(result as any).newBalance?.toLocaleString() || 'Updating...'}`,
        [
          {
            text: 'View Wallet',
            onPress: () => navigation.navigate('Wallet'),
          },
        ]
      );
    } catch (error: any) {
      console.error('Payment verification error:', error);
      
      const errorMessage = error?.data?.message || error?.message || 'Unknown error occurred';
      
      // Check if payment is pending/not completed
      if (errorMessage.includes('pending') || errorMessage.includes('not successful')) {
        Alert.alert(
          'Payment Not Complete',
          "Please complete the payment on Paystack first, then tap the verify button again.\n\nIf you've already paid, please wait a moment and try again.",
          [
            { text: 'OK' }
          ]
        );
      } else if (errorMessage.includes('not found')) {
        Alert.alert(
          'Transaction Not Found',
          'Unable to find this payment. Please go back and try funding again.\n\nIf the problem persists, contact support.',
          [
            { text: 'Go Back', onPress: () => navigation.goBack() }
          ]
        );
      } else {
        Alert.alert(
          'Verification Failed',
          `${errorMessage}\n\nPlease try again or contact support if the issue persists.`,
          [{ text: 'OK' }]
        );
      }
    }
  };

  const handleCancel = () => {
    Alert.alert(
      'Cancel Payment',
      'Are you sure you want to cancel this payment?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes',
          style: 'destructive',
          onPress: () => navigation.goBack(),
        },
      ]
    );
  };

  return (
    <Screen safeArea>
      <View style={styles.container}>
        {loading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={colors.primary[600]} />
            <Text variant="body" style={styles.loadingText}>
              Loading payment page...
            </Text>
          </View>
        )}

        <WebView
          ref={webViewRef}
          source={{ uri: authorizationUrl }}
          onNavigationStateChange={handleNavigationStateChange}
          onLoadStart={() => setLoading(true)}
          onLoadEnd={() => setLoading(false)}
          style={styles.webview}
          javaScriptEnabled
          domStorageEnabled
          startInLoadingState
          scalesPageToFit
        />

        {!verifying && (
          <View style={styles.footer}>
            {paymentCompleted && (
              <Button
                title="I've Completed Payment - Verify Now"
                variant="primary"
                onPress={handleManualVerify}
                fullWidth
                style={styles.verifyButton}
              />
            )}
            <Button
              title="Cancel Payment"
              variant="outline"
              onPress={handleCancel}
              fullWidth
            />
          </View>
        )}

        {verifying && (
          <View style={styles.verifyingContainer}>
            <ActivityIndicator size="large" color={colors.primary[600]} />
            <Text variant="body" style={styles.loadingText}>
              Verifying payment...
            </Text>
          </View>
        )}
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  webview: {
    flex: 1,
  },
  loadingContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.white,
    zIndex: 999,
  },
  loadingText: {
    marginTop: 16,
    color: colors.gray[600],
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: colors.gray[200],
    backgroundColor: colors.white,
    gap: 12,
  },
  verifyButton: {
    marginBottom: 8,
  },
  verifyingContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    zIndex: 1000,
  },
});

export default PaystackPaymentScreen;
