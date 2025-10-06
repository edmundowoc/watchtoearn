import axios from 'axios';
import Constants from 'expo-constants';
import { getToken } from './session';

const BASE = process.env.EXPO_PUBLIC_API_BASE_URL || Constants.expoConfig?.extra?.apiBaseUrl || 'http://localhost:4000';

export async function api(path: string, method: 'GET'|'POST'='GET', data?: any) {
  const t = await getToken();
  const headers: any = { 'Content-Type': 'application/json' };
  if (t) headers['Authorization'] = 'Bearer ' + t;
  const url = BASE + path;
  const res = await axios({ url, method, data, headers });
  return res.data;
}

export const API_BASE = BASE;
