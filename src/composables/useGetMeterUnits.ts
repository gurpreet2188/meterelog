import type { Meter_Unit } from 'src/models/dbUnits';
import { supabase } from 'src/boot/supabase';
import type { PostgrestResponse } from '@supabase/supabase-js';

export default async function useGetMeterUnits(
  tableName: string,
  rowLimit: number | null,
  sinceDate: string | null,
): Promise<Meter_Unit[]> {
  const session = supabase.auth.getSession();
  if (!(await session).data.session) return [];
  const { data, error }: PostgrestResponse<Meter_Unit> = await supabase.rpc('get_unit_readings', {
    table_name: tableName,
    row_limit: rowLimit,
    since_date: sinceDate,
  });
  if (error) {
    console.error('RPC Error: ', error.message);
    return [];
  }

  return data;
}
