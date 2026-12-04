import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';

const LOG_DIRECTORY = 'logs/';
const LOG_FILE_NAME = 'app.log';
const MAX_LOG_BYTES = 1024 * 1024;
const MAX_MESSAGE_LENGTH = 2000;
const MAX_STACK_LENGTH = 4000;

let writeQueue: Promise<void> = Promise.resolve();
let warnedAboutWeb = false;
let warnedAboutWriteFailure = false;

function bytesUtf8(text: string): number {
  let bytes = 0;
  for (let index = 0; index < text.length; index += 1) {
    const code = text.charCodeAt(index);
    if (code <= 0x7f) bytes += 1;
    else if (code <= 0x7ff) bytes += 2;
    else if (
      code >= 0xd800 &&
      code <= 0xdbff &&
      index + 1 < text.length &&
      text.charCodeAt(index + 1) >= 0xdc00 &&
      text.charCodeAt(index + 1) <= 0xdfff
    ) {
      bytes += 4;
      index += 1;
    } else bytes += 3;
  }
  return bytes;
}

function describeError(error: unknown): { name: string; message: string; stack?: string } {
  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message.slice(0, MAX_MESSAGE_LENGTH),
      stack: error.stack?.slice(0, MAX_STACK_LENGTH),
    };
  }

  if (typeof error === 'string') {
    return { name: 'Error', message: error.slice(0, MAX_MESSAGE_LENGTH) };
  }

  return { name: 'UnknownError', message: 'A non-Error value was thrown.' };
}

async function appendToLogFile(line: string): Promise<void> {
  const documentDirectory = FileSystem.documentDirectory;
  if (!documentDirectory) {
    throw new Error('The app document directory is unavailable.');
  }

  const directoryUri = `${documentDirectory}${LOG_DIRECTORY}`;
  const directoryInfo = await FileSystem.getInfoAsync(directoryUri);
  if (!directoryInfo.exists) {
    await FileSystem.makeDirectoryAsync(directoryUri, { intermediates: true });
  }

  const fileUri = `${directoryUri}${LOG_FILE_NAME}`;
  const fileInfo = await FileSystem.getInfoAsync(fileUri);
  const previous = fileInfo.exists ? await FileSystem.readAsStringAsync(fileUri) : '';
  const entries = previous.split('\n').filter(Boolean);
  entries.push(line);

  let contents = `${entries.join('\n')}\n`;
  while (entries.length > 1 && bytesUtf8(contents) > MAX_LOG_BYTES) {
    entries.shift();
    contents = `${entries.join('\n')}\n`;
  }

  await FileSystem.writeAsStringAsync(fileUri, contents);
}

export function logError(context: string, error: unknown): void {
  if (Platform.OS === 'web') {
    if (!warnedAboutWeb) {
      warnedAboutWeb = true;
      console.warn('File-based app logging is only available on native platforms.');
    }
    return;
  }

  const entry = JSON.stringify({
    timestamp: new Date().toISOString(),
    level: 'error',
    context,
    ...describeError(error),
  });

  writeQueue = writeQueue
    .then(() => appendToLogFile(entry))
    .catch((writeError: unknown) => {
      if (!warnedAboutWriteFailure) {
        warnedAboutWriteFailure = true;
        console.warn('Could not write to the app log file.', writeError);
      }
    });
}
