import { Injectable } from '@nestjs/common';
import {
  TherapistVerificationStatus,
  UserStatus,
  type Paginated,
  type TherapistSearchQuery,
} from '@suluhu/shared';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { AppException } from '../../common/exceptions/app.exception';
import { toStringArray } from '../../common/json/json-array';

export interface TherapistCard {
  id: string;
  firstName: string;
  lastName: string;
  title: string | null;
  gender: string | null;
  specialties: string[];
  languages: string[];
  yearsExperience: number | null;
  sessionRateKsh: number | null;
  ratingAvg: number;
  ratingCount: number;
  bioSnippet: string | null;
  profilePhotoUrl: string | null;
}

export interface TherapistDetail extends TherapistCard {
  bio: string | null;
  sessionsCompleted: number;
  availability: { dayOfWeek: number; startTime: string; endTime: string }[];
}

@Injectable()
export class DiscoveryService {
  constructor(private readonly prisma: PrismaService) {}

  async search(query: TherapistSearchQuery): Promise<Paginated<TherapistCard>> {
    const where: Prisma.TherapistProfileWhereInput = {
      deletedAt: null,
      verificationStatus: TherapistVerificationStatus.APPROVED,
      user: { is: { status: UserStatus.ACTIVE, deletedAt: null } },
    };

    // NOTE: specialties/languages are JSON arrays under SQLite, which has no
    // scalar-list operators (`has`/`hasSome`). We filter those in application
    // code below. `contains` is case-insensitive by default on SQLite for
    // ASCII, so no `mode: 'insensitive'` (unsupported on SQLite) is needed.
    if (query.gender) where.gender = query.gender;
    if (query.minPrice != null || query.maxPrice != null) {
      where.sessionRateKsh = {
        ...(query.minPrice != null ? { gte: query.minPrice } : {}),
        ...(query.maxPrice != null ? { lte: query.maxPrice } : {}),
      };
    }
    if (query.q) {
      const q = query.q;
      where.OR = [
        { title: { contains: q } },
        { bio: { contains: q } },
        { user: { is: { firstName: { contains: q } } } },
        { user: { is: { lastName: { contains: q } } } },
      ];
    }

    const orderBy = this.orderBy(query.sort);
    const skip = (query.page - 1) * query.pageSize;

    // Fetch all rows matching the DB-level predicate, then apply the JSON-array
    // filters and paginate in memory. The approved-therapist set is small, so
    // this is fine while the platform runs on a local SQLite file.
    const allRows = await this.prisma.therapistProfile.findMany({
      where,
      orderBy,
      include: { user: { select: { firstName: true, lastName: true } } },
    });

    const matched = allRows.filter((r) => {
      if (query.specialty && !toStringArray(r.specialties).includes(query.specialty)) return false;
      if (query.language && !toStringArray(r.languages).includes(query.language)) return false;
      return true;
    });

    const totalItems = matched.length;
    const rows = matched.slice(skip, skip + query.pageSize);

    const items = rows.map((r) => this.toCard(r));
    const totalPages = Math.max(1, Math.ceil(totalItems / query.pageSize));
    return {
      items,
      pagination: {
        page: query.page,
        pageSize: query.pageSize,
        totalItems,
        totalPages,
        hasNextPage: query.page < totalPages,
        hasPreviousPage: query.page > 1,
      },
    };
  }

  async getPublicProfile(id: string): Promise<TherapistDetail> {
    const row = await this.prisma.therapistProfile.findFirst({
      where: {
        id,
        deletedAt: null,
        verificationStatus: TherapistVerificationStatus.APPROVED,
        user: { is: { status: UserStatus.ACTIVE } },
      },
      include: {
        user: { select: { firstName: true, lastName: true } },
        availability: {
          where: { isAvailable: true },
          orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
        },
      },
    });
    if (!row) throw AppException.notFound('Therapist not found');

    return {
      ...this.toCard(row),
      bio: row.bio,
      sessionsCompleted: row.sessionsCompleted,
      availability: row.availability.map((a) => ({
        dayOfWeek: a.dayOfWeek,
        startTime: a.startTime,
        endTime: a.endTime,
      })),
    };
  }

  private orderBy(sort: TherapistSearchQuery['sort']): Prisma.TherapistProfileOrderByWithRelationInput {
    switch (sort) {
      case 'price_asc':
        return { sessionRateKsh: 'asc' };
      case 'price_desc':
        return { sessionRateKsh: 'desc' };
      case 'experience':
        return { yearsExperience: 'desc' };
      default:
        return { ratingAvg: 'desc' };
    }
  }

  private toCard(row: {
    id: string;
    title: string | null;
    gender: string | null;
    specialties: unknown;
    languages: unknown;
    yearsExperience: number | null;
    sessionRateKsh: number | null;
    ratingAvg: number;
    ratingCount: number;
    bio: string | null;
    profilePhotoUrl: string | null;
    user: { firstName: string; lastName: string };
  }): TherapistCard {
    return {
      id: row.id,
      firstName: row.user.firstName,
      lastName: row.user.lastName,
      title: row.title,
      gender: row.gender,
      specialties: toStringArray(row.specialties),
      languages: toStringArray(row.languages),
      yearsExperience: row.yearsExperience,
      sessionRateKsh: row.sessionRateKsh,
      ratingAvg: row.ratingAvg,
      ratingCount: row.ratingCount,
      bioSnippet: row.bio ? row.bio.slice(0, 160) : null,
      profilePhotoUrl: row.profilePhotoUrl,
    };
  }
}
