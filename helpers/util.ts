import { ToastMessages } from '@/constants/Messages';
import NetInfo, { NetInfoState } from '@react-native-community/netinfo';
import * as Clipboard from 'expo-clipboard';
import { getContentUriAsync } from "expo-file-system/legacy";
import * as IntentLauncher from "expo-intent-launcher";
import * as Sharing from "expo-sharing"; // Certifique-se de ter instalado: npx expo install expo-sharing
import { Alert, Dimensions, Image, Linking, PermissionsAndroid, Platform } from "react-native";
import DeviceInfo from 'react-native-device-info';
import RNFS from 'react-native-fs';
import Toast from 'react-native-toast-message';


const { width: deviceWidth, height: deviceHeight } = Dimensions.get('window');


export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}


/**
 * Calculates a percentage-based width relative to the device's initial window width.
 * 
 * Note: Uses initial device dimensions captured at module load time. Does not respond 
 * to screen rotation or dimension changes during runtime.
 * 
 * @param percentage - The percentage of the device width to calculate (0-100)
 * @returns Calculated pixel value representing the percentage of device width
 */
export function wp(percentage: number) {    
  return (percentage * deviceWidth) / 100;
}


/**
 * Calculates a percentage-based height relative to the device's initial window height.
 * 
 * Note: Uses initial device dimensions captured at module load time. Does not respond 
 * to screen rotation or dimension changes during runtime.
 * 
 * @param percentage - The percentage of the device height to calculate (0-100)
 * @returns Calculated pixel value representing the percentage of device height
 */
export function hp(percentage: number) {
  return (percentage * deviceHeight) / 100;
}


export function getRelativeHeight(originalWidth: number, originalHeight: number, width: number): number {
  return (originalHeight * width) / originalWidth;
}


export function getRelativeWidth(originalWidth: number, originalHeight: number, height: number): number {
  return (originalWidth / originalHeight) * height;
}


export function formatTimestamp(timestamp: string): string {      
  const date = new Date(timestamp)
  const options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric' };
  return date.toLocaleDateString('en-US', options as any);
}


export function formatTimestampWithHour(timestamp: string): string {
  const date = new Date(timestamp)
  const options: Intl.DateTimeFormatOptions = { hour: 'numeric', minute: 'numeric', month: 'short', day: 'numeric', year: 'numeric' };
  return date.toLocaleDateString('en-US', options as any);  
}

export function formatTimestampWithSecond(timestamp: string): string {
  const date = new Date(timestamp)
  const options: Intl.DateTimeFormatOptions = { hour: 'numeric', minute: 'numeric', second: '2-digit', month: 'short', day: 'numeric', year: 'numeric' };
  return date.toLocaleDateString('en-US', options as any);  
}


export function formatTimestampWithHour1(timestamp: string): string {
  const date = new Date(timestamp)
  const options: Intl.DateTimeFormatOptions = { hour: 'numeric', minute: 'numeric', month: 'short', day: 'numeric' };
  return date.toLocaleDateString('en-US', options as any);  
}


export async function hasInternetAvailable(): Promise<boolean> {
    const state: NetInfoState = await NetInfo.fetch()
    return state.isConnected === true ? true : false
}


export async function clearCache() {
  try {
    const cacheDir = RNFS.CachesDirectoryPath;
    const items: RNFS.ReadDirItem[] = await RNFS.readDir(cacheDir);
    await asyncPool<RNFS.ReadDirItem, void>(
      32,
      items,
      async (item: RNFS.ReadDirItem) => await RNFS.unlink(item.path)
    )
  } catch (error) {
    console.error("Error clearCache", error);
  }
}


export async function getDirectorySizeBytes(path: string, maxConcurrency: number = 12): Promise<number> {
  const queue: string[] = [path];
  let totalSize = 0;
  let active = 0;

  return new Promise((resolve) => {
    const processNext = async () => {
      if (queue.length === 0 && active === 0) {
        resolve(totalSize);
        return;
      }

      while (active < maxConcurrency && queue.length > 0) {
        const currentPath = queue.pop() as string;
        active++;

        RNFS.readDir(currentPath)
          .then((items) => {
            for (const item of items) {
              if (item.isFile()) totalSize += Number(item.size);
              else if (item.isDirectory()) queue.push(item.path);
            }
          })
          .catch((error) => {
            console.error(`Error while reading ${currentPath}:`, error);
          }).finally(() => { active--; processNext();});
      }
    };

    processNext();
  });  
}



export function formatBytes(bytes: number, decimals: number = 2) {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];

  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
};


export async function getCacheSizeBytes(): Promise<number> {
  const s = await getDirectorySizeBytes(RNFS.CachesDirectoryPath)
  return s
}


export async function getCacheSizeKB(): Promise<number> {
  const s = await getDirectorySizeBytes(RNFS.CachesDirectoryPath)
  return Math.floor(s / 1024)
}


/**
 * Formats large numbers with K/M/B suffixes
 * 
 * @param num - Number to format
 * @returns Formatted string with appropriate suffix
 * 
 * @example
 * 1500 => "1.5K"
 * 2500000 => "2.5M"
 * 1000000000 => "1B"
 */
export function formatNumberWithSuffix(num: number): string {  
  if (!num) { return '0'; }

  const sign = num < 0 ? '-' : '';
  const absNum = Math.abs(num);

  if (absNum < 1000) { return sign + absNum; }
  
  const suffixes = ['K', 'M', 'B'];
  const tier = Math.floor(Math.log10(absNum) / 3) - 1;
  const suffix = suffixes[Math.min(tier, suffixes.length - 1)];
  const value = (absNum / Math.pow(1000, tier + 1));
  const formattedValue = value.toFixed(1).replace(/\.0$/, '');
  return `${sign}${formattedValue}${suffix}`;
}


export function hasOnlyDigits(str: string): boolean {
  const regex = /^\d+$/;
  return regex.test(str);
}


export async function openUrl(url: string) {
  try {
      await Linking.openURL(url)
  } catch (error) {
    Toast.show(ToastMessages.EN.UNABLE_TO_OPEN_BROWSER)
  }
};


export async function copyToClipboard(value: string) {
  await Clipboard.setStringAsync(value);
  Toast.show(ToastMessages.EN.COPIED_TO_CLIPBOARD)
}


/**
 * Determines optimal number of columns for chapter grid based on screen width
 * 
 * 
 * @returns Number of columns to display in chapter grid
 */
export function getChapterGridNumColumns(): number {
  const w = wp(92)  
  if (w >= 440) { return 9 }
  if (w >= 400) { return 8 }
  if (w >= 360) { return 7 }
  return 6
}


/**
 * Decodes base64 string into ArrayBuffer
 * 
 * @param base64 - Base64 encoded data
 * @returns Decoded binary data as ArrayBuffer
 */
export const decode = (base64: any): ArrayBuffer => {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes.buffer;
};


/**
 * Requests storage permissions on Android devices
 * 
 * On Android: Prompts user for READ_EXTERNAL_STORAGE permission
 * On iOS: Immediately returns true (permissions not required)
 * 
 * @returns Promise resolving to:
 *   - true if permission granted or on non-Android
 *   - false if permission denied or error occurred
 */
export const requestPermissions = async (): Promise<boolean> => {
  if (Platform.OS !== 'android') return true;
  try {        
    const storageGranted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
      {
        title: "Storage Permission",
        message: "Acerola needs access to your photos",
        buttonNeutral: "Ask Me Later",
        buttonNegative: "Cancel",
        buttonPositive: "OK"
      }
    );
    return storageGranted === PermissionsAndroid.RESULTS.GRANTED
  } catch (err) {
    console.warn(err);
    return false;
  }
};


/**
 * Calculates a past date relative to today
 * 
 * @param delta - Number of days to subtract from current date (default: 1)
 * @returns Date object representing the calculated past date
 */
export function getPastDate(delta: number = 1): Date {
  const d = new Date();
  d.setDate(d.getDate() - delta);
  return d;
}


export async function dbGetSupportedAbis(): Promise<string> {
  return (await DeviceInfo.supportedAbis()).slice(0, 1).join(", "); 
}


export async function getDeviceName(): Promise<string> {
  const model = DeviceInfo.getModel()
  const systemName = DeviceInfo.getSystemName()
  const systemVersion = DeviceInfo.getSystemVersion()
  const supportedAbis = await dbGetSupportedAbis()
  const device = `${model}, ${supportedAbis}, ${systemName}[${systemVersion}]`
  return device
}


export async function asyncPool<T, R>(poolLimit: number, array: T[], iteratorFn: (item: T) => Promise<R>): Promise<R[]> {
  if (array.length == 0) { return [] }
  const ret: Promise<R>[] = [];
  const executing: Promise<any>[] = [];
  for (const item of array) {
      const p = Promise.resolve().then(() => iteratorFn(item));
      ret.push(p);
      if (poolLimit <= array.length) {
          const e: Promise<any> = p.then(() => executing.splice(executing.indexOf(e), 1));
          executing.push(e);
          if (executing.length >= poolLimit) await Promise.race(executing);
      }
  }
  return Promise.all(ret);
}


export async function getImageDimensions(uri: string): Promise<{width: number, height: number}> {
  return await Image.getSize(uri)
}


export function countChar(str: string, target: string): number {
  if (target.length !== 1) return 0
  let count = 0

  for (let i = 0; i < str.length; i++)
    if (str[i] === target)
      count++

  return count;
}


export function createRowPlaceholder(columns: string): {rowPlaceholder: string, numColumns: number} {
  const numColumns: number = countChar(columns, ',') + 1
  const rowPlaceholder = "(" + Array(numColumns).fill("?").join(",") + ")";
  return { rowPlaceholder, numColumns }
}

export async function openWhatsApp(phone?: string) {
    if (!phone) {
      Toast.show({
        text1: "Erro",
        text2: "Número não cadastrado.",
        type: "error",
      });
      return;
    }

    const cleanPhone = phone.replace(/\D/g, "");    
    const finalPhone = cleanPhone.startsWith("55")
      ? cleanPhone
      : `55${cleanPhone}`;
    const url = `whatsapp://send?phone=${finalPhone}`;

    try {
      await Linking.openURL(url);
    } catch (error) {
      Alert.alert(
        "Erro",
        "Não foi possível abrir o WhatsApp. Verifique se o app está instalado.",
      );
    }
  };


export async function openMap(address?: string) {
  if (!address) {
    Alert.alert("Erro", "Este cliente não possui endereço cadastrado.");
    return;
  }
  
  const encodedAddress = encodeURIComponent(address);
  const url = `https://www.google.com/maps/search/?api=1&query=${encodedAddress}`;

  Linking.canOpenURL(url)
    .then((supported) => {
      if (supported) {
        Linking.openURL(url);
      } else {        
        Linking.openURL(url);
      }
    })
    .catch((err) => console.error("Erro ao abrir mapas", err));
};


export function formatBrazilianPhoneNumber(input?: string): string | null {
  if (!input) { return null }
  // 1. Remove tudo que não for número
  let cleaned = input.replace(/\D/g, "");

  // 2. Remove o prefixo 55 se existir (DDI Brasil)
  if (cleaned.startsWith("55") && (cleaned.length === 12 || cleaned.length === 13)) {
    cleaned = cleaned.substring(2);
  }

  // 3. Trata o DDD e o número 9
  let ddd: string;
  let number: string;

  if (cleaned.length <= 9) {
    // Caso o usuário digite apenas o número sem DDD
    ddd = "48";
    number = cleaned;
  } else {
    // Caso tenha DDD (2 primeiros dígitos)
    ddd = cleaned.substring(0, 2);
    number = cleaned.substring(2);
  }

  // 4. Garante que o número comece com 9 (celular)
  // Se o número tiver 8 dígitos (antigo), adiciona o 9 na frente
  if (number.length === 8) {
    number = "9" + number;
  } 
  // Se tiver mais que 9 (erro de digitação), limita aos 9 últimos
  else if (number.length > 9) {
    number = number.slice(-9);
  }

  // 5. Aplica a máscara final: (XX) 9XXXX-XXXX
  const part1 = number.substring(0, 5);
  const part2 = number.substring(5);

  return `(${ddd}) ${part1}-${part2}`;
}


export function handleCall(phone?: string) {
  if (phone)
    Linking.openURL(`tel:${phone.replace(/\D/g, "")}`);
};


export function handleEmail(email?: string) {
  if (email) {
    Linking.openURL(`mailto:${email}`);
  }
};


export async function handleOpenPdf(path: string) {
    try {
      if (Platform.OS === "android") {
        // 1. Gera a URI de conteúdo usando o módulo de legado que permite acesso externo
        const contentUri = await getContentUriAsync(path);

        // 2. Dispara a Intent para o visualizador de PDF
        await IntentLauncher.startActivityAsync("android.intent.action.VIEW", {
          data: contentUri,
          flags: 1, // FLAG_GRANT_READ_URI_PERMISSION
          type: "application/pdf",
        });
      } else {
        // No iOS, o Quick Look (via Sharing) continua sendo o padrão
        await Sharing.shareAsync(path, { UTI: "com.adobe.pdf" });
      }
    } catch (error) {
      console.error(error);
      Toast.show({
        text1: "Erro ao abrir o PDF",
        text2: "Verifique se você tem um leitor de PDF instalado.",
        type: "error",
      });
    }
  };


export function applyPhoneMask(value: string) {
    // Remove tudo que não é dígito
    const numbers = value.replace(/\D/g, "");

    // Limita a 11 dígitos (DDD + 9 + 8 dígitos)
    const charArray = numbers.substring(0, 11).split("");
    let formatted = "";

    if (charArray.length > 0) {
      formatted += `(${charArray.slice(0, 2).join("")}`;
    }
    if (charArray.length > 2) {
      formatted += `) ${charArray.slice(2, 7).join("")}`;
    }
    if (charArray.length > 7) {
      formatted += `-${charArray.slice(7).join("")}`;
    } else if (charArray.length > 2) {
      // Se ainda não chegou no hífen do celular, mas já tem números após o DDD
      // formatted já tem o ") "
    }

    return formatted;
  };


export function applyCpfMask(value: string) {
    const numbers = value.replace(/\D/g, "");
    return numbers
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d{1,2})/, "$1-$2")
      .replace(/(-\d{2})\d+?$/, "$1");
  };
  