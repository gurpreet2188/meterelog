import { Preferences } from '@capacitor/preferences';
export default async function useAccountId(newID: string | undefined): Promise<string | null> {
  if (newID) {
    Preferences.set({
      key: 'accountId',
      value: JSON.stringify(newID),
    }).catch((err) => console.error('Preferences Error: ', err));
  }

  const { value } = await Preferences.get({ key: 'accountId' });
  const id: string | null = value ? JSON.parse(value) : null;
  return id;
}
