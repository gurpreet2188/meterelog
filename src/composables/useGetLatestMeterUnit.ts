import type { PostgrestSingleResponse } from '@supabase/supabase-js';
import { supabase } from 'src/boot/supabase';
import type { Meter_Unit } from 'src/models/dbUnits';

export default async function useLastMeterUnit(tableName: string): Promise<Meter_Unit | null> {
  const session = supabase.auth.getSession();
  if (!(await session).data.session) return null;
  const { data, error }: PostgrestSingleResponse<Meter_Unit> = await supabase.rpc(
    'get_last_unit_entry',
    { table_name: tableName },
  );

  if (error) {
    console.error('RPC Error: ', error.message);
    return null;
  }

  return data;
}
