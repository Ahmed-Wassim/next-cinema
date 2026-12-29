export interface PermissionItem {
  id: number;
  label?: string;
  name?: string;
}

export interface PermissionGroup {
  group: string;
  permissions: PermissionItem[];
}

export interface Role {
  id: number;
  name: string;
  permissions_count?: number;
  // Included when fetching single role
  permissions?: { id: number; name: string }[];
}
