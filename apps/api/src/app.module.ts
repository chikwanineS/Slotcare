import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { User, UserSchema } from './users/schemas/user.schema.js';
import { Slot, SlotSchema } from './slots/schemas/slot.schema.js';
import { Appointment, AppointmentSchema } from './appointments/schemas/appointment.schema.js';
import { AuthModule } from './auth/auth.module.js';
import { SlotsModule } from './slots/slots.module.js';
import { AppointmentsModule } from './appointments/appointments.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    AuthModule,
    SlotsModule,
    AppointmentsModule,
    MongooseModule.forRootAsync({ inject: [ConfigService], useFactory: (config: ConfigService) => ({ uri: config.getOrThrow<string>('MONGODB_URI') }) }),
    MongooseModule.forFeature([{ name: User.name, schema: UserSchema }, { name: Slot.name, schema: SlotSchema }, { name: Appointment.name, schema: AppointmentSchema }]),
    ObserveModule.forRoot({ appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY', appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET', serviceId: 'api' }),
  ],
  controllers: [AppController], providers: [AppService],
})
export class AppModule {}
