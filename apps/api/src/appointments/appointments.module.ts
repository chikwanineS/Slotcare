import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Appointment, AppointmentSchema } from './schemas/appointment.schema.js';
import { Slot, SlotSchema } from '../slots/schemas/slot.schema.js';
import { AppointmentsController } from './appointments.controller.js';
import { AppointmentsService } from './appointments.service.js';
@Module({ imports: [MongooseModule.forFeature([{ name: Appointment.name, schema: AppointmentSchema }, { name: Slot.name, schema: SlotSchema }])], controllers: [AppointmentsController], providers: [AppointmentsService] })
export class AppointmentsModule {}
