<script lang="ts" setup>
defineProps<{ unitName: string; timeDiff: string; lastUnit: string; errorMessage: string }>();
const unit = defineModel<number>();
</script>

<template>
  <!-- <q-card class="q-gutter-md q-pa-md" flat> -->
  <q-input
    type="number"
    step="any"
    v-model="unit"
    :label="unitName"
    :error="errorMessage.length > 0"
    :error-message="errorMessage"
    class="text-h5 bg-grey-2 q-pa-sm rounded-md"
  />
  <p class="text-h6">{{ timeDiff }} : {{ lastUnit }}</p>
  <!-- </q-card> -->
</template>
