import * as SecureStore from 'expo-secure-store';

import { AuthResponse, AuthUser } from '../../shared/types/models';

const ACCESS_KEY = 'helpdesk.accessToken';
const USER_KEY = 'helpdesk.user';

/**
 * The only module that touches SecureStore directly. Every call is async and
 * can genuinely reject — a locked keychain, no Keystore on the device, a
 * corrupt entry — so each one gets its own try/catch rather than trusting the
 * promise to resolve.
 */
export async function persistSession(
  session: AuthResponse,
): Promise<void> {
  try {
    await Promise.all([
      SecureStore.setItemAsync(
        ACCESS_KEY,
        session.accessToken,
      ),
      SecureStore.setItemAsync(
        USER_KEY,
        JSON.stringify(session.user),
      ),
    ]);
  } catch (error) {
    console.error(
      'Could not persist session to SecureStore',
      error,
    );
  }
}

export async function loadPersistedSession(): Promise<{
  accessToken: string;
  user: AuthUser;
} | null> {
  try {
    const [accessToken, userRaw] =
  await Promise.all([
    SecureStore.getItemAsync(ACCESS_KEY),
    SecureStore.getItemAsync(USER_KEY),
  ]);

  if (!accessToken || !userRaw) {
    return null;
  }
    if (!accessToken || !userRaw) {
      return null;
    }

    try {
      const user = JSON.parse(userRaw) as AuthUser;
      return { accessToken, user };
    } catch (parseError) {
      console.error('Stored session was corrupt JSON; clearing it', parseError);
      await clearPersistedSession();
      return null;
    }
  } catch (error) {
    console.error('Could not read session from SecureStore', error);
    return null;
  }
}

export async function clearPersistedSession(): Promise<void> {
  try {
    await Promise.all([
      SecureStore.deleteItemAsync(ACCESS_KEY),
      SecureStore.deleteItemAsync(USER_KEY),
    ]);
  } catch (error) {
    console.error(
      'Could not clear SecureStore session',
      error,
    );
  }
}
