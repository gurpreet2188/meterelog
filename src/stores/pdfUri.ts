import { defineStore } from 'pinia';
import { ref } from 'vue';

export const usePdfUriPath = defineStore('pdfUriPath', () => {
  const pdfUriPath = ref<string | null>(null);

  function setPdfUriPath(path: string) {
    pdfUriPath.value = path;
  }

  return { pdfUriPath, setPdfUriPath };
});
