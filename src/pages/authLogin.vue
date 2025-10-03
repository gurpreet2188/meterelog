<script lang="ts" setup>
import { supabase } from 'src/boot/supabase.js';
import { ref } from 'vue';
import type { Ref } from 'vue';
import { onMounted } from 'vue';
import { watch } from 'vue';
import { App } from '@capacitor/app';
import type { PluginListenerHandle } from '@capacitor/core';
import { useRouter } from 'vue-router';
import { Browser } from '@capacitor/browser';
import { onUnmounted } from 'vue';
import type { AuthError, Session } from '@supabase/supabase-js';

const router = useRouter();
const urlListener: Ref<PluginListenerHandle | null> = ref(null);
const isLoggedIn: Ref<boolean> = ref(false);
const session: Ref<
  | {
      data: {
        session: Session;
      };
      error: null;
    }
  | {
      data: {
        session: null;
      };
      error: AuthError;
    }
  | {
      data: {
        session: null;
      };
      error: null;
    }
  | null
> = ref(null);
onMounted(async () => {
  session.value = await supabase.auth.getSession();
  watch(
    session,
    () => {
      if (session.value!.data.session) {
        isLoggedIn.value = true;
        return;
      }
    },
    { deep: true, immediate: true },
  );
});

async function loginGoogle() {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: 'com.meterlog://login-callback',
      queryParams: {
        access_type: 'offline',
        prompt: 'consent',
      },
      skipBrowserRedirect: true,
    },
  });
  if (data?.url) {
    await Browser.open({ url: data?.url });
  }
  if (error) console.error(error.message);
}

async function handleSignout() {
  const { error } = await supabase.auth.signOut();
  if (!error) {
    isLoggedIn.value = false;
  }
}

onMounted(async () => {
  urlListener.value = await App.addListener('appUrlOpen', (event) => {
    const url = event.url;
    if (url.startsWith('com.meterlog://login-callback')) {
      Browser.close().catch((err) => console.error('In-App Browser Error: ', err));
      const parsed = new URL(url.replace('#', '?'));

      const access_token = parsed.searchParams.get('access_token');
      const refresh_token = parsed.searchParams.get('refresh_token');
      if (access_token && refresh_token) {
        // const { data, error }: AuthResponse | null = null;

        supabase.auth
          .setSession({
            access_token,
            refresh_token,
          })
          .then((d) => {
            if (d.error) {
              console.error('Failed to set session:', d.error.message);
            } else {
              router.push('/').catch((err) => console.error(err));
            }
          })
          .catch((err) => console.error('Supabase Auth Error: ', err));
      }
    }
  });
});

onUnmounted(async () => {
  if (urlListener.value) {
    await urlListener.value.remove();
  }
});
</script>
<template>
  <q-page class="flex flex-center">
    <q-card class="q-pa-lg" v-if="!isLoggedIn">
      <q-card-section>
        <div class="text-h6">Login</div>
      </q-card-section>

      <q-card-actions align="center">
        <q-btn label="Login with Google" color="primary" @click="loginGoogle" />
        <!-- <q-btn v-else label="Logout" color="primary" @click="handleSignout" /> -->
      </q-card-actions>
    </q-card>
    <q-card v-else>
      <q-card-section class="column items-center justify-center q-gutter-md">
        <p>Email: {{ session?.data.session?.user.email! }}</p>
        <q-btn label="Logout" color="primary" @click="handleSignout" />
      </q-card-section>
    </q-card>
  </q-page>
</template>
