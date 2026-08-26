import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { DashboardScreen } from '../../features/dashboard/DashboardScreen';
import { LoginScreen } from '../../features/auth/LoginScreen';
import { TicketDetailScreen } from '../../features/tickets/TicketDetailScreen';
import { TicketsScreen } from '../../features/tickets/TicketsScreen';
import { useAppSelector } from '../store';

import { NotificationsScreen } from '../../features/notifications/NotificationsScreen';
export type AuthStackParamList = {
  Login: undefined;
};

/** The two tabs shown once signed in. */
export type AppTabParamList = {
  TicketsTab: undefined;
  DashboardTab: undefined;
};

/** Wraps the tabs; TicketDetail is pushed on top of them, not inside them. */
export type AppStackParamList = {
  Tabs: undefined;
  TicketDetail: { ticketId: string };
  Notifications: undefined;
};

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const AppStack = createNativeStackNavigator<AppStackParamList>();
const AppTabs = createBottomTabNavigator<AppTabParamList>();

function AuthNavigator() {
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
      <AuthStack.Screen name="Login" component={LoginScreen} />
    </AuthStack.Navigator>
  );
}

function Tabs() {
  return (
    <AppTabs.Navigator screenOptions={{ headerShown: false }}>
      <AppTabs.Screen name="TicketsTab" component={TicketsScreen} options={{ title: 'Tickets' }} />
      <AppTabs.Screen
        name="DashboardTab"
        component={DashboardScreen}
        options={{ title: 'Dashboard' }}
      />
    </AppTabs.Navigator>
  );
}

function AppNavigator() {
  return (
    <AppStack.Navigator screenOptions={{ headerShown: false }}>
      <AppStack.Screen name="Tabs" component={Tabs} />
      <AppStack.Screen
        name="TicketDetail"
        component={TicketDetailScreen}
        options={{ headerShown: true, title: 'Ticket' }}
      />

      <AppStack.Screen
      name="Notifications"
      component={NotificationsScreen}
      options={{
        headerShown: true,
        title: 'Notifications',
        }}
        />
    </AppStack.Navigator>
  );
}

/**
 * The whole navigator swaps on auth state rather than gating individual
 * screens — the standard React Navigation "protected routes" pattern. A
 * signed-out user cannot even construct a route to a protected screen because
 * that screen's navigator was never mounted, which is stronger than a
 * per-screen redirect check.
 */
export function RootNavigator() {
  const user = useAppSelector((state) => state.auth.user);

  return (
    <NavigationContainer>{user ? <AppNavigator /> : <AuthNavigator />}</NavigationContainer>
  );
}
