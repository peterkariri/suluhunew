import { Body, Controller, Get, Param, Patch, Post, Query, Req } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  UserRole,
  adminCreateUserSchema,
  adminListUsersQuerySchema,
  adminUpdateUserStatusSchema,
  uuidSchema,
  type AdminCreateUserInput,
  type AdminListUsersQuery,
  type AdminUpdateUserStatusInput,
  type AuthUser,
} from '@suluhu/shared';
import type { Request } from 'express';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import { buildRequestContext } from '../../common/http/request-context';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { AdminUsersService } from './admin-users.service';

@ApiTags('Admin · Users')
@Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
@Controller('admin/users')
export class AdminUsersController {
  constructor(private readonly users: AdminUsersService) {}

  @Get()
  @ApiOperation({ summary: 'List/search platform users (filter by role & status)' })
  list(@Query(new ZodValidationPipe(adminListUsersQuerySchema)) query: AdminListUsersQuery) {
    return this.users.list(query);
  }

  @Post()
  @ApiOperation({ summary: 'Provision a new user account with an assigned role' })
  create(
    @Body(new ZodValidationPipe(adminCreateUserSchema)) dto: AdminCreateUserInput,
    @CurrentUser() actor: AuthUser,
    @Req() req: Request,
  ) {
    return this.users.create({ id: actor.id, role: actor.role }, dto, buildRequestContext(req));
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Activate or suspend a user account' })
  setStatus(
    @Param('id', new ZodValidationPipe(uuidSchema)) id: string,
    @Body(new ZodValidationPipe(adminUpdateUserStatusSchema)) dto: AdminUpdateUserStatusInput,
    @CurrentUser() actor: AuthUser,
    @Req() req: Request,
  ) {
    return this.users.setStatus(
      { id: actor.id, role: actor.role },
      id,
      dto.status,
      buildRequestContext(req),
    );
  }
}
