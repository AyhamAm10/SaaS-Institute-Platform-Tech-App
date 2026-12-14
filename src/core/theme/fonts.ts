import { useFonts } from 'expo-font';
import {
  Alexandria_300Light, Alexandria_400Regular, Alexandria_500Medium, Alexandria_600SemiBold, Alexandria_700Bold,
} from '@expo-google-fonts/alexandria';

/** True once the Alexandria fonts are ready or have fallen back to system fonts. */
export function useAppFonts(): boolean {
  const [loaded, error] = useFonts({
    Alexandria_300Light, Alexandria_400Regular, Alexandria_500Medium, Alexandria_600SemiBold, Alexandria_700Bold,
  });
  return loaded || !!error;
}
