import React from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Heading, Text, Card, EmptyState, Loading, Badge } from '@/components';
import { spacing } from '@/theme/spacing';
import { colors } from '@/theme/colors';
import { useGetNotificationsQuery, useMarkAsReadMutation } from '@/store/api/notificationsApi';

const NotificationsScreen: React.FC = () => {
  const { data: notificationsData, isLoading, refetch, isFetching } = useGetNotificationsQuery({ page: 1, limit: 50 });
  const [markAsRead] = useMarkAsReadMutation();

  const notifications = notificationsData?.data || [];

  const handleNotificationPress = async (notification: any) => {
    if (!notification.isRead) {
      try {
        await markAsRead(notification._id).unwrap();
      } catch (error) {
        console.error('Failed to mark notification as read:', error);
      }
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'price_update':
        return { name: 'trending-up', color: colors.primary, bg: `${colors.primary}15` };
      case 'wallet_funded':
      case 'funding':
        return { name: 'wallet', color: colors.success, bg: `${colors.success}15` };
      case 'withdrawal':
      case 'withdrawal_approved':
        return { name: 'cash', color: colors.warning, bg: `${colors.warning}15` };
      case 'investment':
      case 'investment_created':
        return { name: 'trending-up', color: colors.primary, bg: `${colors.primary}15` };
      case 'investment_withdrawn':
      case 'investment_completed':
        return { name: 'checkmark-circle', color: colors.success, bg: `${colors.success}15` };
      case 'roi_payout':
        return { name: 'gift', color: colors.success, bg: `${colors.success}15` };
      default:
        return { name: 'notifications', color: colors.gray[600], bg: colors.gray[100] };
    }
  };

  const formatTimeAgo = (date: string) => {
    const now = new Date();
    const notifDate = new Date(date);
    const diffMs = now.getTime() - notifDate.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return notifDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  if (isLoading) {
    return <Loading />;
  }

  return (
    <Screen safeArea>
      <View style={styles.container}>
        <View style={styles.header}>
          <Heading level={3}>Notifications</Heading>
          {notifications.length > 0 && (
            <Text variant="caption" color={colors.gray[600]}>
              {notifications.filter((n: any) => !n.isRead).length} unread
            </Text>
          )}
        </View>

        {notifications.length === 0 ? (
          <EmptyState
            icon="notifications-outline"
            title="No Notifications"
            description="You're all caught up!"
          />
        ) : (
          <FlatList
            data={notifications}
            keyExtractor={(item) => item._id}
            renderItem={({ item }) => {
              const icon = getNotificationIcon(item.type);
              return (
                <TouchableOpacity
                  onPress={() => handleNotificationPress(item)}
                  activeOpacity={0.7}
                >
                  <Card
                    variant="outlined"
                    padding="md"
                    style={[
                      styles.notificationCard,
                      !item.isRead && styles.unreadCard,
                    ]}
                  >
                    <View style={styles.notificationContent}>
                      <View style={[styles.iconContainer, { backgroundColor: icon.bg }]}>
                        <Ionicons name={icon.name as any} size={24} color={icon.color} />
                      </View>

                      <View style={styles.textContent}>
                        <View style={styles.titleRow}>
                          <Text
                            variant="body"
                            weight="600"
                            color={colors.gray[900]}
                            style={styles.title}
                            numberOfLines={1}
                          >
                            {item.title}
                          </Text>
                          {!item.isRead && (
                            <View style={styles.unreadDot} />
                          )}
                        </View>

                        <Text
                          variant="body"
                          color={colors.gray[600]}
                          numberOfLines={2}
                          style={styles.message}
                        >
                          {item.message}
                        </Text>

                        <Text variant="caption" color={colors.gray[500]}>
                          {formatTimeAgo(item.createdAt)}
                        </Text>
                      </View>
                    </View>
                  </Card>
                </TouchableOpacity>
              );
            }}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
            refreshControl={
              <RefreshControl
                refreshing={isFetching}
                onRefresh={refetch}
                tintColor={colors.primary}
              />
            }
            contentContainerStyle={styles.listContent}
          />
        )}
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.gray[50],
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    backgroundColor: colors.white,
  },
  listContent: {
    padding: spacing.md,
  },
  notificationCard: {
    backgroundColor: colors.white,
  },
  unreadCard: {
    backgroundColor: `${colors.primary}05`,
    borderColor: `${colors.primary}30`,
  },
  notificationContent: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textContent: {
    flex: 1,
    gap: spacing.xs,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  title: {
    flex: 1,
  },
  message: {
    lineHeight: 20,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  separator: {
    height: spacing.sm,
  },
});

export default NotificationsScreen;
