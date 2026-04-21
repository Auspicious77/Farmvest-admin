import React from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { Screen, Heading, Text, Card } from '@/components';

interface ServiceItem {
  id: string;
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  bgColor: string;
  description: string;
}

const services: ServiceItem[] = [
  {
    id: 'airtime',
    title: 'Airtime',
    icon: 'phone-portrait-outline',
    color: '#10B981',
    bgColor: 'rgba(16, 185, 129, 0.1)',
    description: 'Buy airtime for all networks',
  },
  {
    id: 'data',
    title: 'Data Bundle',
    icon: 'wifi-outline',
    color: '#3B82F6',
    bgColor: 'rgba(59, 130, 246, 0.1)',
    description: 'Purchase data plans',
  },
  {
    id: 'electricity',
    title: 'Electricity',
    icon: 'flash-outline',
    color: '#F59E0B',
    bgColor: 'rgba(245, 158, 11, 0.1)',
    description: 'Pay electricity bills',
  },
  {
    id: 'tv',
    title: 'TV Cable',
    icon: 'tv-outline',
    color: '#8B5CF6',
    bgColor: 'rgba(139, 92, 246, 0.1)',
    description: 'Subscribe to TV services',
  },
  {
    id: 'internet',
    title: 'Internet',
    icon: 'globe-outline',
    color: '#EC4899',
    bgColor: 'rgba(236, 72, 153, 0.1)',
    description: 'Pay internet bills',
  },
  {
    id: 'water',
    title: 'Water Bill',
    icon: 'water-outline',
    color: '#06B6D4',
    bgColor: 'rgba(6, 182, 212, 0.1)',
    description: 'Pay water bills',
  },
  {
    id: 'education',
    title: 'Education',
    icon: 'school-outline',
    color: '#EF4444',
    bgColor: 'rgba(239, 68, 68, 0.1)',
    description: 'Pay school fees',
  },
  {
    id: 'betting',
    title: 'Betting',
    icon: 'football-outline',
    color: '#14B8A6',
    bgColor: 'rgba(20, 184, 166, 0.1)',
    description: 'Fund betting accounts',
  },
];

const MoreServicesScreen: React.FC = () => {
  const navigation = useNavigation();

  const handleServicePress = (service: ServiceItem) => {
    // Since all services are coming soon, we don't navigate anywhere
    // You can add Alert or Toast notification here if needed
  };

  return (
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <Heading level={2}>Bill Payments</Heading>
            <Text variant="body" color={colors.gray[600]} style={styles.subtitle}>
              Pay your bills conveniently and securely
            </Text>
          </View>

          {/* Services Grid */}
          <View style={styles.grid}>
            {services.map((service, index) => (
              <TouchableOpacity
                key={service.id}
                style={styles.serviceCard}
                onPress={() => handleServicePress(service)}
                activeOpacity={0.7}
              >
                <View style={[styles.iconContainer, { backgroundColor: service.bgColor }]}>
                  <Ionicons name={service.icon} size={32} color={service.color} />
                </View>
                
                <View style={styles.serviceContent}>
                  <Text variant="body" weight="600" color={colors.gray[900]}>
                    {service.title}
                  </Text>
                  <Text variant="small" color={colors.gray[500]} numberOfLines={1}>
                    {service.description}
                  </Text>
                </View>

                {/* Coming Soon Badge */}
                <View style={styles.comingSoonBadge}>
                  <Text variant="small" weight="600" color={colors.primary} style={styles.badgeText}>
                    SOON
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>

          {/* Info Card */}
          <Card variant="outlined" padding="lg" style={styles.infoCard}>
            <View style={styles.infoHeader}>
              <Ionicons name="information-circle-outline" size={24} color={colors.primary} />
              <Heading level={4}>Coming Soon!</Heading>
            </View>
            <Text variant="body" color={colors.gray[600]} style={styles.infoText}>
              We're working hard to bring you convenient bill payment services. Stay tuned for exciting updates!
            </Text>
          </Card>
        </View>
      </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
    backgroundColor: colors.gray[50],
  },
  container: {
    padding: spacing.lg,
    paddingBottom: spacing.xl,
  },
  header: {
    marginBottom: spacing.xl,
  },
  subtitle: {
    marginTop: spacing.xs,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -spacing.xs,
    marginBottom: spacing.lg,
  },
  serviceCard: {
    width: '48%',
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: spacing.md,
    marginHorizontal: '1%',
    marginBottom: spacing.md,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    position: 'relative',
    minHeight: 140,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  serviceContent: {
    flex: 1,
    gap: spacing.xs,
  },
  comingSoonBadge: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    backgroundColor: `${colors.primary}15`,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: 8,
  },
  badgeText: {
    fontSize: 10,
    letterSpacing: 0.5,
  },
  infoCard: {
    marginTop: spacing.md,
  },
  infoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  infoText: {
    lineHeight: 20,
  },
});

export default MoreServicesScreen;
