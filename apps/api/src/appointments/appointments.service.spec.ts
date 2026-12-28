import { ConflictException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { AppointmentsService } from './appointments.service.js';
import { AppointmentStatus } from './schemas/appointment.schema.js';
import { SlotStatus } from '../slots/schemas/slot.schema.js';

describe('AppointmentsService', () => {
  const patient = { sub: '507f1f77bcf86cd799439011', email: 'patient@slotcare.test', role: 'PATIENT' } as const;
  const otherPatient = { sub: '507f1f77bcf86cd799439012', email: 'other@slotcare.test', role: 'PATIENT' } as const;
  const staff = { sub: '507f1f77bcf86cd799439013', email: 'staff@slotcare.test', role: 'CLINIC_STAFF' } as const;
  let service: AppointmentsService;
  let slots: { findById: ReturnType<typeof vi.fn>; findByIdAndUpdate: ReturnType<typeof vi.fn> };
  let appointments: { create: ReturnType<typeof vi.fn>; findById: ReturnType<typeof vi.fn> };
  const makeSlot = (status = SlotStatus.OPEN) => ({ _id: '507f1f77bcf86cd799439014', clinicName: 'Sample Clinic', serviceType: 'General', startsAt: new Date('2030-01-02T10:00:00Z'), status, save: vi.fn().mockResolvedValue(undefined) });

  beforeEach(() => {
    slots = { findById: vi.fn(), findByIdAndUpdate: vi.fn().mockResolvedValue(undefined) };
    appointments = { create: vi.fn(), findById: vi.fn() };
    service = new AppointmentsService(appointments as never, slots as never);
  });

  it('throws 404 when booking a missing slot', async () => {
    slots.findById.mockResolvedValue(null);
    await expect(service.create({ slotId: '507f1f77bcf86cd799439014' }, patient as never)).rejects.toBeInstanceOf(NotFoundException);
  });

  it('throws 409 when booking a slot that is not open', async () => {
    slots.findById.mockResolvedValue(makeSlot(SlotStatus.BOOKED));
    await expect(service.create({ slotId: '507f1f77bcf86cd799439014' }, patient as never)).rejects.toBeInstanceOf(ConflictException);
  });

  it('creates appointment snapshot and marks slot booked', async () => {
    const slot = makeSlot();
    slots.findById.mockResolvedValue(slot);
    appointments.create.mockResolvedValue({ _id: 'appointment-id' });
    const result = await service.create({ slotId: '507f1f77bcf86cd799439014', notes: 'Test note' }, patient as never);
    expect(slot.status).toBe(SlotStatus.BOOKED);
    expect(slot.save).toHaveBeenCalledOnce();
    expect(appointments.create).toHaveBeenCalledWith(expect.objectContaining({
      slotId: slot._id,
      patientId: patient.sub,
      notes: 'Test note',
      slotSnapshot: { clinicName: slot.clinicName, serviceType: slot.serviceType, startsAt: slot.startsAt },
    }));
    expect(result).toEqual({ _id: 'appointment-id' });
  });

  it('allows the owner and clinic staff to read, but forbids another patient', async () => {
    const appointment = { patientId: { toString: () => patient.sub } };
    appointments.findById.mockResolvedValue(appointment);
    await expect(service.findOne('507f1f77bcf86cd799439014', patient as never)).resolves.toBe(appointment);
    await expect(service.findOne('507f1f77bcf86cd799439014', staff as never)).resolves.toBe(appointment);
    appointment.patientId.toString = () => otherPatient.sub;
    await expect(service.findOne('507f1f77bcf86cd799439014', patient as never)).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('cancels for the owner and reopens the linked slot', async () => {
    const appointment = { patientId: { toString: () => patient.sub }, slotId: '507f1f77bcf86cd799439014', status: AppointmentStatus.CONFIRMED, save: vi.fn().mockResolvedValue(undefined) };
    appointments.findById.mockResolvedValue(appointment);
    await service.cancel('507f1f77bcf86cd799439014', patient as never);
    expect(appointment.status).toBe(AppointmentStatus.CANCELLED);
    expect(appointment.save).toHaveBeenCalledOnce();
    expect(slots.findByIdAndUpdate).toHaveBeenCalledWith(appointment.slotId, { status: SlotStatus.OPEN });
  });

  it('forbids non-owners from cancelling', async () => {
    appointments.findById.mockResolvedValue({ patientId: { toString: () => otherPatient.sub } });
    await expect(service.cancel('507f1f77bcf86cd799439014', patient as never)).rejects.toBeInstanceOf(ForbiddenException);
    expect(slots.findByIdAndUpdate).not.toHaveBeenCalled();
  });
});
