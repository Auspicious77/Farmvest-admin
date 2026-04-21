import React, { useState } from 'react';
import { View, StyleSheet, FlatList, RefreshControl, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { HomeStackParamList } from '@/navigation/types';
import { Screen, Heading, EmptyState, Loading, InvestmentCard, Text } from '@/components';
import { spacing } from '@/theme/spacing';
import { useGetInvestmentsQuery } from '@/store/api/investmentsApi';
import { colors } from '@/theme/colors';

type AllInvestmentsNavigationProp = StackNavigationProp<HomeStackParamList, 'AllInvestments'>;

type FilterStatus = 'all' | 'active' | 'completed' | 'withdrawn';

const AllInvestmentsScreen: React.FC = () => {
  const navigation = useNavigation<AllInvestmentsNavigationProp>();
  const [filter, setFilter] = useState<FilterStatus>('all');
  const [page, setPage] = useState(1);

  const { data, isLoading, refetch, isFetching } = useGetInvestmentsQuery({
    page,
    limit: 20,
    ...(filter !== 'all' && { status: filter as any }),
  });

  const investments = data?.data?.investments || [];

  const handleInvestmentPress = (investmentId: string) => {
    navigation.navigate('InvestmentDetails', { investmentId });
  };

  const renderFilter = (status: FilterStatus, label: string) => (
    <TouchableOpacity
      style={[
        styles.filterButton,
        filter === status && styles.filterButtonActive,
      ]}
      onPress={() => setFilter(status)}
    >
      <Text
        variant="caption"
        weight="semibold"
        color={filter === status ? colors.white : colors.gray[600]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );

  if (isLoading && !isFetching) {
    return <Loading />;
  }

  return (

      <View style={styles.container}>
        {/* <Heading level={3} style={styles.title}>All Investments</Heading> */}
        
        {/* Filter Tabs */}
        <View style={styles.filterContainer}>
          {renderFilter('all', 'All')}
          {renderFilter('active', 'Active')}
          {renderFilter('completed', 'Completed')}
          {renderFilter('withdrawn', 'Withdrawn')}
        </View>

        {/* Investments List */}
        <FlatList
          data={investments}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => (
            <InvestmentCard
              investment={item}
              onPress={() => handleInvestmentPress(item._id)}
            />
          )}
          ListEmptyComponent={
            <EmptyState
              icon="briefcase-outline"
              title="No Investments"
              description={`You don't have any ${filter !== 'all' ? filter : ''} investments yet`}
            />
          }
          refreshControl={
            <RefreshControl
              refreshing={isFetching}
              onRefresh={refetch}
              tintColor={colors.primary}
            />
          }
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  title: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    gap: spacing.md,
  },
  filterButton: {
    paddingHorizontal: spacing.md*1.2,
    paddingVertical: spacing.sm*1.5,
    borderRadius: 22,
    backgroundColor: colors.gray[100],
  },
  filterButtonActive: {
    backgroundColor: colors.primary,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
});

export default AllInvestmentsScreen;
