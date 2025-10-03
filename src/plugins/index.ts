import { registerPlugin } from '@capacitor/core';
import type { PdfSharePlugin } from './definitions';

const PdfShare = registerPlugin<PdfSharePlugin>('PdfShare');

// Listen for the event when the app loads
// await PdfShare.addListener('pdfReceived', (info) => {
//   console.log('PDF received:', info.uri);
//   // Now you can use the URI to process the file, e.g., using Capacitor's Filesystem API
// });

export { PdfShare };
