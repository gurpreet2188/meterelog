import { UNIT_TYPE } from '../models/billItems.js';

export default function useBilling(
  lastBillUnit: number,
  currentUnit: number,
  billType: UNIT_TYPE,
): number {
  if (currentUnit <= 0) return 0;

  switch (billType) {
    case UNIT_TYPE.Electric: {
      // const lastBillUnit = 1212;
      const delta = getUnitDelta(currentUnit, lastBillUnit);
      if (delta === 0) return delta;
      return delta * 0.2994;
    }
    case UNIT_TYPE.Water: {
      // const lastBillUnit = 77.7;
      const delta = getUnitDelta(currentUnit, lastBillUnit);
      if (delta === 0) return delta;
      return delta * 1.56 + delta * 1.09 + 0.5 * (delta * 1.43);
    }
    case UNIT_TYPE.Gas: {
      // const lastBillUnit = 94;
      const delta = getUnitDelta(currentUnit, lastBillUnit);
      if (delta === 0) return delta;
      return delta * 5.175 * 0.2429;
    }
    default: {
      return 0;
    }
  }
}

function getUnitDelta(currentUnit: number, lastBillUnit: number): number {
  if (currentUnit <= lastBillUnit) return 0;
  return currentUnit - lastBillUnit;
}
