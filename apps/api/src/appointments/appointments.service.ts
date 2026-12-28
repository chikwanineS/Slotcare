import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model } from 'mongoose';
import { Appointment, AppointmentDocument, AppointmentStatus } from './schemas/appointment.schema.js';
import { Slot, SlotDocument, SlotStatus } from '../slots/schemas/slot.schema.js';
import { CreateAppointmentDto } from './dto/create-appointment.dto.js';
import { JwtPayload } from '../auth/strategies/jwt.strategy.js';
@Injectable()
export class AppointmentsService {
  constructor(@InjectModel(Appointment.name) private readonly appointments: Model<AppointmentDocument>, @InjectModel(Slot.name) private readonly slots: Model<SlotDocument>) {}
  async create(dto: CreateAppointmentDto, currentUser: JwtPayload) {
    const slot = await this.slots.findById(dto.slotId);
    if (!slot) throw new NotFoundException('Slot not found');
    if (slot.status !== SlotStatus.OPEN) throw new ConflictException('Slot is not open');
    slot.status = SlotStatus.BOOKED;
    await slot.save();
    try { return await this.appointments.create({ slotId: slot._id, patientId: currentUser.sub, notes: dto.notes, slotSnapshot: { clinicName: slot.clinicName, serviceType: slot.serviceType, startsAt: slot.startsAt } }); }
    catch (error) { slot.status = SlotStatus.OPEN; await slot.save(); throw error; }
  }
  findMine(currentUser: JwtPayload) { return this.appointments.find({ patientId: currentUser.sub }).sort({ createdAt: -1 }).exec(); }
  findAllForStaff() { return this.appointments.find().sort({ createdAt: -1 }).exec(); }
  private async findAndAuthorize(id: string, currentUser: JwtPayload) { if (!isValidObjectId(id)) throw new NotFoundException('Appointment not found'); const appointment = await this.appointments.findById(id); if (!appointment) throw new NotFoundException('Appointment not found'); if (appointment.patientId.toString() !== currentUser.sub && currentUser.role !== 'CLINIC_STAFF') throw new ForbiddenException(); return appointment; }
  findOne(id: string, currentUser: JwtPayload) { return this.findAndAuthorize(id, currentUser); }
  async cancel(id: string, currentUser: JwtPayload) { const appointment = await this.findAndAuthorize(id, currentUser); appointment.status = AppointmentStatus.CANCELLED; await appointment.save(); await this.slots.findByIdAndUpdate(appointment.slotId, { status: SlotStatus.OPEN }); return appointment; }
}
