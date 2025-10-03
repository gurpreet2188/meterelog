import { defineStore } from 'pinia';

export const useTotalAmount = defineStore('totaleAmount', {
  state: () => ({ total: 0 }),
  actions: {
    setTotal(newTotal: number) {
      this.total = newTotal;
    },
  },
});
