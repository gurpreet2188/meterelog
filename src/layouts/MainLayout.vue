<script setup lang="ts">
import { Network } from '@capacitor/network';
import { ref, type Ref } from 'vue';
import type { NavItem } from '../models/navItem.js';
import type { PluginListenerHandle } from '@capacitor/core';
import { onMounted } from 'vue';
import { onUnmounted } from 'vue';
// const leftDrawerOpen = ref(false);
const isInternetActive: Ref<boolean> = ref(false);
const networkStatusListener: Ref<PluginListenerHandle | null> = ref(null);
onMounted(async () => {
  isInternetActive.value = (await Network.getStatus()).connected;
  networkStatusListener.value = await Network.addListener('networkStatusChange', (status) => {
    console.log('NETWORK: ', status.connected);
    isInternetActive.value = status.connected;
  });
});

onUnmounted(async () => {
  if (networkStatusListener.value) {
    await networkStatusListener.value.remove();
  }
});
const navItems: NavItem[] = [
  {
    label: 'Home',
    to: '/',
    icon: 'sym_o_home',
  },
  {
    label: 'Update Units',
    to: '/UpdateUnits',
    icon: 'sym_o_gas_meter',
  },
  {
    label: 'Upload Bill',
    to: '/UploadNewBill',
    icon: 'sym_o_upload_file',
  },
];
</script>

<template>
  <q-layout view="hHh lpR fFf">
    <q-header elevated class="q-pt-xl">
      <q-toolbar>
        <q-toolbar-title>Meter Log</q-toolbar-title>
        <q-btn flat dense round icon="sym_o_account_circle" aria-label="Menu" to="/authLogin" />
      </q-toolbar>
    </q-header>
    <q-footer elevated>
      <q-tabs align="center" switch-indicator narrow-indicator style="height: 5rem">
        <q-route-tab
          v-for="item in navItems"
          :key="item.label"
          :name="item.label"
          :icon="item.icon"
          :to="item.to"
          ripple
          exact
        />
      </q-tabs>
    </q-footer>
    <q-page-container v-if="isInternetActive">
      <router-view />
    </q-page-container>

    <q-page-container v-else class="row items-center justify-center" style="height: 100dvh">
      <p class="text-red text-h4 text-bold">No Internet!</p>
    </q-page-container>
  </q-layout>
</template>
