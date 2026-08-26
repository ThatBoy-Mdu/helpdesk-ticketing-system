import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from 'react-native';

import type { AppStackParamList } from '../../app/navigation/RootNavigator';

import { getErrorMessage } from '../../core/api/apiError';
import {
  useGetDashboardStatsQuery,
  useGetUnreadNotificationCountQuery,
} from '../../core/api/apiSlice';

import { useAppSelector } from '../../app/store';

import { styles } from './DashboardScreen.styles';

export function DashboardScreen() {
  const currentUser = useAppSelector((state) => state.auth.user);

  const navigation =
    useNavigation<NativeStackNavigationProp<AppStackParamList>>();

  const {
    data,
    error,
    isLoading,
    isFetching,
    refetch,
  } = useGetDashboardStatsQuery();

  const { data: unreadCount = 0 } =
    useGetUnreadNotificationCountQuery();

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
      <Text style={styles.title}>Dashboard</Text>

      <Text style={styles.subtitle}>
        {currentUser
          ? `${currentUser.firstName} ${currentUser.lastName}`
          : ''}
        {' · '}
        {currentUser?.role}
      </Text>

      <Pressable
        style={styles.notificationButton}
        onPress={() => navigation.navigate('Notifications')}
      >
        <Text style={styles.notificationButtonText}>
          Notifications
          {unreadCount > 0 ? ` (${unreadCount})` : ''}
        </Text>
      </Pressable>

      {isLoading ? (
        <ActivityIndicator style={styles.loading} />
      ) : error || !data ? (
        <Text style={styles.error}>
          {getErrorMessage(
            error as Parameters<typeof getErrorMessage>[0],
          )}
        </Text>
      ) : (
        <View style={styles.tiles}>
          <Tile
            label="Total Tickets"
            value={data.totalTickets}
          />

          <Tile
            label="Open"
            value={data.openTickets}
          />

          <Tile
            label="Assigned"
            value={data.assignedTickets}
          />

          <Tile
            label="In Progress"
            value={data.inProgressTickets}
          />

          <Tile
            label="On Hold"
            value={data.onHoldTickets}
          />

          <Tile
            label="Resolved"
            value={data.resolvedTickets}
          />

          <Tile
            label="Closed"
            value={data.closedTickets}
          />

          <Tile
            label="Rejected"
            value={data.rejectedTickets}
          />

          <Tile
            label="Unassigned"
            value={data.unassignedTickets}
            warn
          />

          <Tile
            label="High Priority"
            value={data.highPriorityTickets}
            warn
          />

          <Tile
            label="Critical Priority"
            value={data.criticalPriorityTickets}
            warn
          />
        </View>
      )}
    </ScrollView>
  );
}

function Tile({
  label,
  value,
  warn,
}: {
  label: string;
  value: number;
  warn?: boolean;
}) {
  return (
    <View style={styles.tile}>
      <Text
        style={[
          styles.tileValue,
          warn && styles.tileValueWarn,
        ]}
      >
        {value}
      </Text>

      <Text style={styles.tileLabel}>
        {label}
      </Text>
    </View>
  );
}