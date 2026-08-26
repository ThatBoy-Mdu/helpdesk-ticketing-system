import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import {
  CompositeNavigationProp,
  useNavigation,
} from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import type {
  AppStackParamList,
  AppTabParamList,
} from '../../app/navigation/RootNavigator';
import { useAppDispatch, useAppSelector } from '../../app/store';
import { sessionCleared } from '../../app/store/authSlice';
import { getErrorMessage } from '../../core/api/apiError';
import {
  useGetTicketsQuery,
  useLogoutMutation,
  useUpdateTicketStatusMutation,
} from '../../core/api/apiSlice';
import { clearPersistedSession } from '../../core/services/secureStorage';
import {
  RoleName,
  Ticket,
  TicketStatus,
} from '../../shared/types/models';
import { styles } from './TicketsScreen.styles';

const STATUS_LABEL: Record<TicketStatus, string> = {
  [TicketStatus.OPEN]: 'Open',
  [TicketStatus.ASSIGNED]: 'Assigned',
  [TicketStatus.IN_PROGRESS]: 'In progress',
  [TicketStatus.ON_HOLD]: 'On hold',
  [TicketStatus.RESOLVED]: 'Resolved',
  [TicketStatus.CLOSED]: 'Closed',
  [TicketStatus.REJECTED]: 'Rejected',
};

type TicketsScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<AppTabParamList, 'TicketsTab'>,
  NativeStackNavigationProp<AppStackParamList>
>;

export function TicketsScreen() {
  const dispatch = useAppDispatch();
  const navigation = useNavigation<TicketsScreenNavigationProp>();

  const currentUser = useAppSelector(
    (state) => state.auth.user,
  );

  const isStaff =
    currentUser?.role === RoleName.ADMIN ||
    currentUser?.role === RoleName.TECHNICIAN;

  const [actionError, setActionError] = useState<string | null>(null);

  const {
    data,
    error,
    isLoading,
    isFetching,
    refetch,
  } = useGetTicketsQuery({
    limit: 50,
  });

  const [updateTicketStatus] =
    useUpdateTicketStatusMutation();

  const [logout] = useLogoutMutation();

  const onRefresh = useCallback(() => {
    void refetch();
  }, [refetch]);

  const changeStatus = async (
    ticket: Ticket,
    status: TicketStatus,
  ) => {
    setActionError(null);

    try {
      await updateTicketStatus({
        id: ticket.id,
        body: {
          status,
        },
      }).unwrap();
    } catch (error) {
      setActionError(
        getErrorMessage(
          error as Parameters<typeof getErrorMessage>[0],
        ),
      );
    }
  };

  const signOut = async () => {
    try {
      await logout().unwrap();
    } catch (error) {
      console.warn(
        'Logout request failed, clearing local session anyway',
        error,
      );
    } finally {
      dispatch(sessionCleared());
      await clearPersistedSession();
    }
  };

  const renderItem = ({
    item,
  }: {
    item: Ticket;
  }) => (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.7}
      onPress={() =>
        navigation.navigate('TicketDetail', {
          ticketId: item.id,
        })
      }
    >
      <View style={styles.cardHeader}>
        <Text style={styles.reference}>
          {item.id}
        </Text>

        <Text style={styles.status}>
          {STATUS_LABEL[item.status]}
        </Text>
      </View>

      <Text style={styles.subject}>
        {item.title}
      </Text>

      <Text style={styles.meta}>
        {item.priority.toUpperCase()} · requested by{' '}
        {item.employee
          ? `${item.employee.firstName} ${item.employee.lastName}`
          : 'Unknown employee'}
      </Text>

      {isStaff && (
        <View style={styles.actions}>
          {item.status === TicketStatus.ASSIGNED && (
            <TouchableOpacity
              style={[
                styles.actionButton,
                styles.actionButtonSecondary,
              ]}
              onPress={() =>
                void changeStatus(
                  item,
                  TicketStatus.IN_PROGRESS,
                )
              }
            >
              <Text style={styles.actionText}>
                Start Work
              </Text>
            </TouchableOpacity>
          )}

          {item.status === TicketStatus.IN_PROGRESS && (
            <TouchableOpacity
              style={[
                styles.actionButton,
                styles.actionButtonSecondary,
              ]}
              onPress={() =>
                void changeStatus(
                  item,
                  TicketStatus.RESOLVED,
                )
              }
            >
              <Text style={styles.actionText}>
                Resolve Ticket
              </Text>
            </TouchableOpacity>
          )}

          {item.status === TicketStatus.RESOLVED && (
            <TouchableOpacity
              style={[
                styles.actionButton,
                styles.actionButtonSecondary,
              ]}
              onPress={() =>
                void changeStatus(
                  item,
                  TicketStatus.CLOSED,
                )
              }
            >
              <Text style={styles.actionText}>
                Close Ticket
              </Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <View>
          <Text style={styles.greeting}>
            {currentUser
              ? `${currentUser.firstName} ${currentUser.lastName}`
              : ''}
          </Text>

          <Text style={styles.role}>
            {currentUser?.role}
          </Text>
        </View>

        <TouchableOpacity
          onPress={() => void signOut()}
        >
          <Text style={styles.signOut}>
            Sign out
          </Text>
        </TouchableOpacity>
      </View>

      {actionError && (
        <Text style={styles.error}>
          {actionError}
        </Text>
      )}

      {isLoading ? (
        <ActivityIndicator style={styles.loading} />
      ) : error ? (
        <Text style={styles.error}>
          {getErrorMessage(
            error as Parameters<typeof getErrorMessage>[0],
          )}
        </Text>
      ) : (
        <FlatList
          data={data?.data ?? []}
          keyExtractor={(ticket) => ticket.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl
              refreshing={isFetching}
              onRefresh={onRefresh}
            />
          }
          ListEmptyComponent={
            <Text style={styles.empty}>
              No tickets to show.
            </Text>
          }
        />
      )}
    </View>
  );
}