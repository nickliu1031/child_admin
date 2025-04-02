export interface Account {
  account_id: number;
  version: number;
  created_by: number;
  date_created: Date;
  last_updated_by: number;
  last_updated: Date;
  unit_id: number;
  username: string;
  c_name: string;
  idno: string;
  email: string;
  cellphone: string;
  password_hash: string;
  password_salt: string;
  effdt: Date;
  enddt: Date;
  note: string;
  status: string;
  cntcode: string;
  twnspcode: string;
  vilgcode: string;
  addr: string;
  is_first: boolean;
  role_type: string;
  organname: string;
  logintime: Date;
}
