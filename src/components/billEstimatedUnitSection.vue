<script setup lang="ts">
defineProps<{
  amount: number;
  usage: string;
  icon: string;
  color: { light: string; dark: string };
  avg: number;
}>();
</script>
<template>
  <div
    class="column items-center justify-center q-py-sm"
    :class="'bg-' + color.light"
    style="border-radius: 1rem; width: 80px"
  >
    <q-icon :name="icon" :color="color.dark" size="24px" />
    <p class="text-h6" :class="'text-' + color.dark">${{ Math.ceil(amount) }}</p>
    <p :class="'text-' + color.dark">{{ usage }}</p>
    <p :class="'text-' + color.dark">{{ avg.toFixed(1) }}/day</p>
  </div>
</template>
