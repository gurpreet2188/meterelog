import { supabase } from 'src/boot/supabase';
import type { Insert_Unit } from 'src/models/dbUnits';

export default async function useInsertMeterUnits(insertVals: Insert_Unit): Promise<boolean> {
  const session = supabase.auth.getSession();
  if (!(await session).data.session) return false;
  const { error } = await supabase.rpc('insert_unit_reading', insertVals);
  if (error) {
    console.error('RPC error: ', error.message);
    return false;
  }
  return true;
}
