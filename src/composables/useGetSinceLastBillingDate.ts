import type { Meter_Unit } from 'src/models/dbUnits';
import { supabase } from 'src/boot/supabase';
import type { PostgrestResponse } from '@supabase/supabase-js';

export default async function useGetSinceLastBillingDate(tableName: string): Promise<Meter_Unit[]> {
  const session = supabase.auth.getSession();
  if (!(await session).data.session) return [];
  const { data, error }: PostgrestResponse<Meter_Unit> = await supabase.rpc(
    'get_rows_since_last_billing',
    { table_name: tableName },
  );
  if (error) {
    console.error('RPC Error: ', error.message);
    return [];
  }

  return data;
}
