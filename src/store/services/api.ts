import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query';
import * as SecureStore from 'expo-secure-store';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5000/api';

// Log the API URL on startup
console.log('🌐 API Configuration:', {
  API_URL,
  env: process.env.EXPO_PUBLIC_ENV,
  timestamp: new Date().toISOString(),
});

// Public endpoints that don't require authentication
const PUBLIC_ENDPOINTS = [
  'auth/register',
  'auth/login',
  'auth/verify-email',
  'auth/resend-verification',
  'auth/forgot-password',
  'auth/reset-password',
  'auth/refresh-token',
  '/auth/register',
  '/auth/login',
  '/auth/verify-email',
  '/auth/resend-verification',
  '/auth/forgot-password',
  '/auth/reset-password',
  '/auth/refresh-token',
  'products',
  '/products',
];

// Helper to check if endpoint is public
const isPublicEndpoint = (url: string): boolean => {
  // Normalize URL by removing leading slashes
  const normalizedUrl = url.startsWith('/') ? url.substring(1) : url;
  return PUBLIC_ENDPOINTS.some(endpoint => {
    const normalizedEndpoint = endpoint.startsWith('/') ? endpoint.substring(1) : endpoint;
    return normalizedUrl.includes(normalizedEndpoint);
  });
};

// Create base query with timeout support
// const rawBaseQuery = fetchBaseQuery({
//   baseUrl: API_URL,
//   prepareHeaders: async (headers) => {
//     headers.set('Content-Type', 'application/json');
//     return headers;
//   },
//   // Add timeout using fetchFn wrapper
//   fetchFn: async (...args) => {
//     const controller = new AbortController();
//     const timeoutId = setTimeout(() => {
//       console.warn('⏱️ Request timeout after 30 seconds');
//       controller.abort();
//     }, 30000); // 30 second timeout
    
//     try {
//       console.log('🌐 Fetching:', args[0]);
//       const response = await fetch(args[0], {
//         ...args[1],
//         signal: controller.signal,
//       });
//       clearTimeout(timeoutId);
//       console.log('✅ Fetch completed:', {
//         url: args[0],
//         status: response.status,
//         ok: response.ok,
//       });
//       return response;
//     } catch (error: any) {
//       clearTimeout(timeoutId);
//       console.error('❌ Fetch error:', {
//         url: args[0],
//         error: error.message,
//         name: error.name,
//       });
//       throw error;
//     }
//   },
// });

const rawBaseQuery = fetchBaseQuery({
  baseUrl: API_URL,
  prepareHeaders: async (headers) => {
    headers.set('Content-Type', 'application/json');
    return headers;
  },
  fetchFn: async (...args) => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => {
      console.warn('⏱️ Request timeout after 30 seconds');
      controller.abort();
    }, 30000);
    
    try {
      console.log('🌐 Fetching:', {
        url: args[0],
        fullUrl: `${API_URL}${args[0]}`,
        method: args[1]?.method || 'GET'
      });
      
      const response = await fetch(args[0], {
        ...args[1],
        signal: controller.signal,
      });
      
      clearTimeout(timeoutId);
      console.log('✅ Fetch completed:', {
        url: args[0],
        status: response.status,
        ok: response.ok,
        headers: Object.fromEntries(response.headers.entries())
      });
      return response;
    } catch (error: any) {
      clearTimeout(timeoutId);
      console.error('❌ Fetch error details:', {
        url: args[0],
        error: error.message,
        name: error.name,
        code: error.code,
        type: error.type
      });
      throw error;
    }
  },
});


// Dynamic base query that conditionally adds auth headers
const dynamicBaseQuery = async (args: string | FetchArgs, api: any, extraOptions: any) => {
  // Extract URL from args
  const url = typeof args === 'string' ? args : args.url;
  const isPublic = isPublicEndpoint(url);
  
  console.log('🔍 Processing request:', {
    url,
    fullUrl: `${API_URL}${url}`,
    isPublic,
  });
  
  // Add auth header if not a public endpoint
  if (!isPublic) {
    try {
      const token = await SecureStore.getItemAsync('access_token');
      if (token) {
        console.log('🔑 Adding auth token to request:', { url, tokenPrefix: token.substring(0, 20) + '...' });
        
        // Convert string to object if needed, or update existing object
        if (typeof args === 'string') {
          args = {
            url: args,
            headers: {
              Authorization: `Bearer ${token}`,
            },
          };
        } else {
          args = {
            ...args,
            headers: {
              ...(typeof args.headers === 'object' ? args.headers : {}),
              Authorization: `Bearer ${token}`,
            },
          };
        }
      } else {
        console.warn('⚠️ No access token found for protected endpoint:', url);
      }
    } catch (error) {
      console.error('❌ Error getting token:', error);
    }
  }
  
  return rawBaseQuery(args, api, extraOptions);
};

const baseQueryWithReauth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  // Log the request
  const url = typeof args === 'string' ? args : args.url;
  const method = typeof args === 'string' ? 'GET' : args.method || 'GET';
  
  // Check if this is a public endpoint
  const isPublic = isPublicEndpoint(url);
  
  console.log('🚀 API Request:', {
    method,
    url,
    isPublic,
    fullEndpoint: `${API_URL}${url}`,
    timestamp: new Date().toISOString(),
  });

  let result = await dynamicBaseQuery(args, api, extraOptions);

  // Log the response
  if (result.data) {
    console.log('✅ API Response:', {
      method,
      url,
      status: 'success',
      data: result.data,
      timestamp: new Date().toISOString(),
    });
  }

  // Log errors with more detail
  if (result.error) {
    console.error('❌ API Error:', {
      method,
      url,
      status: result.error.status,
      error: result.error,
      data: result.error.data,
      timestamp: new Date().toISOString(),
    });

    // Log specific error types
    if (result.error.status === 'FETCH_ERROR') {
      console.error('🔴 FETCH_ERROR Details:', {
        message: 'Cannot connect to server',
        possibleReasons: [
          '1. Backend server is not running',
          '2. Wrong IP address in EXPO_PUBLIC_API_URL',
          '3. Phone and computer not on same network',
          '4. Firewall blocking connection',
          '5. Backend not listening on 0.0.0.0',
        ],
        currentApiUrl: API_URL,
        attemptedUrl: `${API_URL}${url}`,
      });
    } else if (result.error.status === 'TIMEOUT_ERROR') {
      console.error('⏱️ TIMEOUT_ERROR: Request took too long');
    } else if (result.error.status === 'PARSING_ERROR') {
      console.error('📝 PARSING_ERROR: Could not parse response');
    }
  }

  // If we get a 401 and it's not a public endpoint, try to refresh the token
  if (result.error && result.error.status === 401 && !isPublic) {
    console.log('🔄 Attempting token refresh due to 401 error...');
    try {
      const refreshToken = await SecureStore.getItemAsync('refresh_token');
      
      if (refreshToken) {
        console.log('🔑 Refresh token found, attempting to get new access token...');
        // Try to get a new token
        const refreshResult = await dynamicBaseQuery(
          {
            url: '/auth/refresh-token',
            method: 'POST',
            body: { refreshToken },
          },
          api,
          extraOptions
        );

        console.log('🔄 Refresh result:', { 
          hasData: !!refreshResult.data, 
          hasError: !!refreshResult.error,
          error: refreshResult.error,
          data: refreshResult.data
        });

        if (refreshResult.data) {
          const responseData = refreshResult.data as any;
          // Backend returns: { success: true, data: { token, refreshToken } }
          const newToken = responseData.data?.token || responseData.token;
          const newRefreshToken = responseData.data?.refreshToken || responseData.refreshToken;
          
          if (newToken) {
            console.log('✅ Token refresh successful, storing new tokens...');
            // Store the new tokens
            await SecureStore.setItemAsync('access_token', newToken);
            if (newRefreshToken) {
              await SecureStore.setItemAsync('refresh_token', newRefreshToken);
            }
            
            console.log('🔄 Retrying original request with new token...');
            console.log('🔍 New token prefix:', newToken.substring(0, 30) + '...');
            
            // Prepare the retry with the new token
            let retryArgs: string | FetchArgs;
            if (typeof args === 'string') {
              retryArgs = {
                url: args,
                headers: {
                  Authorization: `Bearer ${newToken}`,
                },
              };
            } else {
              retryArgs = {
                ...args,
                headers: {
                  ...(typeof args.headers === 'object' ? args.headers : {}),
                  Authorization: `Bearer ${newToken}`,
                },
              };
            }
            
            // Retry the original query with updated token
            result = await rawBaseQuery(retryArgs, api, extraOptions);
            
            if (result.data) {
              console.log('✅ Retry successful:', {
                method,
                url,
              });
            } else if (result.error) {
              console.error('❌ Retry failed:', {
                method,
                url,
                error: result.error,
              });
            }
          } else {
            console.error('❌ No token in refresh response, clearing tokens...');
            await SecureStore.deleteItemAsync('access_token');
            await SecureStore.deleteItemAsync('refresh_token');
            api.dispatch({ type: 'auth/logout' });
          }
        } else {
          console.error('❌ Token refresh failed, clearing tokens and logging out...');
          await SecureStore.deleteItemAsync('access_token');
          await SecureStore.deleteItemAsync('refresh_token');
          api.dispatch({ type: 'auth/logout' });
        }
      } else {
        console.warn('⚠️ No refresh token found, clearing session...');
        await SecureStore.deleteItemAsync('access_token');
        api.dispatch({ type: 'auth/logout' });
      }
    } catch (error) {
      console.error('❌ Token refresh error:', error);
    }
  }

  return result;
};

const transformResponseBaseQuery: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (args, api, extraOptions) => {
  const result = await baseQueryWithReauth(args, api, extraOptions);
  
  // Transform all responses to extract nested data
  if (result.data && typeof result.data === 'object' && 'data' in result.data) {
    return {
      ...result,
      data: (result.data as any).data,
    };
  }
  
  return result;
};


export const api = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Auth', 'User', 'Wallet', 'Transactions', 'Products', 'Investments', 'Notifications'],
  endpoints: () => ({}),
});

// export const api = createApi({
//   reducerPath: 'api',
//   baseQuery: transformResponseBaseQuery, // Use the transformed base query
//   tagTypes: ['Auth', 'User', 'Wallet', 'Transactions', 'Products', 'Investments', 'Notifications'],
//   endpoints: () => ({}),
// });