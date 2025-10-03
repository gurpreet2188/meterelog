import { boot } from 'quasar/wrappers';
import { createClient } from '@supabase/supabase-js';
import type { Session } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAKey);

let currentSession: Session | null = null;

export default boot(async ({ router }) => {
  const { data } = await supabase.auth.getSession();
  currentSession = data.session;

  supabase.auth.onAuthStateChange((_event, session) => {
    currentSession = session;
  });
  console.log('AUTHSESSION', currentSession);
  router.beforeEach((to) => {
    if (!currentSession && to.path !== '/AuthLogin') {
      return '/AuthLogin';
    }
  });
});
