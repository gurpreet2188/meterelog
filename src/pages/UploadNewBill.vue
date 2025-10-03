<script lang="ts" setup>
import { extractText, getDocumentProxy } from 'unpdf';
import UploadBill from 'src/components/uploadBill.vue';
// import { useFileFromUri } from 'src/composables/useFileFromUri.js';
import { Filesystem } from '@capacitor/filesystem';
import type { Ref } from 'vue';
import type { Insert_Unit } from 'src/models/dbUnits.js';
import { ref } from 'vue';
import { UNIT_TYPE } from 'src/models/billItems';
// import { useRoute } from 'vue-router';
import { onMounted } from 'vue';
// import { computed } from 'vue';
import { onUnmounted } from 'vue';
// import { onBeforeMount } from 'vue';
import { usePdfUriPath } from 'src/stores/pdfUri';
import { watch } from 'vue';
import useCreateMeterUnitsTable from 'src/composables/useCreateMeterUnitsTable';
import useInsertMeterUnits from 'src/composables/useInsertMeterUnits';
import useAccountId from 'src/composables/useAccountId';

const uriPath = usePdfUriPath();
// const route = useRoute();
const showFileInpt: Ref<boolean> = ref(false);
const billPDF: Ref<File | null> = ref(null);
const accountNumber: Ref<string> = ref('');
// const address: Ref<string> = ref("");
const billingPeriod: Ref<string> = ref('');
const billDate: Ref<string> = ref('');
const eMeterReading: Ref<number> = ref(0);
const gMeterReading: Ref<number> = ref(0);
const wMeterReading: Ref<number> = ref(0);
const eRate: Ref<number> = ref(0);
const gRate: Ref<number> = ref(0);
const wRate: Ref<number> = ref(0);
const wBorneRate: Ref<number> = ref(0);
const showCard: Ref<boolean> = ref(false);
const maxSize = 500000;
const errorMessage: Ref<string> = ref('');
const dataSent: Ref<boolean> = ref(false);
const showLoading: Ref<boolean> = ref(false);
// const printOut: Ref<{ [key: string]: string }> = ref({});
//
// onBeforeMount(() => {
//   errorMessage.value = '';
//   showFileInpt.value = false;
// });

onMounted(() => {
  // let pdfURI = '';
  // await PdfShare.addListener('pdfReceived', (info: { uri: string; localPath: string }) => {
  //   if (info.localPath.includes('pdf')) {
  //     pdfURI = info.localPath;
  //   }
  // });
});

watch(
  uriPath,
  async () => {
    console.log(uriPath.pdfUriPath);
    if (uriPath.pdfUriPath && uriPath.pdfUriPath?.length > 0) {
      try {
        showFileInpt.value = false;
        const f = await Filesystem.readFile({ path: uriPath.pdfUriPath });
        const b64 = f.data;
        console.log(b64);
        const byteChar = atob(b64 as string);
        const byteNum = new Array(byteChar.length);
        for (let i = 0; i < byteChar.length; i++) {
          byteNum[i] = byteChar.charCodeAt(i);
        }
        const byteArr = new Uint8Array(byteNum);
        const blob = new Blob([byteArr], { type: 'application/pdf' });
        billPDF.value = new File([blob], 'file.pdf', { type: 'application/pdf' });

        await handleTextExtract();
      } catch (e) {
        errorMessage.value = e as string;
        console.error(e);
      }

      // billPDF.value =
    } else {
      showFileInpt.value = true;
    }
  },
  { deep: true, immediate: true },
);

const rules = [
  async (value: File) => {
    // Single file (if multiple is undefined or set to false)
    if (!value) {
      return false;
    }

    if (value && value.type !== 'application/pdf') {
      errorMessage.value = 'Please upload an PDF file.';
      return false;
    }

    if (value && value.size < maxSize) {
      return await handleTextExtract();
    } else {
      errorMessage.value = 'Max PDF size allowed is 500KB';
      return false;
    }
  },
];
const handleTextExtract = async () => {
  if (!billPDF.value) return false;

  const buffer = await billPDF.value.arrayBuffer();
  const pdf = await getDocumentProxy(new Uint8Array(buffer));
  const { text } = await extractText(pdf, { mergePages: true });
  // console.log(text.match(/\d+\s+[A-Z].+SINGAPORE\s+\d{6}/i))
  accountNumber.value = text.match(/Account No\.?\s+(\d+)/i)?.[1] ?? '';
  if (accountNumber.value.length === 0) {
    errorMessage.value = 'Wrong pdf is uploaded';
    return false;
  }
  // address.value = text.match(/\d+\s+[A-Z].+SINGAPORE\s+\d{6}/i)?.[1] ?? ''
  billingPeriod.value =
    text.match(/Billing Period.*?(\d{2}\s\w{3}\s\d{4}\s-\s\d{2}\s\w{3}\s\d{4})/i)?.[1] ?? '';
  billDate.value =
    text.match(
      /Billing Period[\s\S]*?\d{2}\s+\w{3}\s+\d{4}\s*-\s*\d{2}\s+\w{3}\s+\d{4}\s+(\d{2}\s+\w{3}\s+\d{4})/i,
    )?.[1] ?? '';
  eMeterReading.value = validateAndExtractUnits(UNIT_TYPE.Electric, text);
  gMeterReading.value = validateAndExtractUnits(UNIT_TYPE.Gas, text);
  wMeterReading.value = validateAndExtractUnits(UNIT_TYPE.Water, text);
  eRate.value = Number(text.match(/Electricity Services[\s\S]*?kWh\s+([\d.]+)/i)?.[1] ?? 0);
  gRate.value = Number(text.match(/Gas Services[\s\S]*?kWh\s+([\d.]+)/i)?.[1] ?? 0);
  wRate.value = Number(text.match(/Water Services[\s\S]*?Cu M\s+([\d.]+)/i)?.[1] ?? 0);
  wBorneRate.value = Number(text.match(/Waterborne Tax[\s\S]*?Cu M\s+([\d.]+)/i)?.[1] ?? 0);
  showCard.value = true;
  errorMessage.value = '';
  // if (billingPeriod.value && billingPeriod.value.includes('-')) {
  //   parseToUTC(billingPeriod.value.split('-')[1]!);
  // }
  return true;
};

const validateAndExtractUnits = (unitType: UNIT_TYPE, text: string): number => {
  const r = new RegExp(`(${unitType})[^:]*Meter Reading taken\\s*:\\s*([\\d.]+)`, 'gi').exec(
    text,
  )?.[2];

  if (r) {
    return parseFloat(r);
  }
  return 0;
};

onUnmounted(() => {
  errorMessage.value = '';
  showFileInpt.value = false;
  uriPath.setPdfUriPath('');
});

async function handleInsert() {
  showLoading.value = true;
  await useCreateMeterUnitsTable(accountNumber.value + '_electric');
  await useCreateMeterUnitsTable(accountNumber.value + '_gas');
  await useCreateMeterUnitsTable(accountNumber.value + '_water');

  const eData: Insert_Unit = {
    table_name: accountNumber.value + '_electric',
    reading: eMeterReading.value,
    date_time: parseToUTC(billingPeriod.value.split('-')[1]!.trim()),
    billing_date: true,
  };
  const gData: Insert_Unit = {
    table_name: accountNumber.value + '_gas',
    reading: gMeterReading.value,
    date_time: parseToUTC(billingPeriod.value.split('-')[1]!.trim()),
    billing_date: true,
  };
  const wData: Insert_Unit = {
    table_name: accountNumber.value + '_water',
    reading: wMeterReading.value,
    date_time: parseToUTC(billingPeriod.value.split('-')[1]!.trim()),
    billing_date: true,
  };

  const eSent = await useInsertMeterUnits(eData);
  const gSent = await useInsertMeterUnits(gData);
  const wSent = await useInsertMeterUnits(wData);

  if (!eSent || !gSent || !wSent) {
    errorMessage.value = 'Something went wrong, try again later.';
  } else {
    dataSent.value = true;
  }
  await useAccountId(accountNumber.value);
  showLoading.value = false;
}

function parseToUTC(dateStr: string) {
  // "06 Apr 2025"
  const [day, monthStr, year] = dateStr.split(' ');
  const month = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ].indexOf(monthStr!);
  // Create UTC date
  return new Date(Date.UTC(Number(year), month, Number(day))).toISOString();
}
</script>
<template>
  <q-page class="flex column q-gutter-md q-pa-md">
    <UploadBill v-if="showFileInpt" v-model="billPDF" :rules :error-message="errorMessage" />
    <p class="text-red text-center text-bold text-h6">{{ errorMessage }}</p>
    <q-card v-if="accountNumber" class="items-start q-gutter-sm">
      <q-card-section>
        <p>Billing Period: {{ billingPeriod }}</p>
        <p>Electric Reading: {{ eMeterReading }} kWh</p>
        <p>Gas Reading: {{ gMeterReading }} kWh</p>
        <p>Water Reading: {{ wMeterReading }} CU M</p>
      </q-card-section>
      <q-separator />
      <q-card-actions v-if="!dataSent" class="q-pa-none">
        <q-btn @click="handleInsert" flat>Send</q-btn>
        <q-btn flat>Cancel</q-btn>
      </q-card-actions>
      <p v-else>Data Sent Sucessfully!</p>
      <q-inner-loading :showing="showLoading">
        <q-spinner-gears size="50px" color="primary" />
      </q-inner-loading>
    </q-card>
  </q-page>
</template>
