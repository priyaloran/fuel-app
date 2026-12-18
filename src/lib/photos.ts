// Progress photos: pick from the library and keep a copy in the app's own folder so iOS never clears it.
import * as ImagePicker from 'expo-image-picker';
import { Platform } from 'react-native';

export async function pickProgressPhoto(dateKey: string): Promise<string | null> {
  const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [3, 4], quality: 0.7 });
  if (res.canceled || !res.assets?.[0]) return null;
  const uri = res.assets[0].uri;
  if (Platform.OS === 'web') return uri;
  try {
    const { File, Paths } = await import('expo-file-system');
    const dest = new File(Paths.document, `progress-${dateKey}-${Date.now()}.jpg`);
    await new File(uri).copy(dest);
    return dest.uri;
  } catch {
    return uri;
  }
}
