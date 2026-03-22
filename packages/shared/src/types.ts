export type UserRole = 'student' | 'company' | 'club_admin' | 'admin';

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  university?: string;
  bio?: string;
  avatar_url?: string;
  role: UserRole;
  is_suspended: boolean;
  created_at: string;
}
