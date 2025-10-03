export type DB_Units = {
  id: number;
  electric: DB_Unit;
  water: DB_Unit;
  gas: DB_Unit;
  date: string;
};

export type DB_Unit = {
  units: number;
  amount: number;
};

export type Insert_Unit = {
  table_name: string;
  reading: number;
  date_time?: string;
  billing_date?: boolean;
};

export type Meter_Units = {
  electric: Meter_Unit;
  gas: Meter_Unit;
  water: Meter_Unit;
};

export type Meter_Unit = {
  id: number;
  reading: number;
  date_time: string;
  billing_date?: boolean | undefined;
};
