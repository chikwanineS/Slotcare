import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type UserDocument = HydratedDocument<User>;
export enum UserRole { PATIENT = 'PATIENT', CLINIC_STAFF = 'CLINIC_STAFF' }

@Schema({ timestamps: true, collection: 'users' })
export class User {
  @Prop({ required: true }) name: string;
  @Prop({ required: true, unique: true, lowercase: true }) email: string;
  @Prop({ required: true }) passwordHash: string;
  @Prop({ enum: UserRole, default: UserRole.PATIENT }) role: UserRole;
}
export const UserSchema = SchemaFactory.createForClass(User);
