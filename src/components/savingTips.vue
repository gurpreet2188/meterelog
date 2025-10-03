<script setup lang="ts">
defineProps<{ tip: string }>();
</script>
<template>
  <q-card
    class="row no-wrap justify-center items-center content-center rounded bg-green-2 q-pa-sm"
    flat
    style="border-radius: 2rem"
  >
    <q-icon name="sym_o_eco" size="42px" color="green-8" class="col-1" />
    <p class="text-center text-green-8 text-bold q-ma-none col-10" style="line-clamp: 2">
      {{ tip }}
    </p>
  </q-card>
</template>
