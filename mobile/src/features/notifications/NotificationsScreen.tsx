import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from 'react-native';

import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import {
  useGetNotificationsQuery,
  useMarkAllNotificationsAsReadMutation,
  useMarkNotificationAsReadMutation,
} from '../../core/api/apiSlice';

import { getErrorMessage } from '../../core/api/apiError';

import type { Notification } from '../../shared/types/models';

import type { AppStackParamList } from '../../app/navigation/RootNavigator';

import { styles } from './NotificationsScreen.styles';

type Props = NativeStackScreenProps<
  AppStackParamList,
  'Notifications'
>;

export function NotificationsScreen({ navigation }: Props) {
  const {
    data: notifications,
    error,
    isLoading,
    isFetching,
    refetch,
  } = useGetNotificationsQuery();

  const [markAsRead] = useMarkNotificationAsReadMutation();
  const [markAllAsRead, { isLoading: markingAll }] =
    useMarkAllNotificationsAsReadMutation();

  const handleNotificationPress = async (
    notification: Notification,
  ) => {
    if (!notification.isRead) {
      await markAsRead(notification.id).unwrap();
    }

    if (notification.ticketId) {
      navigation.navigate('TicketDetail', {
        ticketId: notification.ticketId,
      });
    }
  };

  if (isLoading) {
    return <ActivityIndicator style={styles.loading} />;
  }

  if (error) {
    return (
      <Text style={styles.error}>
        {getErrorMessage(
          error as Parameters<typeof getErrorMessage>[0],
        )}
      </Text>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={isFetching}
          onRefresh={() => void refetch()}
        />
      }
    >
      <View style={styles.header}>
        <Text style={styles.title}>Notifications</Text>

        {notifications?.some(
          (notification) => !notification.isRead,
        ) && (
          <Pressable
            disabled={markingAll}
            onPress={() => void markAllAsRead()}
          >
            <Text style={styles.markAll}>
              {markingAll ? 'Marking...' : 'Mark all as read'}
            </Text>
          </Pressable>
        )}
      </View>

      {!notifications || notifications.length === 0 ? (
        <Text style={styles.empty}>
          You have no notifications.
        </Text>
      ) : (
        notifications.map((notification) => (
          <Pressable
            key={notification.id}
            style={[
              styles.notification,
              !notification.isRead &&
                styles.unreadNotification,
            ]}
            onPress={() =>
              void handleNotificationPress(notification)
            }
          >
            <View style={styles.notificationHeader}>
              <Text style={styles.notificationTitle}>
                {notification.title}
              </Text>

              {!notification.isRead && (
                <View style={styles.unreadDot} />
              )}
            </View>

            <Text style={styles.message}>
              {notification.message}
            </Text>

            <Text style={styles.date}>
              {new Date(
                notification.createdAt,
              ).toLocaleString()}
            </Text>
          </Pressable>
        ))
      )}
    </ScrollView>
  );
}