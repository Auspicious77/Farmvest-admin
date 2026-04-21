import React, { useRef } from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView, Alert, Platform, Share } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import type { RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { captureRef } from 'react-native-view-shot';
import { WalletStackParamList } from '@/navigation/types';
import { useGetTransactionQuery } from '@/store/api/walletApi';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { Screen, Heading, Text, Card, Loading, Badge, Divider } from '@/components';
import { Transaction } from '@/types/wallet.types';

type TransactionDetailsNavigationProp = StackNavigationProp<WalletStackParamList, 'TransactionDetails'>;
type TransactionDetailsRouteProp = RouteProp<WalletStackParamList, 'TransactionDetails'>;

const TransactionDetailsScreen: React.FC = () => {
  const navigation = useNavigation<TransactionDetailsNavigationProp>();
  const route = useRoute<TransactionDetailsRouteProp>();
  const { transactionId } = route.params;
  const receiptRef = useRef<View>(null);

  const { data: transaction, isLoading, error } = useGetTransactionQuery(transactionId);

  const captureReceipt = async () => {
    try {
      if (!receiptRef.current) return null;

      const uri = await captureRef(receiptRef.current, {
        format: 'png',
        quality: 1,
      });

      return uri;
    } catch (error) {
      console.error('Error capturing receipt:', error);
      Alert.alert('Error', 'Failed to capture receipt');
      return null;
    }
  };

  const shareAsImage = async () => {
    try {
      const uri = await captureReceipt();
      if (!uri) return;

      if (Platform.OS === 'ios' || Platform.OS === 'android') {
        await Sharing.shareAsync(uri, {
          mimeType: 'image/png',
          dialogTitle: 'Share Receipt',
        });
      }
    } catch (error) {
      console.error('Error sharing image:', error);
      Alert.alert('Error', 'Failed to share receipt');
    }
  };

  const downloadReceipt = async () => {
    try {
      const uri = await captureReceipt();
      if (!uri) return;

      const fileName = `receipt_${transaction?.reference}.png`;
      
      if (Platform.OS === 'ios') {
        await Sharing.shareAsync(uri, {
          mimeType: 'image/png',
          dialogTitle: 'Save Receipt',
        });
      } else {
        const downloadPath = `${FileSystem.documentDirectory}${fileName}`;
        await FileSystem.copyAsync({
          from: uri,
          to: downloadPath,
        });
        
        Alert.alert('Success', 'Receipt saved to device');
      }
    } catch (error) {
      console.error('Error downloading receipt:', error);
      Alert.alert('Error', 'Failed to download receipt');
    }
  };

  if (isLoading) {
    return <Loading />;
  }

  if (!transaction) {
    return (
      <Screen safeArea>
        <View style={styles.container}>
          <Card variant="outlined" padding="xl">
            <Text variant="body" color={colors.gray[600]} align="center">
              Transaction not found
            </Text>
          </Card>
        </View>
      </Screen>
    );
  }

  const getStatusColor = () => {
    switch (transaction.status) {
      case 'successful':
        return colors.success;
      case 'pending':
        return colors.warning;
      case 'failed':
        return colors.error;
      default:
        return colors.gray[500];
    }
  };

  const getTypeIcon = () => {
    switch (transaction.type) {
      case 'funding':
        return { name: 'arrow-down-circle', color: colors.success, bg: `${colors.success}15` };
      case 'withdrawal':
        return { name: 'arrow-up-circle', color: colors.error, bg: `${colors.error}15` };
      case 'investment':
        return { name: 'trending-up', color: colors.primary, bg: `${colors.primary}15` };
      case 'roi_payout':
        return { name: 'wallet', color: colors.success, bg: `${colors.success}15` };
      default:
        return { name: 'swap-horizontal', color: colors.gray[500], bg: colors.gray[100] };
    }
  };

  const getTransactionTitle = (type: Transaction['type']) => {
    switch (type) {
      case 'funding':
        return 'Wallet Funding';
      case 'withdrawal':
        return 'Wallet Withdrawal';
      case 'investment':
        return 'Investment Purchase';
      case 'roi_payout':
        return 'Investment Returns';
      default:
        return 'Transaction';
    }
  };

  const icon = getTypeIcon();
  const isDebit = transaction.type === 'withdrawal' || transaction.type === 'investment';

  const renderDetailRow = (label: string, value: string, isHighlighted?: boolean) => (
    <View style={styles.detailRow}>
      <Text variant="body" color={colors.gray[600]}>{label}</Text>
      <Text
        variant="body"
        weight={isHighlighted ? '600' : '400'}
        color={isHighlighted ? colors.gray[900] : colors.gray[700]}
        style={{maxWidth: '60%', textAlign: 'right'}}
      >
        {value}
      </Text>
    </View>
  );

  return (
    <Screen safeArea>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.container}>
          {/* Receipt Container - This will be captured */}
          <View ref={receiptRef} style={styles.receiptContainer} collapsable={false}>
            {/* Status Header */}
            <View style={styles.statusHeader}>
              <View style={[styles.iconCircle, { backgroundColor: icon.bg }]}>
                <Ionicons name={icon.name as any} size={48} color={icon.color} />
              </View>
              
              <Heading level={3} style={styles.statusTitle}>
                {getTransactionTitle(transaction.type)}
              </Heading>
              
              <Text variant="body" color={colors.gray[600]} style={styles.amountLabel}>
                Amount {isDebit ? 'Sent' : 'Received'}
              </Text>
              
              <Text style={styles.amount}>
                {isDebit ? '-' : '+'}₦{transaction.amount.toLocaleString()}
              </Text>
              
              <Badge 
                text={transaction.status === 'successful' ? 'Successful' : 
                      transaction.status === 'pending' ? 'Pending' :
                      transaction.status === 'failed' ? 'Failed' : 'Cancelled'}
                variant={transaction.status === 'successful' ? 'success' : 
                        transaction.status === 'pending' ? 'warning' : 'error'}
                style={styles.statusBadge}
              />
            </View>

            {/* Transaction Details */}
            <Card variant="default" padding="lg" style={styles.detailsCard}>
              <Heading level={4} style={styles.sectionTitle}>Transaction Details</Heading>
              
              {renderDetailRow('Reference', transaction.reference, true)}
              {renderDetailRow('Type', getTransactionTitle(transaction.type))}
              {renderDetailRow('Status', transaction.status === 'successful' ? 'Successful' : 
                                        transaction.status === 'pending' ? 'Pending' : 
                                        transaction.status === 'failed' ? 'Failed' : 'Cancelled')}
              {renderDetailRow('Date & Time', 
                new Date(transaction.createdAt).toLocaleDateString('en-US', {
                  month: 'short', day: 'numeric', year: 'numeric',
                }) + ' at ' + new Date(transaction.createdAt).toLocaleTimeString('en-US', {
                  hour: '2-digit', minute: '2-digit',
                })
              )}

              {transaction.completedAt && renderDetailRow('Completed At',
                new Date(transaction.completedAt).toLocaleDateString('en-US', {
                  month: 'short', day: 'numeric', year: 'numeric',
                }) + ' at ' + new Date(transaction.completedAt).toLocaleTimeString('en-US', {
                  hour: '2-digit', minute: '2-digit',
                })
              )}

              {renderDetailRow('Payment Method',
                transaction.paymentMethod === 'bank_transfer' ? 'Bank Transfer' :
                transaction.paymentMethod === 'paystack' ? 'Paystack' :
                transaction.paymentMethod === 'palmpay' ? 'PalmPay' : transaction.paymentMethod
              )}

              {transaction.paymentProvider && renderDetailRow('Provider', transaction.paymentProvider)}
              {transaction.description && renderDetailRow('Description', transaction.description)}

              {transaction.destinationAccount && (
                <>
                  <View style={styles.divider} />
                  <Heading level={4} style={styles.sectionTitle}>Destination Account</Heading>
                  {renderDetailRow('Account Name', transaction.destinationAccount.accountName)}
                  {renderDetailRow('Account Number', transaction.destinationAccount.accountNumber)}
                  {renderDetailRow('Bank', transaction.destinationAccount.bankName)}
                </>
              )}
            </Card>

            {/* Footer */}
            <View style={styles.receiptFooter}>
              <Text variant="caption" color={colors.gray[500]} align="center">
                FarmInvest Transaction Receipt
              </Text>
              <Text variant="small" color={colors.gray[400]} align="center">
                This is an official receipt of your transaction
              </Text>
            </View>
          </View>

          {/* Action Buttons */}
          <View style={styles.actionsContainer}>
            <TouchableOpacity style={styles.actionButton} onPress={shareAsImage}>
              <Ionicons name="share-social-outline" size={20} color={colors.primary} />
              <Text variant="body" weight="600" color={colors.primary}>
                Share Receipt
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionButton} onPress={downloadReceipt}>
              <Ionicons name="download-outline" size={20} color={colors.primary} />
              <Text variant="body" weight="600" color={colors.primary}>
                Download
              </Text>
            </TouchableOpacity>
          </View>

          {/* Help Section */}
          <Card variant="outlined" padding="lg" style={styles.helpCard}>
            <View style={styles.helpHeader}>
              <Ionicons name="help-circle-outline" size={24} color={colors.primary} />
              <Heading level={4}>Need Help?</Heading>
            </View>
            <Text variant="body" color={colors.gray[600]} style={styles.helpText}>
              If you have any questions about this transaction, please contact our support team.
            </Text>
            <TouchableOpacity style={styles.supportButton}>
              <Text variant="body" weight="600" color={colors.primary}>
                Contact Support
              </Text>
              <Ionicons name="chevron-forward" size={20} color={colors.primary} />
            </TouchableOpacity>
          </Card>
        </View>
      </ScrollView>
    </Screen>
  );
};

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
    backgroundColor: colors.gray[50],
  },
  container: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
  },
  receiptContainer: {
    backgroundColor: colors.white,
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  statusHeader: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.gray[50],
    borderBottomWidth: 1,
    borderBottomColor: colors.gray[200],
  },
  iconCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  statusTitle: {
    marginBottom: spacing.xs,
  },
  amountLabel: {
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
  },
  amount: {
    fontSize: 36,
    fontFamily: 'DMSans-Bold',
    color: colors.gray[900],
    marginBottom: spacing.md,
  },
  statusBadge: {
    marginTop: spacing.xs,
  },
  detailsCard: {
    margin: spacing.lg,
    marginBottom: spacing.md,
  },
  sectionTitle: {
    marginBottom: spacing.md,
    color: colors.gray[900],
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: spacing.sm,
  },
  divider: {
    height: 1,
    backgroundColor: colors.gray[200],
    marginVertical: spacing.md,
  },
  receiptFooter: {
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.gray[200],
    gap: spacing.xs,
  },
  actionsContainer: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    backgroundColor: colors.white,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.primary,
    elevation: 1,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  helpCard: {
    marginTop: spacing.lg,
  },
  helpHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  helpText: {
    marginBottom: spacing.md,
    lineHeight: 20,
  },
  supportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    backgroundColor: `${colors.primary}10`,
    borderRadius: 8,
  },
});

export default TransactionDetailsScreen;
