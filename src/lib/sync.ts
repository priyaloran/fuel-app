// Cloud backup: your whole app state, one row per person, newest wins.
import AsyncStorage from '@react-native-async-storage/async-storage';

import type { State } from '@/lib/store';
import { supabase } from '@/lib/supabase';

const SYNCED = 'fuel:syncedAt';

/** Download your saved state if the cloud copy is newer than the last sync on this device. */
export async function pull(): Promise<State | null> {
  if (!supabase) return null;
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return null;
  const { data, error } = await supabase.from('fuel_state').select('state, updated_at').eq('user_id', auth.user.id).maybeSingle();
  if (error || !data) return null;
  const last = (await AsyncStorage.getItem(SYNCED)) ?? '';
  if (data.updated_at <= last) return null;
  await AsyncStorage.setItem(SYNCED, data.updated_at);
  return data.state as State;
}

/** Upload this device's state. */
export async function push(state: State): Promise<boolean> {
  if (!supabase) return false;
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return false;
  const updated_at = new Date().toISOString();
  const { error } = await supabase.from('fuel_state').upsert({ user_id: auth.user.id, state, updated_at });
  if (!error) await AsyncStorage.setItem(SYNCED, updated_at);
  return !error;
}

/** Forget the last-sync time, so the next pull takes whatever is in the cloud. */
export const resetSync = () => AsyncStorage.removeItem(SYNCED);
