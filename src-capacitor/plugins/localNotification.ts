import { LocalNotifications } from '@capacitor/local-notifications';

export async function scheduleNotification() {
  await LocalNotifications.requestPermissions();
  console.log('notifications');
  await LocalNotifications.schedule({
    notifications: [{ title: 'Yo', body: 'Testing body', id: 1 }],
  });
}
