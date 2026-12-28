import { Platform } from 'react-native';

/**
 * Opens the browser file picker on web and returns a data URL for the chosen image.
 * On native, returns a fallback marker so the UI still demonstrates attachment until
 * react-native-image-picker is wired up.
 */
export function pickImageFromDevice(fallbackUri: string): Promise<string | null> {
  if (Platform.OS !== 'web') {
    return Promise.resolve(fallbackUri);
  }

  return new Promise(resolve => {
    try {
      const g = globalThis as unknown as {
        document?: {
          createElement: (tag: string) => {
            type: string;
            accept: string;
            files?: { 0?: unknown };
            onchange: (() => void) | null;
            click: () => void;
          };
        };
        FileReader?: new () => {
          result: string | null;
          onload: (() => void) | null;
          onerror: (() => void) | null;
          readAsDataURL: (file: unknown) => void;
        };
      };

      if (!g.document || !g.FileReader) {
        resolve(fallbackUri);
        return;
      }

      const input = g.document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.onchange = () => {
        const file = input.files?.[0];
        if (!file || !g.FileReader) {
          resolve(null);
          return;
        }
        const reader = new g.FileReader();
        reader.onload = () => {
          resolve(typeof reader.result === 'string' ? reader.result : null);
        };
        reader.onerror = () => resolve(null);
        reader.readAsDataURL(file);
      };
      input.click();
    } catch {
      resolve(fallbackUri);
    }
  });
}
