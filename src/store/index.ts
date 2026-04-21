import { configureStore } from '@reduxjs/toolkit';
import { TypedUseSelectorHook, useDispatch, useSelector } from 'react-redux';

// Import slices (will be created next)
import authReducer from './slices/authSlice';
import walletReducer from './slices/walletSlice';
import productsReducer from './slices/productsSlice';
import investmentsReducer from './slices/investmentsSlice';
import notificationsReducer from './slices/notificationsSlice';

// Import API service (will be created next)
import { api } from './services/api';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    wallet: walletReducer,
    products: productsReducer,
    investments: investmentsReducer,
    notifications: notificationsReducer,
    [api.reducerPath]: api.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // Ignore these action types
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
      },
    }).concat(api.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// Typed hooks for better TypeScript support
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
