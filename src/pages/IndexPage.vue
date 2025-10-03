<script lang="ts" setup>
import VueApexCharts from 'vue3-apexcharts';
import BillEstimated from 'src/components/billEstimated.vue';
import SavingTips from 'src/components/savingTips.vue';
import tips from 'src/assets/tips.json';
import useTimeDelta from 'src/composables/useTimeDelta.js';
import { useTotalAmount } from 'src/stores/totalAmount';
import { ref } from 'vue';
import type { Meter_Unit } from 'src/models/dbUnits';
import type { Ref } from 'vue';
import type { ApexOptions } from 'apexcharts';
import { onBeforeMount } from 'vue';
import { supabase } from 'src/boot/supabase';
import useAccountId from 'src/composables/useAccountId';
import useGetMeterUnits from 'src/composables/useGetMeterUnits';
import useBilling from 'src/composables/useBilling';
import { UNIT_TYPE } from 'src/models/billItems';
import { watch } from 'vue';
import useGetSinceLastBillingDate from 'src/composables/useGetSinceLastBillingDate';

const totalAmount = useTotalAmount();
const showLoading: Ref<boolean> = ref(true);
const accountId: Ref<string> = ref('');
const showData: Ref<boolean> = ref(false);
const eData: Ref<Meter_Unit[]> = ref([{ date_time: '', id: 0, reading: 0 }]);
const gData: Ref<Meter_Unit[]> = ref([{ date_time: '', id: 0, reading: 0 }]);
const wData: Ref<Meter_Unit[]> = ref([{ date_time: '', id: 0, reading: 0 }]);
const eTotalUsed: Ref<number> = ref(0);
const gTotalUsed: Ref<number> = ref(0);
const wTotalUsed: Ref<number> = ref(0);
const eAmount: Ref<number> = ref(0);
const gAmount: Ref<number> = ref(0);
const wAmount: Ref<number> = ref(0);
const chartOptionsElectricDailyUnits: Ref<ApexOptions | null> = ref(null);
const chartSeriesElectricDailyUnits: Ref<ApexAxisChartSeries | null> = ref(null);
const chartOptionsGasDailyUnits: Ref<ApexOptions | null> = ref(null);
const chartSeriesGasDailyUnits: Ref<ApexAxisChartSeries | null> = ref(null);
const chartOptionsWaterDailyUnits: Ref<ApexOptions | null> = ref(null);
const chartSeriesWaterDailyUnits: Ref<ApexAxisChartSeries | null> = ref(null);
const errorMessage: Ref<string> = ref('');
const tip: Ref<string> = ref('');

type Tips_Keys = 'electricity' | 'gas' | 'water';

onBeforeMount(async () => {
  window.Apex = {
    chart: {
      toolbar: { show: false },
      zoom: { enabled: false },
      selection: { enabled: false },
    },
    fill: {
      colors: ['#777777'],
    },
    markers: {
      colors: ['#000000'],
    },
    grid: { show: false },
    dataLabels: {
      style: {
        colors: ['#000000'],
        fontWeight: 'bold',
        fontSize: '18px',
      },
    },
  };
  const session = supabase.auth.getSession();

  if (!(await session).data.session) return;

  const id = (await useAccountId(undefined))!;

  if (!id) {
    showLoading.value = false;
    return;
  }
  await prepareData(id);
  showData.value = true;

  //[Math.floor(Math.random() * tips.tips.electricity.length)]
  const tipKeys: Tips_Keys[] = ['electricity', 'gas', 'water'];
  const t: Tips_Keys = tipKeys[Math.floor(Math.random() * tipKeys.length)]!;

  const categoryTips = tips.tips[t];
  tip.value = categoryTips[Math.floor(Math.random() * categoryTips.length)] || '';
});

const handleAddId = async () => {
  if (accountId.value.length !== 10) {
    errorMessage.value = 'Invalid Id';
    return;
  }

  const testId = await useGetSinceLastBillingDate(accountId.value + '_electric');
  if (!testId[0]?.id) {
    errorMessage.value = 'Invalid Id';
    return;
  }

  await useAccountId(accountId.value);

  await prepareData(accountId.value);
  showData.value = true;
  showLoading.value = false;
};

function computeUsageSinceBilling(rows: Meter_Unit[]): Meter_Unit[] {
  if (!rows.length) return [];
  const usage: Meter_Unit[] = [];

  // First entry → usage = 0
  //
  if (rows[0]) {
    usage.push({
      id: rows[0].id,
      date_time: rows[0].date_time,
      reading: 0,
    });
  }

  // Subsequent entries → difference from previous
  if (rows.length >= 0) {
    for (let i = 1; i < rows.length; i++) {
      const prev = rows[i - 1]!;
      const curr = rows[i]!;
      usage.push({
        id: curr.id,
        date_time: curr.date_time,
        reading: Number((curr.reading - prev.reading).toFixed(1)),
      });
    }
  }
  return usage;
}

async function prepareData(id: string) {
  eData.value = await useGetMeterUnits(id + '_electric', null, null);
  gData.value = await useGetMeterUnits(id + '_gas', null, null);
  wData.value = await useGetMeterUnits(id + '_water', null, null);

  eData.value = computeUsageSinceBilling(eData.value);
  eTotalUsed.value = eData.value.map((v) => v.reading).reduce((a, b) => a + b, 0);
  chartSeriesElectricDailyUnits.value = [
    { name: 'Electric', data: eData.value.map((v) => v.reading) },
  ];

  chartOptionsElectricDailyUnits.value = setChartOptions(eData.value, 'Electric');

  gData.value = computeUsageSinceBilling(gData.value);
  gTotalUsed.value = gData.value.map((v) => v.reading).reduce((a, b) => a + b, 0);
  chartSeriesGasDailyUnits.value = [
    { name: 'Gas', data: gData.value.map((v) => v.reading * 5.175) },
  ];

  chartOptionsGasDailyUnits.value = setChartOptions(gData.value, 'Gas');
  wData.value = computeUsageSinceBilling(wData.value);
  wTotalUsed.value = wData.value.map((v) => v.reading).reduce((a, b) => a + b, 0);
  chartSeriesWaterDailyUnits.value = [{ name: 'Water', data: wData.value.map((v) => v.reading) }];

  chartOptionsWaterDailyUnits.value = setChartOptions(wData.value, 'Water');
  if (eData.value.length > 0) {
    eAmount.value = useBilling(eData.value[0]?.reading || 0, eTotalUsed.value, UNIT_TYPE.Electric);
    gAmount.value = useBilling(gData.value[0]?.reading || 0, gTotalUsed.value, UNIT_TYPE.Gas);
    wAmount.value = useBilling(wData.value[0]?.reading || 0, wTotalUsed.value, UNIT_TYPE.Water);
    totalAmount.setTotal(eAmount.value + gAmount.value + wAmount.value);
  }
}

function setChartOptions(data: Meter_Unit[], name: string): ApexOptions {
  return {
    chart: {
      id: name,
    },
    xaxis: {
      categories: data.map((v) => formatDateDDMMYY(v.date_time)),
    },
    title: { text: name },
  };
}

function formatDateDDMMYY(iso: string) {
  const d = new Date(iso);
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yy = String(d.getFullYear()).slice(-2);
  return `${dd}-${mm}-${yy}`;
}

watch(
  accountId,
  () => {
    errorMessage.value = '';
  },
  { deep: true },
);
</script>

<script lang="ts">
export default {
  components: {
    apexchart: VueApexCharts,
  },
};
</script>

<template>
  <q-page
    v-if="showData"
    class="column items-center justify-center q-gutter-lg"
    style="width: 100%"
  >
    <q-page-container class="column items-center justify-center">
      <SavingTips :tip />
      <BillEstimated
        :total="totalAmount.total"
        :eAmount
        :gAmount
        :wAmount
        :e-usage="eTotalUsed"
        :g-usage="gTotalUsed * 5.175"
        :w-usage="wTotalUsed"
        :billing-date-days="Math.floor(useTimeDelta(eData[0]?.date_time!).days)"
      />
    </q-page-container>
    <q-page-container class="column items-center justify-center q-gutter-y-sm" style="width: 100%">
      <apexchart
        type="bar"
        height="250"
        :options="chartOptionsElectricDailyUnits"
        :series="chartSeriesElectricDailyUnits"
        style="width: 90%"
      />

      <apexchart
        type="bar"
        height="250"
        :options="chartOptionsGasDailyUnits"
        :series="chartSeriesGasDailyUnits"
        style="width: 90%"
      />

      <apexchart
        type="bar"
        height="250"
        :options="chartOptionsWaterDailyUnits"
        :series="chartSeriesWaterDailyUnits"
        style="width: 90%"
      />
    </q-page-container>
  </q-page>
  <q-page v-else class="column items-center justify-center q-gutter-md">
    <q-page-container class="row items-center">
      <q-input v-model="accountId" label="Enter Account ID" class="text-h5" />
      <q-btn label="Set Id" flat @click="handleAddId" class="text-h5" />
    </q-page-container>
    <p class="text-red text-h6">{{ errorMessage }}</p>
    <q-inner-loading
      :showing="showLoading"
      label="Please wait..."
      label-class="text-teal"
      label-style="font-size: 1.1em"
    />
  </q-page>
</template>
