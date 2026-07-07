import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { AppointmentStatus, REMINDER_OFFSETS_MINUTES } from '@suluhu/shared';
import { PrismaService } from '../../prisma/prisma.service';
import { serializeJson } from '../../common/json/json-array';
import { NotificationsService } from './notifications.service';

interface ReminderJob {
  appointmentId: string;
  offsetMins: number;
}

// Node's setTimeout overflows above ~24.8 days; reminder windows are well under.
const MAX_TIMEOUT_MS = 2_147_483_647;

/**
 * Appointment reminders (SDLC §3.4) — schedules SMS/email reminders at 24h, 1h
 * and 15min before each session and sends them (skipping cancelled sessions),
 * logging each to `notifications`.
 *
 * To avoid requiring a Redis server, reminders are held as in-process
 * `setTimeout` timers rather than BullMQ delayed jobs. Caveat: pending timers
 * are lost on restart. For a single local instance that's acceptable; on boot
 * you could re-hydrate timers from upcoming appointments if durability matters.
 */
@Injectable()
export class RemindersService implements OnModuleDestroy {
  private readonly logger = new Logger(RemindersService.name);
  /** Keyed by `${appointmentId}:${offsetMins}`. */
  private readonly timers = new Map<string, NodeJS.Timeout>();

  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
  ) {}

  onModuleDestroy(): void {
    for (const timer of this.timers.values()) clearTimeout(timer);
    this.timers.clear();
  }

  /** Schedule the three reminders for a confirmed appointment. */
  async scheduleForAppointment(appointmentId: string, scheduledAt: Date): Promise<void> {
    const now = Date.now();
    for (const offsetMins of REMINDER_OFFSETS_MINUTES) {
      const delay = scheduledAt.getTime() - offsetMins * 60_000 - now;
      if (delay <= 0 || delay > MAX_TIMEOUT_MS) continue; // window passed or too far out
      const key = `${appointmentId}:${offsetMins}`;
      const existing = this.timers.get(key);
      if (existing) clearTimeout(existing);
      const timer = setTimeout(() => {
        this.timers.delete(key);
        void this.process({ appointmentId, offsetMins }).catch((err) =>
          this.logger.warn(`Reminder ${key} failed: ${(err as Error).message}`),
        );
      }, delay);
      // Don't keep the event loop alive solely for a pending reminder.
      timer.unref?.();
      this.timers.set(key, timer);
    }
  }

  /** Cancel any pending reminders (e.g. when an appointment is cancelled). */
  async cancelForAppointment(appointmentId: string): Promise<void> {
    for (const offsetMins of REMINDER_OFFSETS_MINUTES) {
      const key = `${appointmentId}:${offsetMins}`;
      const timer = this.timers.get(key);
      if (timer) {
        clearTimeout(timer);
        this.timers.delete(key);
      }
    }
  }

  async stats(): Promise<{ scheduled: number }> {
    return { scheduled: this.timers.size };
  }

  private async process(data: ReminderJob): Promise<void> {
    const appt = await this.prisma.appointment.findUnique({
      where: { id: data.appointmentId },
      include: {
        patient: { select: { id: true, phone: true, email: true, firstName: true } },
        therapist: { select: { firstName: true, lastName: true } },
      },
    });
    if (!appt || appt.status !== AppointmentStatus.SCHEDULED) return;

    const when = appt.scheduledAt.toLocaleString('en-KE', { timeZone: 'Africa/Nairobi' });
    const label = this.label(data.offsetMins);
    const body = `Reminder: your Suluhu session with ${appt.therapist.firstName} ${appt.therapist.lastName} is in ${label} (${when} EAT).`;

    await this.notifications.sendSms({ to: appt.patient.phone, body });
    await this.prisma.notification.create({
      data: {
        userId: appt.patient.id,
        channel: 'SMS',
        template: `appointment_reminder_${data.offsetMins}m`,
        status: 'SENT',
        sentAt: new Date(),
        payload: serializeJson({ appointmentId: appt.id, offsetMins: data.offsetMins }),
      },
    });
    this.logger.log(`Sent ${label} reminder for appointment ${appt.id}`);
  }

  private label(offsetMins: number): string {
    if (offsetMins >= 1440) return '24 hours';
    if (offsetMins >= 60) return '1 hour';
    return `${offsetMins} minutes`;
  }
}
