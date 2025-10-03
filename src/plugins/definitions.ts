import type { PluginListenerHandle } from '@capacitor/core';

export interface PdfSharePlugin {
  echo(options: { value: string }): Promise<{ value: string }>;

  // Define the event listener
  addListener(
    eventName: 'pdfReceived',
    listenerFunc: (info: { uri: string; localPath: string }) => void,
  ): Promise<PluginListenerHandle> & PluginListenerHandle;

  getCachedPdf(
    eventName: 'pdfReceived',
    listenerFunc: (info: { localPath: string }) => void,
  ): Promise<PluginListenerHandle> & PluginListenerHandle;
}
