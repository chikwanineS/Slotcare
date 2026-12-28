import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import mongoose from 'mongoose';
import { User } from '../src/users/schemas/user.schema.js';
import { Slot } from '../src/slots/schemas/slot.schema.js';
import { Appointment } from '../src/appointments/schemas/appointment.schema.js';
import { AppModule } from '../src/app.module.js';

const mongoUri = process.env.SLOTCARE_TEST_MONGODB_URI || process.env.MONGODB_URI;
const describeWithDatabase = mongoUri ? describe : describe.skip;

describeWithDatabase('Appointments workflow (e2e)', () => {
  let app: INestApplication<App>;
  let staffToken: string;
  let patientAToken: string;
  let patientBToken: string;
  let appointmentId: string;

  async function register(email: string, role: 'PATIENT' | 'CLINIC_STAFF') {
    const response = await request(app.getHttpServer()).post('/auth/register').send({ name: email.split('@')[0], email, password: 'Pass1234!', role }).expect(201);
    return response.body.accessToken as string;
  }

  beforeAll(async () => {
    if (mongoUri) process.env.MONGODB_URI = mongoUri;
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
    await app.init();
    const suffix = Date.now().toString();
    staffToken = await register(`staff-${suffix}@slotcare.test`, 'CLINIC_STAFF');
    patientAToken = await register(`patient-a-${suffix}@slotcare.test`, 'PATIENT');
    patientBToken = await register(`patient-b-${suffix}@slotcare.test`, 'PATIENT');
  });

  afterAll(async () => {
    if (app) {
      await mongoose.model(Appointment.name).deleteMany({ _id: appointmentId }).catch(() => undefined);
      await mongoose.model(Slot.name).deleteMany({ clinicName: 'Synthetic Test Clinic' }).catch(() => undefined);
      await mongoose.model(User.name).deleteMany({ email: /step6@slotcare.test$/ }).catch(() => undefined);
      await app.close();
    }
  });

  it('creates and filters a slot, books it, and enforces appointment ownership', async () => {
    const slotResponse = await request(app.getHttpServer()).post('/slots').set('Authorization', `Bearer ${staffToken}`).send({ clinicName: 'Synthetic Test Clinic', serviceType: 'General', startsAt: '2030-01-02T10:00:00.000Z' }).expect(201);
    const slotId = slotResponse.body._id as string;
    const list = await request(app.getHttpServer()).get('/slots?page=1&limit=5&serviceType=General&status=OPEN').expect(200);
    expect(list.body).toMatchObject({ page: 1, limit: 5 });
    expect(list.body.items.some((slot: { _id: string }) => slot._id === slotId)).toBe(true);
    const booked = await request(app.getHttpServer()).post('/appointments').set('Authorization', `Bearer ${patientAToken}`).send({ slotId, notes: 'Synthetic workflow check' }).expect(201);
    appointmentId = booked.body._id;
    await request(app.getHttpServer()).get(`/appointments/${appointmentId}`).set('Authorization', `Bearer ${patientBToken}`).expect(403);
  });
});
