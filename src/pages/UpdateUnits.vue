<script lang="ts" setup>
import EnterUnit from 'src/components/enterUnit.vue';
import useGetLatestMeterUnit from 'src/composables/useGetLatestMeterUnit.js';
import type { Insert_Unit, Meter_Unit } from '../models/dbUnits.js';
import { ref } from 'vue';
import type { Ref } from 'vue';
import useAccountId from 'src/composables/useAccountId';
import { onBeforeMount } from 'vue';
import useInsertMeterUnits from 'src/composables/useInsertMeterUnits';

const electricUnit = ref();
const gasUnit = ref();
const waterUnit = ref();
const electricLastEntry: Ref<Meter_Unit> = ref({ date_time: '', id: 0, reading: 0 });
const gasLastEntry: Ref<Meter_Unit> = ref({ date_time: '', id: 0, reading: 0 });
const waterLastEntry: Ref<Meter_Unit> = ref({ date_time: '', id: 0, reading: 0 });
const electricError = ref('');
const gasError = ref('');
const waterError = ref('');
const timeDiff = ref('');
const accountId: Ref<string | null> = ref(null);
const errorMessage: Ref<string | null> = ref(null);
const showLoading: Ref<boolean> = ref(false);
const dataSent: Ref<boolean> = ref(false);

onBeforeMount(async () => {
  accountId.value = await useAccountId(undefined);
  electricLastEntry.value = (await useGetLatestMeterUnit(accountId.value + '_electric'))!;
  gasLastEntry.value = (await useGetLatestMeterUnit(accountId.value + '_gas'))!;
  waterLastEntry.value = (await useGetLatestMeterUnit(accountId.value + '_water'))!;
  const tempTimeDiff = getTimeDelta(electricLastEntry.value.date_time);
  if (tempTimeDiff.days >= 1) {
    timeDiff.value = Math.ceil(tempTimeDiff.days) + ' day(s)';
  } else {
    timeDiff.value = Math.ceil(tempTimeDiff.hours) + ' hour(s)';
  }
});

const doneBtn = async () => {
  errorMessage.value = null;
  showLoading.value = true;
  if (electricLastEntry.value?.reading > electricUnit.value) {
    electricError.value = 'Incorrect Value';
  } else {
    electricError.value = '';
  }
  if (gasLastEntry.value?.reading > gasUnit.value) {
    gasError.value = 'Incorrect Value';
  } else {
    gasError.value = '';
  }
  if (waterLastEntry.value?.reading > waterUnit.value) {
    waterError.value = 'Incorrect Value';
  } else {
    waterError.value = '';
  }

  if (electricError.value.length > 0 || gasError.value.length > 0 || waterError.value.length > 0) {
    showLoading.value = false;
    return;
  }

  if (accountId.value) {
    const eData: Insert_Unit = {
      table_name: accountId.value + '_electric',
      reading: electricUnit.value,
    };
    const gData: Insert_Unit = {
      table_name: accountId.value + '_gas',
      reading: gasUnit.value,
    };
    const wData: Insert_Unit = {
      table_name: accountId.value + '_water',
      reading: waterUnit.value,
    };

    const eSent = await useInsertMeterUnits(eData);
    const gSent = await useInsertMeterUnits(gData);
    const wSent = await useInsertMeterUnits(wData);

    if (!eSent || !gSent || !wSent) {
      errorMessage.value = 'Something went wrong, try again later.';
    } else {
      dataSent.value = true;
    }
  }
  showLoading.value = false;
};

function getTimeDelta(oldTime: string) {
  const t1 = new Date(oldTime).getTime();
  const t2 = Date.now();
  const deltaMs = Math.abs(t2 - t1);

  return {
    minutes: deltaMs / (1000 * 60),
    hours: deltaMs / (1000 * 60 * 60),
    days: deltaMs / (1000 * 60 * 60 * 24),
  };
}
</script>

<template>
  <q-page class="flex column q-gutter-md q-pa-md">
    <p class="text-red text-center text-bold text-h6">{{ errorMessage }}</p>
    <EnterUnit
      v-model="electricUnit"
      unit-name="Electric"
      :time-diff="timeDiff"
      :last-unit="electricLastEntry.reading + ' kWh'"
      :error-message="electricError"
    />
    <EnterUnit
      v-model="gasUnit"
      unit-name="Gas"
      :time-diff="timeDiff"
      :last-unit="gasLastEntry.reading + ' kWh'"
      :error-message="gasError"
    />
    <EnterUnit
      v-model="waterUnit"
      unit-name="Water"
      :time-diff="timeDiff"
      :last-unit="waterLastEntry.reading + ' Cubic Meter'"
      :error-message="waterError"
    />

    <q-btn v-if="!dataSent" @click="doneBtn" label="Update" />
    <p v-else>Data Sent Sucessfully!</p>
    <q-inner-loading :showing="showLoading">
      <q-spinner-gears size="50px" color="primary" />
    </q-inner-loading>
  </q-page>
</template>
