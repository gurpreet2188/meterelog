import { supabase } from 'src/boot/supabase';
export default async function useCreateMeterUnitsTable(name: string) {
  const session = supabase.auth.getSession();
  if (!(await session).data.session) return;
  const { error } = await supabase.rpc('create_unit_table', { table_name: name });
  if (error) throw error;
}
