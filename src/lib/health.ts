// Reads today's nutrition from Apple Health. CalAI writes the meals you log there,
// so this is how CalAI data reaches the app. iOS only; needs a development build (not Expo Go).
import { Platform } from 'react-native';

import type { Macros } from '@/data/plan';

const TYPES = [
  'HKQuantityTypeIdentifierDietaryEnergyConsumed',
  'HKQuantityTypeIdentifierDietaryProtein',
  'HKQuantityTypeIdentifierDietaryCarbohydrates',
  'HKQuantityTypeIdentifierDietaryFatTotal',
] as const;

async function lib() {
  if (Platform.OS !== 'ios') return null;
  try {
    return await import('@kingstinct/react-native-healthkit');
  } catch {
    return null;
  }
}

export async function connectHealth(): Promise<boolean> {
  const hk = await lib();
  if (!hk || !hk.isHealthDataAvailable()) return false;
  await hk.requestAuthorization({ toRead: TYPES });
  return true;
}

export async function todayFromHealth(): Promise<Macros | null> {
  const hk = await lib();
  if (!hk) return null;
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const filter = { date: { startDate: start, endDate: new Date() } };
  const read = async (id: (typeof TYPES)[number], unit: string) => {
    const res = await hk.queryStatisticsForQuantity(id, ['cumulativeSum'], { filter, unit } as never);
    return Math.round(res.sumQuantity?.quantity ?? 0);
  };
  try {
    const [kcal, p, c, f] = await Promise.all([
      read(TYPES[0], 'kcal'),
      read(TYPES[1], 'g'),
      read(TYPES[2], 'g'),
      read(TYPES[3], 'g'),
    ]);
    return { kcal, p, c, f };
  } catch {
    return null;
  }
}
