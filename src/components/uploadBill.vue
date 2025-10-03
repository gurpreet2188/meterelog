<script lang="ts" setup>
import type { ValidationRule } from 'quasar';

defineProps<{ rules: ValidationRule[]; errorMessage: string }>();
const billPDF = defineModel<File | null>();
</script>

<template>
  <q-file v-model="billPDF" label="Upload PDF" :rules="rules" :error-message="errorMessage" />
</template>
