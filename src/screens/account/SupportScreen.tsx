import React from 'react';
import { View, StyleSheet, TouchableOpacity, Linking, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { AccountStackParamList } from '@/navigation/types';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { Screen, Heading, Text, Card, Divider } from '@/components';

type SupportNavigationProp = StackNavigationProp<AccountStackParamList, 'Support'>;

const SupportScreen: React.FC = () => {
  const navigation = useNavigation<SupportNavigationProp>();

  const handleContactSupport = (method: 'email' | 'phone' | 'whatsapp') => {
    switch (method) {
      case 'email':
        Linking.openURL('mailto:support@nestly.com');
        break;
      case 'phone':
        Linking.openURL('tel:+2348012345678');
        break;
      case 'whatsapp':
        Linking.openURL('whatsapp://send?phone=2348012345678');
        break;
    }
  };

  const renderContactItem = (
    icon: keyof typeof Ionicons.glyphMap,
    title: string,
    description: string,
    onPress: () => void
  ) => (
    <View>
      <TouchableOpacity style={styles.contactItem} onPress={onPress}>
        <View style={styles.contactIcon}>
          <Ionicons name={icon} size={24} color={colors.primary} />
        </View>
        <View style={styles.contactContent}>
          <Text variant="body" weight="600" color={colors.gray[900]}>
            {title}
          </Text>
          <Text variant="caption" color={colors.gray[600]}>
            {description}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.gray[400]} />
      </TouchableOpacity>
      <Divider spacing="xs" />
    </View>
  );

  const renderFAQItem = (question: string, answer: string) => (
    <TouchableOpacity
      style={styles.faqItem}
      onPress={() => Alert.alert(question, answer)}
    >
      <View style={styles.faqIcon}>
        <Ionicons name="help-circle-outline" size={20} color={colors.info} />
      </View>
      <View style={styles.faqContent}>
        <Text variant="body" weight="600" color={colors.gray[900]}>
          {question}
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={16} color={colors.gray[400]} />
    </TouchableOpacity>
  );

  return (
    <Screen safeArea scrollable>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color={colors.gray[900]} />
          </TouchableOpacity>
          <Heading level={3}>Help & Support</Heading>
          <View style={{ width: 24 }} />
        </View>

        {/* Contact Us */}
        <Card variant="default">
          <View style={styles.sectionHeader}>
            <Text variant="label" color={colors.gray[700]}>
              Contact Us
            </Text>
          </View>
          {renderContactItem(
            'mail',
            'Email Support',
            'support@nestly.com',
            () => handleContactSupport('email')
          )}
          {renderContactItem(
            'call',
            'Phone Support',
            '+234 801 234 5678',
            () => handleContactSupport('phone')
          )}
          {renderContactItem(
            'logo-whatsapp',
            'WhatsApp Support',
            'Chat with us on WhatsApp',
            () => handleContactSupport('whatsapp')
          )}
        </Card>

        {/* FAQ */}
        <Card variant="default">
          <View style={styles.sectionHeader}>
            <Text variant="label" color={colors.gray[700]}>
              Frequently Asked Questions
            </Text>
          </View>
          {renderFAQItem(
            'How do I invest?',
            'Browse available investment opportunities in the Marketplace, select one that interests you, and follow the prompts to invest.'
          )}
          {renderFAQItem(
            'When will I get returns?',
            'Returns are paid at the end of the investment duration as specified in each opportunity. You will be notified when returns are ready.'
          )}
          {renderFAQItem(
            'How do I withdraw funds?',
            'Go to Wallet > Withdraw Funds, enter the amount and your PIN, then confirm. Withdrawals are processed within 24 hours.'
          )}
          {renderFAQItem(
            'What is KYC verification?',
            'KYC (Know Your Customer) verification confirms your identity using your BVN or NIN. It unlocks higher transaction limits and premium features.'
          )}
          {renderFAQItem(
            'Are my funds safe?',
            'Yes! We use bank-level security, encryption, and partner with regulated financial institutions to keep your funds secure.'
          )}
        </Card>

        {/* Resources */}
        <Card variant="default">
          <View style={styles.sectionHeader}>
            <Text variant="label" color={colors.gray[700]}>
              Resources
            </Text>
          </View>
          <TouchableOpacity style={styles.resourceItem}>
            <Ionicons name="document-text-outline" size={20} color={colors.primary} />
            <Text variant="body" color={colors.gray[900]} style={styles.resourceText}>
              Terms of Service
            </Text>
            <Ionicons name="open-outline" size={16} color={colors.gray[400]} />
          </TouchableOpacity>
          <Divider spacing="xs" />
          <TouchableOpacity style={styles.resourceItem}>
            <Ionicons name="shield-checkmark-outline" size={20} color={colors.primary} />
            <Text variant="body" color={colors.gray[900]} style={styles.resourceText}>
              Privacy Policy
            </Text>
            <Ionicons name="open-outline" size={16} color={colors.gray[400]} />
          </TouchableOpacity>
          <Divider spacing="xs" />
          <TouchableOpacity style={styles.resourceItem}>
            <Ionicons name="book-outline" size={20} color={colors.primary} />
            <Text variant="body" color={colors.gray[900]} style={styles.resourceText}>
              Investment Guide
            </Text>
            <Ionicons name="open-outline" size={16} color={colors.gray[400]} />
          </TouchableOpacity>
        </Card>

        {/* App Info */}
        <Card variant="outlined" padding="sm">
          <View style={styles.appInfo}>
            <Text variant="caption" color={colors.gray[600]} align="center">
              Nestly v1.0.0{'\n'}
              Available 24/7 - We're here to help!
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
  sectionHeader: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  contactIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: `${colors.primary}15`,
    justifyContent: 'center',
    alignItems: 'center',
  },
  contactContent: {
    flex: 1,
    gap: spacing.xs,
  },
  faqItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  faqIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: `${colors.info}15`,
    justifyContent: 'center',
    alignItems: 'center',
  },
  faqContent: {
    flex: 1,
  },
  resourceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  resourceText: {
    flex: 1,
  },
  appInfo: {
    paddingVertical: spacing.sm,
  },
});

export default SupportScreen;
