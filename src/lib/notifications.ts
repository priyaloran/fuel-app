// Daily reminders. These are scheduled on the phone itself, so they need no server.
import * as Notifications from 'expo-notifications';

import { WEEK, dayIndex, mealById } from '@/data/plan';

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
});

const dinnerTonight = () => mealById(WEEK[dayIndex()].meals[3] ?? WEEK[dayIndex()].meals[2]).name.toLowerCase();

export const REMINDERS = [
  { hour: 7, minute: 30, title: 'Morning plan', body: 'Four meals, 1,900 kcal, 135 g protein. Breakfast is ready to go.' },
  { hour: 12, minute: 30, title: 'Lunch time', body: 'Your lunch is in the fridge. Snap it in CalAI when you eat.' },
  { hour: 15, minute: 0, title: 'Quick check-in', body: 'How is your hunger? Your planned snack is ready.' },
  { hour: 18, minute: 30, title: 'Dinner', body: `Tonight: ${dinnerTonight()}.` },
  { hour: 21, minute: 0, title: 'Nice work today', body: 'Tomorrow starts fresh either way. No making up for anything.' },
];

export async function enableReminders(): Promise<boolean> {
  const { status } = await Notifications.requestPermissionsAsync();
  if (status !== 'granted') return false;
  await Notifications.cancelAllScheduledNotificationsAsync();
  for (const r of REMINDERS) {
    await Notifications.scheduleNotificationAsync({
      content: { title: r.title, body: r.body },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: r.hour, minute: r.minute },
    });
  }
  return true;
}

export async function disableReminders() {
  await Notifications.cancelAllScheduledNotificationsAsync();
}
