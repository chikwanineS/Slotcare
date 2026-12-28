import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type SlotDocument = HydratedDocument<Slot>;
export enum SlotStatus { OPEN = 'OPEN', BOOKED = 'BOOKED', CANCELLED = 'CANCELLED' }

@Schema({ timestamps: true, collection: 'slots' })
export class Slot {
  @Prop({ required: true }) clinicName: string;
  @Prop({ required: true }) serviceType: string;
  @Prop({ required: true, type: Date }) startsAt: Date;
  @Prop({ enum: SlotStatus, default: SlotStatus.OPEN }) status: SlotStatus;
  @Prop({ required: true, type: Types.ObjectId, ref: 'User' }) createdBy: Types.ObjectId;
}
export const SlotSchema = SchemaFactory.createForClass(Slot);
