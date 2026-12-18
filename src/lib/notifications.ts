// Daily reminders. These are scheduled on the phone itself, so they need no server.
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { WEEK, dayIndex, mealById } from '@/data/plan';
import type { Reminder } from '@/lib/store';

if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
  });
}

const slotMeal = (slot: string) => {
  const id = WEEK[dayIndex()].meals.find((m) => mealById(m).slot === slot);
  return id ? mealById(id).name.toLowerCase() : null;
};

function message(r: Reminder) {
  switch (r.id) {
    case 'breakfast':
      return { title: 'Breakfast', body: slotMeal('breakfast') ? `Today: ${slotMeal('breakfast')}. Start strong.` : 'Time for breakfast.' };
    case 'lunch':
      return { title: 'Lunch', body: slotMeal('lunch') ? `Your ${slotMeal('lunch')} is ready.` : 'Lunch time.' };
    case 'dinner':
      return { title: 'Dinner', body: slotMeal('dinner') ? `Tonight: ${slotMeal('dinner')}.` : 'Dinner time.' };
    case 'supplements':
      return { title: 'Supplements', body: 'Creatine, vitamin D, iron, magnesium.' };
    case 'water':
      return { title: 'Water check', body: 'Aim for 3 bottles today. How many so far?' };
    default:
      return { title: r.label, body: 'Your Fuel reminder.' };
  }
}

export async function scheduleReminders(list: Reminder[]): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  const { status } = await Notifications.requestPermissionsAsync();
  if (status !== 'granted') return false;
  await Notifications.cancelAllScheduledNotificationsAsync();
  for (const r of list.filter((x) => x.on)) {
    await Notifications.scheduleNotificationAsync({
      content: message(r),
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: r.hour, minute: r.minute },
    });
  }
  return true;
}

export async function disableReminders() {
  if (Platform.OS === 'web') return;
  await Notifications.cancelAllScheduledNotificationsAsync();
}
