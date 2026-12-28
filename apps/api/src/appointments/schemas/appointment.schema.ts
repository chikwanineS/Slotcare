import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type AppointmentDocument = HydratedDocument<Appointment>;
export enum AppointmentStatus { CONFIRMED = 'CONFIRMED', CANCELLED = 'CANCELLED' }

@Schema({ _id: false })
export class SlotSnapshot {
  @Prop({ required: true }) clinicName: string;
  @Prop({ required: true }) serviceType: string;
  @Prop({ required: true, type: Date }) startsAt: Date;
}
export const SlotSnapshotSchema = SchemaFactory.createForClass(SlotSnapshot);

@Schema({ timestamps: true, collection: 'appointments' })
export class Appointment {
  @Prop({ required: true, type: Types.ObjectId, ref: 'Slot' }) slotId: Types.ObjectId;
  @Prop({ required: true, type: Types.ObjectId, ref: 'User' }) patientId: Types.ObjectId;
  @Prop({ maxlength: 300 }) notes?: string;
  @Prop({ enum: AppointmentStatus, default: AppointmentStatus.CONFIRMED }) status: AppointmentStatus;
  @Prop({ required: true, type: SlotSnapshotSchema }) slotSnapshot: SlotSnapshot;
}
export const AppointmentSchema = SchemaFactory.createForClass(Appointment);
