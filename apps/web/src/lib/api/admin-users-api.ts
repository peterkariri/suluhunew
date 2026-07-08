import type {
  AdminCreateUserInput,
  AdminListUsersQuery,
  Paginated,
  UserRole,
} from '@suluhu/shared';
import { apiFetch } from '@/lib/api-client';
import { tokenStore } from '@/lib/auth/token-store';

export interface AdminUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: UserRole;
  status: string;
  mfaEnabled: boolean;
  emailVerified: boolean;
  phoneVerified: boolean;
  lastLoginAt: string | null;
  createdAt: string;
}

function auth() {
  return tokenStore.access ?? undefined;
}

export const adminUsersApi = {
  list(params: Partial<AdminListUsersQuery> = {}) {
    const sp = new URLSearchParams();
    if (params.role) sp.set('role', params.role);
    if (params.status) sp.set('status', params.status);
    if (params.search) sp.set('search', params.search);
    if (params.page) sp.set('page', String(params.page));
    if (params.pageSize) sp.set('pageSize', String(params.pageSize));
    const qs = sp.toString();
    return apiFetch<Paginated<AdminUser>>(`/admin/users${qs ? `?${qs}` : ''}`, {
      accessToken: auth(),
    });
  },

  create(input: AdminCreateUserInput) {
    return apiFetch<AdminUser>('/admin/users', {
      method: 'POST',
      body: input,
      accessToken: auth(),
    });
  },

  setStatus(id: string, status: 'ACTIVE' | 'SUSPENDED') {
    return apiFetch<AdminUser>(`/admin/users/${id}/status`, {
      method: 'PATCH',
      body: { status },
      accessToken: auth(),
    });
  },
};
