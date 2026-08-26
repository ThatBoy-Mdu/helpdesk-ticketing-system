import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';

import { AuthResponse, AuthUser } from '../../shared/types/models';
import { loadPersistedSession } from '../../core/services/secureStorage';

interface AuthState {
  accessToken: string | null;
  user: AuthUser | null;
  bootstrapping: boolean;
}

const initialState: AuthState = {
  accessToken: null,
  user: null,
  bootstrapping: true,
};

/**
 * Runs once on app start. try/catch is unnecessary here — the thunk only
 * calls loadPersistedSession, which already swallows its own SecureStore
 * failures and resolves to null — but createAsyncThunk still gives us a
 * proper rejected/fulfilled pair for the loading state.
 */
export const bootstrapSession = createAsyncThunk(
  'auth/bootstrap',
  async () => loadPersistedSession(),
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    credentialsSet(state, action: PayloadAction<AuthResponse>) {
      state.accessToken = action.payload.accessToken;
      state.user = action.payload.user;
    },
    sessionCleared(state) {
      state.accessToken = null;
      state.user = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(bootstrapSession.fulfilled, (state, action) => {
        state.bootstrapping = false;

        if (action.payload) {
          state.accessToken = action.payload.accessToken;
          state.user = action.payload.user;
        }
      })
      .addCase(bootstrapSession.rejected, (state) => {
        state.bootstrapping = false;
      });
  },
});

export const { credentialsSet, sessionCleared } = authSlice.actions;
export const authReducer = authSlice.reducer;
