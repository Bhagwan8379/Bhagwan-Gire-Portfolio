import { fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import * as SecureStore from '../../utils/storage';
import { BASE_URL } from '../../services/apiConfig';

export const baseQueryWithAuth = async (args: any, api: any, extraOptions: any) => {
  const result = await fetchBaseQuery({
    baseUrl: BASE_URL,
    prepareHeaders: async (headers) => {
      try {
        const token = await SecureStore.getItemAsync('AdminToken');
        if (token) {
          headers.set('Cookie', `Admin=${token}`);
          headers.set('Authorization', `Bearer ${token}`);
        }
      } catch (e) {
        console.error('Error fetching token from secure store:', e);
      }
      return headers;
    },
    credentials: 'omit',
  })(args, api, extraOptions);

  // If the response contains headers, check for 'set-cookie'
  if (result.meta && result.meta.response) {
    const headers = result.meta.response.headers;
    // Inspect all headers (HTTP headers can be case-insensitive, so we check both)
    const setCookie = headers.get('set-cookie') || headers.get('Set-Cookie');
    if (setCookie) {
      const match = setCookie.match(/Admin=([^;]+)/);
      if (match && match[1]) {
        const token = match[1];
        await SecureStore.setItemAsync('AdminToken', token);
        console.log('🔑 Saved JWT token from Cookie header:', token);
      }
    }
  }

  return result;
};
