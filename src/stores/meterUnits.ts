import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { UNIT_TYPE } from 'src/models/billItems';
export const useMeterUnits = defineStore('meterUnits', () => {
  const meterUnits = ref<UNIT_TYPE | null>(null);

  function setMeterUnits(mUnits: UNIT_TYPE) {
    meterUnits.value = mUnits;
  }

  return { meterUnits, setMeterUnits };
});

export const useLastMeterUnits = defineStore('lastMeterUnits', () => {
  const lastMeterUnits = ref<UNIT_TYPE | null>(null);

  function setLastMeterUnits(lUnits: UNIT_TYPE) {
    lastMeterUnits.value = lUnits;
  }

  return { lastMeterUnits, setLastMeterUnits };
});
