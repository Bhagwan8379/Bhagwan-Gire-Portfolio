import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { authApi, AdminUser } from '../api/authApi';
import * as SecureStore from '../../utils/storage';

interface AuthState {
  admin: AdminUser | null;
  layout: string | null;
  isLoading: boolean;
  isInitialized: boolean;
  isDarkMode: boolean;
}

const initialState: AuthState = {
  admin: null,
  layout: 'Layout1', // Default theme
  isLoading: false,
  isInitialized: false,
  isDarkMode: true,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAdmin: (state, action: PayloadAction<AdminUser | null>) => {
      state.admin = action.payload;
      if (action.payload) {
        SecureStore.setItemAsync('AdminUser', JSON.stringify(action.payload));
      } else {
        SecureStore.deleteItemAsync('AdminUser');
        SecureStore.deleteItemAsync('AdminToken');
      }
    },
    setLayout: (state, action: PayloadAction<string>) => {
      state.layout = action.payload;
      SecureStore.setItemAsync('Layout', action.payload);
    },
    setInitialized: (state, action: PayloadAction<boolean>) => {
      state.isInitialized = action.payload;
    },
    setAppLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    toggleTheme: (state) => {
      state.isDarkMode = !state.isDarkMode;
      SecureStore.setItemAsync('DarkMode', String(state.isDarkMode));
    },
    setDarkMode: (state, action: PayloadAction<boolean>) => {
      state.isDarkMode = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addMatcher(authApi.endpoints.adminLogin.matchPending, (state) => {
        state.isLoading = true;
      })
      .addMatcher(authApi.endpoints.adminLogin.matchFulfilled, (state, { payload }) => {
        state.isLoading = false;
        // Do not update state.admin here to avoid root layout intercepting and redirecting to /(tabs) before splash screen mounts.
        // It will be loaded and dispatched by the splash screen.
        const responseData = (payload as any).data || payload;
        SecureStore.setItemAsync('AdminUser', JSON.stringify(responseData));
      })
      .addMatcher(authApi.endpoints.adminLogin.matchRejected, (state) => {
        state.isLoading = false;
      })
      .addMatcher(authApi.endpoints.voiceLoginAdmin.matchPending, (state) => {
        state.isLoading = true;
      })
      .addMatcher(authApi.endpoints.voiceLoginAdmin.matchFulfilled, (state, { payload }) => {
        state.isLoading = false;
        // Do not update state.admin here to avoid root layout intercepting and redirecting to /(tabs) before splash screen mounts.
        // It will be loaded and dispatched by the splash screen.
        if (payload.success && payload.data) {
          SecureStore.setItemAsync('AdminUser', JSON.stringify(payload.data));
        }
      })
      .addMatcher(authApi.endpoints.voiceLoginAdmin.matchRejected, (state) => {
        state.isLoading = false;
      })
      .addMatcher(authApi.endpoints.adminLogout.matchFulfilled, (state) => {
        state.admin = null;
        SecureStore.deleteItemAsync('AdminUser');
        SecureStore.deleteItemAsync('AdminToken');
      });
  },
});

export const { setAdmin, setLayout, setInitialized, setAppLoading, toggleTheme, setDarkMode } = authSlice.actions;
export default authSlice.reducer;
