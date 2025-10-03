<script setup lang="ts">
import BillEstimatedUnitSection from './billEstimatedUnitSection.vue';
defineProps<{
  total: number;
  eUsage: number;
  gUsage: number;
  wUsage: number;
  eAmount: number;
  gAmount: number;
  wAmount: number;
  billingDateDays: number;
}>();
</script>

<template>
  <q-card class="q-pa-md generic-border-radius" style="width: 350px" flat>
    <h1 class="text-center text-weight-thin">${{ Math.ceil(total) }}</h1>
    <p class="text-center">{{ billingDateDays }} days since the Billing Date.</p>
    <q-separator />
    <q-card-section class="row justify-between items-center">
      <BillEstimatedUnitSection
        icon="sym_o_electric_bolt"
        :amount="eAmount"
        :usage="eUsage.toFixed(1) + ' kWh'"
        :color="{ light: 'yellow-2', dark: 'yellow-10' }"
        :avg="eUsage / billingDateDays"
      />
      <BillEstimatedUnitSection
        icon="sym_o_local_fire_department"
        :amount="gAmount"
        :usage="gUsage.toFixed(1) + ' kWh'"
        :color="{ light: 'red-2', dark: 'red-10' }"
        :avg="gUsage / billingDateDays"
      />
      <BillEstimatedUnitSection
        icon="sym_o_water_drop"
        :amount="wAmount"
        :usage="wUsage.toFixed(1) + ' CU M'"
        :color="{ light: 'blue-2', dark: 'blue-10' }"
        :avg="wUsage / billingDateDays"
      />
    </q-card-section>
  </q-card>
</template>
