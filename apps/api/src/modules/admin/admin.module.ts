import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { TherapistsModule } from '../therapists/therapists.module';
import { AdminTherapistsController } from './admin-therapists.controller';
import { AdminTherapistsService } from './admin-therapists.service';
import { AdminAlertsController } from './admin-alerts.controller';
import { AdminAlertsService } from './admin-alerts.service';
import { AdminUsersController } from './admin-users.controller';
import { AdminUsersService } from './admin-users.service';

/**
 * Admin operations. Imports TherapistsModule to reuse the CPB verification
 * provider as a final approval gate, and AuthModule for the password hasher
 * used when provisioning accounts.
 */
@Module({
  imports: [TherapistsModule, AuthModule],
  controllers: [AdminTherapistsController, AdminAlertsController, AdminUsersController],
  providers: [AdminTherapistsService, AdminAlertsService, AdminUsersService],
})
export class AdminModule {}
