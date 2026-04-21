import React from 'react';
import { View, StyleSheet, TouchableOpacity, Linking, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { AccountStackParamList } from '@/navigation/types';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { Screen, Heading, Text, Card, Divider } from '@/components';

type AboutNavigationProp = StackNavigationProp<AccountStackParamList, 'About'>;

const AboutScreen: React.FC = () => {
  const navigation = useNavigation<AboutNavigationProp>();

  const handleOpenLink = (url: string) => {
    Linking.openURL(url);
  };

  const renderInfoItem = (label: string, value: string) => (
    <View style={styles.infoItem}>
      <Text variant="caption" color={colors.gray[600]}>
        {label}
      </Text>
      <Text variant="body" weight="600" color={colors.gray[900]}>
        {value}
      </Text>
    </View>
  );

  const renderSocialItem = (
    icon: keyof typeof Ionicons.glyphMap,
    platform: string,
    handle: string,
    url: string
  ) => (
    <View>
      <TouchableOpacity
        style={styles.socialItem}
        onPress={() => handleOpenLink(url)}
      >
        <View style={styles.socialIcon}>
          <Ionicons name={icon} size={20} color={colors.primary} />
        </View>
        <View style={styles.socialContent}>
          <Text variant="body" weight="600" color={colors.gray[900]}>
            {platform}
          </Text>
          <Text variant="caption" color={colors.gray[600]}>
            {handle}
          </Text>
        </View>
        <Ionicons name="open-outline" size={16} color={colors.gray[400]} />
      </TouchableOpacity>
      <Divider spacing="xs" />
    </View>
  );

  return (
    <Screen safeArea scrollable>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color={colors.gray[900]} />
          </TouchableOpacity>
          <Heading level={3}>About Nestly</Heading>
          <View style={{ width: 24 }} />
        </View>

        {/* Logo & Name */}
        <Card variant="default" padding="xl">
          <View style={styles.logoSection}>
            <View style={styles.logoPlaceholder}>
              <Ionicons name="leaf" size={48} color={colors.primary} />
            </View>
            <Heading level={2}>Nestly</Heading>
            <Text variant="body" color={colors.gray[600]} align="center">
              Empowering Agricultural Investment
            </Text>
            <Text variant="caption" color={colors.gray[500]} align="center" style={styles.version}>
              Version 1.0.0 (Build 1)
            </Text>
          </View>
        </Card>

        {/* Mission */}
        <Card variant="outlined" padding="lg">
          <Heading level={4}>Our Mission</Heading>
          <Text variant="body" color={colors.gray[700]} style={styles.missionText}>
            To democratize agricultural investment and enable everyone to participate in Nigeria's growing agricultural economy while supporting sustainable farming practices.
          </Text>
        </Card>

        {/* App Info */}
        <Card variant="default">
          <View style={styles.sectionHeader}>
            <Text variant="label" color={colors.gray[700]}>
              App Information
            </Text>
          </View>
          {renderInfoItem('Version', '1.0.0')}
          <Divider spacing="xs" />
          {renderInfoItem('Build', '1')}
          <Divider spacing="xs" />
          {renderInfoItem('Platform', 'React Native')}
          <Divider spacing="xs" />
          {renderInfoItem('License', 'Proprietary')}
        </Card>

        {/* Company Info */}
        <Card variant="default">
          <View style={styles.sectionHeader}>
            <Text variant="label" color={colors.gray[700]}>
              Company Information
            </Text>
          </View>
          {renderInfoItem('Legal Name', 'Nestly Technologies Ltd')}
          <Divider spacing="xs" />
          {renderInfoItem('RC Number', 'RC1234567')}
          <Divider spacing="xs" />
          {renderInfoItem('Address', 'Lagos, Nigeria')}
          <Divider spacing="xs" />
          {renderInfoItem('Email', 'hello@nestly.com')}
        </Card>

        {/* Social Media */}
        <Card variant="default">
          <View style={styles.sectionHeader}>
            <Text variant="label" color={colors.gray[700]}>
              Connect With Us
            </Text>
          </View>
          {renderSocialItem(
            'logo-twitter',
            'Twitter',
            '@nestlyapp',
            'https://twitter.com/nestlyapp'
          )}
          {renderSocialItem(
            'logo-facebook',
            'Facebook',
            '/nestlyapp',
            'https://facebook.com/nestlyapp'
          )}
          {renderSocialItem(
            'logo-instagram',
            'Instagram',
            '@nestly.app',
            'https://instagram.com/nestly.app'
          )}
          {renderSocialItem(
            'logo-linkedin',
            'LinkedIn',
            '/company/nestly',
            'https://linkedin.com/company/nestly'
          )}
        </Card>

        {/* Legal */}
        <Card variant="outlined" padding="sm">
          <View style={styles.legalLinks}>
            <TouchableOpacity onPress={() => handleOpenLink('https://nestly.com/terms')}>
              <Text variant="caption" color={colors.primary} style={styles.legalLink}>
                Terms of Service
              </Text>
            </TouchableOpacity>
            <Text variant="caption" color={colors.gray[400]}>
              •
            </Text>
            <TouchableOpacity onPress={() => handleOpenLink('https://nestly.com/privacy')}>
              <Text variant="caption" color={colors.primary} style={styles.legalLink}>
                Privacy Policy
              </Text>
            </TouchableOpacity>
            <Text variant="caption" color={colors.gray[400]}>
              •
            </Text>
            <TouchableOpacity onPress={() => handleOpenLink('https://nestly.com/licenses')}>
              <Text variant="caption" color={colors.primary} style={styles.legalLink}>
                Licenses
              </Text>
            </TouchableOpacity>
          </View>
        </Card>

        {/* Copyright */}
        <Text variant="caption" color={colors.gray[500]} align="center" style={styles.copyright}>
          © 2024 Nestly Technologies Ltd.{'\n'}
          All rights reserved.
        </Text>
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
  logoSection: {
    alignItems: 'center',
    gap: spacing.md,
  },
  logoPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: `${colors.primary}15`,
    justifyContent: 'center',
    alignItems: 'center',
  },
  version: {
    marginTop: spacing.xs,
  },
  missionText: {
    marginTop: spacing.md,
    lineHeight: 22,
  },
  sectionHeader: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  infoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  socialItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  socialIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: `${colors.primary}15`,
    justifyContent: 'center',
    alignItems: 'center',
  },
  socialContent: {
    flex: 1,
    gap: spacing.xs,
  },
  legalLinks: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  legalLink: {
    textDecorationLine: 'underline',
  },
  copyright: {
    marginVertical: spacing.md,
  },
});

export default AboutScreen;
