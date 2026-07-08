import { Injectable } from '@nestjs/common';
import {
  ErrorCode,
  MFA_REQUIRED_ROLES,
  UserRole,
  UserStatus,
  type AdminCreateUserInput,
  type AdminListUsersQuery,
  type Paginated,
} from '@suluhu/shared';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { AppException } from '../../common/exceptions/app.exception';
import { AuditService } from '../audit/audit.service';
import { PasswordService } from '../auth/services/password.service';
import type { RequestContext } from '../auth/types';

/** A row in the admin user directory. */
export interface AdminUserListItem {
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

/**
 * Administrative user provisioning and directory (SDLC §7.2). Lets admins add
 * accounts with an explicit role and activate/suspend them. Distinct from the
 * therapist onboarding queue, which reviews self-service applications.
 */
@Injectable()
export class AdminUsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly passwords: PasswordService,
    private readonly audit: AuditService,
  ) {}

  async list(query: AdminListUsersQuery): Promise<Paginated<AdminUserListItem>> {
    const { page, pageSize, role, status, search } = query;
    const where: Prisma.UserWhereInput = {
      deletedAt: null,
      ...(role ? { role } : {}),
      ...(status ? { status } : {}),
      ...(search
        ? {
            OR: [
              { email: { contains: search } },
              { firstName: { contains: search } },
              { lastName: { contains: search } },
              { phone: { contains: search } },
            ],
          }
        : {}),
    };

    const [totalItems, users] = await this.prisma.$transaction([
      this.prisma.user.count({ where }),
      this.prisma.user.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
    ]);

    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
    return {
      items: users.map((u) => this.toListItem(u)),
      pagination: {
        page,
        pageSize,
        totalItems,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    };
  }

  async create(
    actor: { id: string; role: UserRole },
    input: AdminCreateUserInput,
    ctx: RequestContext,
  ): Promise<AdminUserListItem> {
    const role = input.role as UserRole;

    // Only a super-admin may mint another admin. Everyone else is capped at
    // provisioning therapists and patients.
    if (role === UserRole.ADMIN && actor.role !== UserRole.SUPER_ADMIN) {
      throw AppException.forbidden('Only a super admin can create administrator accounts');
    }

    const email = input.email.toLowerCase();
    const existing = await this.prisma.user.findFirst({
      where: { OR: [{ email }, { phone: input.phone }] },
    });
    if (existing) {
      throw existing.email === email
        ? AppException.conflict('An account with this email already exists', ErrorCode.AUTH_EMAIL_TAKEN)
        : AppException.conflict('An account with this phone already exists', ErrorCode.AUTH_PHONE_TAKEN);
    }

    const passwordHash = await this.passwords.hash(input.password);
    const now = new Date();
    const user = await this.prisma.user.create({
      data: {
        email,
        phone: input.phone,
        passwordHash,
        role,
        // Admin-provisioned accounts skip the self-service verification flow.
        status: UserStatus.ACTIVE,
        firstName: input.firstName,
        lastName: input.lastName,
        locale: input.locale === 'sw' ? 'sw' : 'en',
        mfaEnabled: MFA_REQUIRED_ROLES.includes(role),
        acceptedTermsAt: now,
        emailVerifiedAt: now,
        phoneVerifiedAt: now,
        ...(role === UserRole.PATIENT
          ? { patientProfile: { create: {} } }
          : role === UserRole.THERAPIST
            ? { therapistProfile: { create: {} } }
            : {}),
      },
    });

    await this.audit.record({
      userId: actor.id,
      action: 'admin.user.create',
      resourceType: 'user',
      resourceId: user.id,
      ...ctx,
      metadata: { role },
    });

    return this.toListItem(user);
  }

  async setStatus(
    actor: { id: string; role: UserRole },
    userId: string,
    status: typeof UserStatus.ACTIVE | typeof UserStatus.SUSPENDED,
    ctx: RequestContext,
  ): Promise<AdminUserListItem> {
    const user = await this.prisma.user.findFirst({ where: { id: userId, deletedAt: null } });
    if (!user) throw AppException.notFound('Account not found');
    if (user.id === actor.id) {
      throw AppException.badRequest('You cannot change the status of your own account');
    }
    // Protect the super-admin tier from being suspended by a regular admin.
    if (user.role === UserRole.SUPER_ADMIN && actor.role !== UserRole.SUPER_ADMIN) {
      throw AppException.forbidden('You do not have permission to modify this account');
    }

    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: { status },
    });

    await this.audit.record({
      userId: actor.id,
      action: 'admin.user.status',
      resourceType: 'user',
      resourceId: userId,
      ...ctx,
      metadata: { status },
    });

    return this.toListItem(updated);
  }

  private toListItem(u: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    role: string;
    status: string;
    mfaEnabled: boolean;
    emailVerifiedAt: Date | null;
    phoneVerifiedAt: Date | null;
    lastLoginAt: Date | null;
    createdAt: Date;
  }): AdminUserListItem {
    return {
      id: u.id,
      firstName: u.firstName,
      lastName: u.lastName,
      email: u.email,
      phone: u.phone,
      role: u.role as UserRole,
      status: u.status,
      mfaEnabled: u.mfaEnabled,
      emailVerified: Boolean(u.emailVerifiedAt),
      phoneVerified: Boolean(u.phoneVerifiedAt),
      lastLoginAt: u.lastLoginAt ? u.lastLoginAt.toISOString() : null,
      createdAt: u.createdAt.toISOString(),
    };
  }
}
