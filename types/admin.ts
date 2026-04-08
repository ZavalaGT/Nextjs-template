/** Permission from API */
export interface Permission {
  id: string;
  code: string;
  name: string;
  description: string | null;
  module: string;
}

/** Role from API */
export interface Role {
  id: string;
  name: string;
  description: string;
  is_system: boolean;
  company_id: string;
  permissions: Permission[];
  created_at: string;
  updated_at: string;
  status: string;
}
