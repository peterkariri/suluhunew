'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  UserRole,
  UserStatus,
  adminCreateUserSchema,
  type AdminCreateUserInput,
} from '@suluhu/shared';
import { ShieldCheck, UserPlus } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { PageHeading } from '@/components/app/stat-card';
import { adminUsersApi, type AdminUser } from '@/lib/api/admin-users-api';
import { ApiClientError } from '@/lib/api-client';
import { useAuth } from '@/lib/auth/auth-context';
import { formatDate, humanizeEnum } from '@/lib/format';

const roleTone: Record<string, string> = {
  PATIENT: 'bg-surface-container text-on-surface-variant',
  THERAPIST: 'bg-secondary-container/50 text-on-secondary-container',
  ADMIN: 'bg-primary-container/60 text-on-primary-container',
  SUPER_ADMIN: 'bg-primary-container/60 text-on-primary-container',
};

export default function AdminUsersPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [roleFilter, setRoleFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);

  const isSuperAdmin = user?.role === UserRole.SUPER_ADMIN;

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users', roleFilter, statusFilter, search],
    queryFn: () =>
      adminUsersApi.list({
        role: (roleFilter || undefined) as UserRole | undefined,
        status: (statusFilter || undefined) as (typeof UserStatus)[keyof typeof UserStatus] | undefined,
        search: search.trim() || undefined,
        pageSize: 50,
      }),
  });

  const setStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'ACTIVE' | 'SUSPENDED' }) =>
      adminUsersApi.setStatus(id, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-users'] }),
  });

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageHeading
          title="User management"
          subtitle="Provision accounts, assign roles, and manage access to the platform."
        />
        <Button onClick={() => setShowForm((v) => !v)} className="gap-2">
          <UserPlus className="h-4 w-4" aria-hidden />
          {showForm ? 'Close' : 'Add user'}
        </Button>
      </div>

      {showForm && (
        <AddUserForm
          allowAdmin={isSuperAdmin}
          onCreated={() => {
            setShowForm(false);
            void queryClient.invalidateQueries({ queryKey: ['admin-users'] });
          }}
        />
      )}

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <Field label="Search" htmlFor="search">
          <Input
            id="search"
            placeholder="Name, email, or phone"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </Field>
        <Field label="Role" htmlFor="roleFilter">
          <Select id="roleFilter" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
            <option value="">All roles</option>
            {Object.values(UserRole).map((r) => (
              <option key={r} value={r}>
                {humanizeEnum(r)}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Status" htmlFor="statusFilter">
          <Select
            id="statusFilter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All statuses</option>
            {Object.values(UserStatus).map((s) => (
              <option key={s} value={s}>
                {humanizeEnum(s)}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      {isLoading ? (
        <p className="mt-6 text-on-surface-variant">Loading…</p>
      ) : !data || data.items.length === 0 ? (
        <Card className="mt-6 p-10 text-center text-on-surface-variant">No users match these filters.</Card>
      ) : (
        <Card className="mt-6 divide-y divide-outline-variant">
          {data.items.map((u) => (
            <UserRow
              key={u.id}
              u={u}
              isSelf={u.id === user?.id}
              busy={setStatusMutation.isPending}
              onSetStatus={(status) => setStatusMutation.mutate({ id: u.id, status })}
            />
          ))}
        </Card>
      )}
    </div>
  );
}

function UserRow({
  u,
  isSelf,
  busy,
  onSetStatus,
}: {
  u: AdminUser;
  isSelf: boolean;
  busy: boolean;
  onSetStatus: (status: 'ACTIVE' | 'SUSPENDED') => void;
}) {
  const suspended = u.status === UserStatus.SUSPENDED;
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 p-4">
      <div className="min-w-0">
        <p className="flex items-center gap-2 font-medium text-on-surface">
          {`${u.firstName} ${u.lastName}`.trim() || u.email}
          {u.mfaEnabled && <ShieldCheck className="h-4 w-4 text-tertiary" aria-label="MFA enabled" />}
        </p>
        <p className="truncate text-sm text-on-surface-variant">
          {u.email} · {u.phone}
        </p>
      </div>
      <div className="flex items-center gap-3">
        <span className={`rounded-full px-2 py-0.5 text-xs ${roleTone[u.role] ?? ''}`}>
          {humanizeEnum(u.role)}
        </span>
        <span
          className={`rounded-full px-2 py-0.5 text-xs ${
            u.status === UserStatus.ACTIVE
              ? 'bg-secondary-container/50 text-on-secondary-container'
              : 'bg-error-container text-on-error-container'
          }`}
        >
          {humanizeEnum(u.status)}
        </span>
        <span className="hidden text-sm text-on-surface-variant md:inline">
          {u.lastLoginAt ? `Last seen ${formatDate(u.lastLoginAt)}` : `Added ${formatDate(u.createdAt)}`}
        </span>
        {!isSelf && u.role !== UserRole.SUPER_ADMIN && (
          <Button
            size="sm"
            variant={suspended ? 'secondary' : 'destructive'}
            disabled={busy}
            onClick={() => onSetStatus(suspended ? 'ACTIVE' : 'SUSPENDED')}
          >
            {suspended ? 'Reactivate' : 'Suspend'}
          </Button>
        )}
      </div>
    </div>
  );
}

function AddUserForm({
  allowAdmin,
  onCreated,
}: {
  allowAdmin: boolean;
  onCreated: () => void;
}) {
  const [formError, setFormError] = useState<string | null>(null);
  const form = useForm<AdminCreateUserInput>({
    resolver: zodResolver(adminCreateUserSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      password: '',
      role: UserRole.PATIENT,
      locale: 'en',
    },
  });
  const e = form.formState.errors;

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(null);
    try {
      await adminUsersApi.create(values);
      form.reset();
      onCreated();
    } catch (err) {
      if (err instanceof ApiClientError && err.details) {
        for (const [field, messages] of Object.entries(err.details)) {
          form.setError(field as keyof AdminCreateUserInput, { message: messages[0] });
        }
      }
      setFormError(err instanceof ApiClientError ? err.message : 'Unable to create user. Try again.');
    }
  });

  return (
    <Card className="mt-6">
      <CardHeader>
        <CardTitle>Add a new user</CardTitle>
        <CardDescription>
          The account is activated immediately. Share the temporary password securely — the user can
          change it after signing in.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {formError && (
          <Alert variant="error" className="mb-4">
            {formError}
          </Alert>
        )}
        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="First name" htmlFor="firstName" error={e.firstName?.message}>
              <Input id="firstName" {...form.register('firstName')} />
            </Field>
            <Field label="Last name" htmlFor="lastName" error={e.lastName?.message}>
              <Input id="lastName" {...form.register('lastName')} />
            </Field>
            <Field label="Email" htmlFor="email" error={e.email?.message}>
              <Input id="email" type="email" {...form.register('email')} />
            </Field>
            <Field label="Phone" htmlFor="phone" error={e.phone?.message}>
              <Input id="phone" placeholder="+2547…" {...form.register('phone')} />
            </Field>
            <Field label="Role" htmlFor="role" error={e.role?.message}>
              <Select id="role" {...form.register('role')}>
                <option value={UserRole.PATIENT}>Normal user (Patient)</option>
                <option value={UserRole.THERAPIST}>Therapist</option>
                {allowAdmin && <option value={UserRole.ADMIN}>Administrator</option>}
              </Select>
            </Field>
            <Field label="Temporary password" htmlFor="password" error={e.password?.message}>
              <Input id="password" type="text" autoComplete="off" {...form.register('password')} />
            </Field>
          </div>
          <div className="flex justify-end">
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? 'Creating…' : 'Create user'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
