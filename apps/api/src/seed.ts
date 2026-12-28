import 'reflect-metadata';
import { config } from 'dotenv';
import mongoose from 'mongoose';
import * as bcrypt from 'bcrypt';
import { UserSchema, UserRole } from './users/schemas/user.schema.js';
import { SlotSchema, SlotStatus } from './slots/schemas/slot.schema.js';

config();
const uri = process.env.MONGODB_URI!;
if (!uri) throw new Error('MONGODB_URI is required');
const UserModel = mongoose.model('User', UserSchema);
const SlotModel = mongoose.model('Slot', SlotSchema);

async function seed() {
  await mongoose.connect(uri);
  try {
    const staff = await UserModel.findOneAndUpdate(
      { email: 'staff@slotcare.test' },
      { $setOnInsert: { name: 'SlotCare Clinic Staff', email: 'staff@slotcare.test', passwordHash: await bcrypt.hash('Pass1234!', 10), role: UserRole.CLINIC_STAFF } },
      { upsert: true, new: true },
    );
    await UserModel.findOneAndUpdate(
      { email: 'patient@slotcare.test' },
      { $setOnInsert: { name: 'SlotCare Test Patient', email: 'patient@slotcare.test', passwordHash: await bcrypt.hash('Pass1234!', 10), role: UserRole.PATIENT } },
      { upsert: true, new: true },
    );
    if (await SlotModel.countDocuments() === 0) {
      const services = ['General', 'Immunization', 'Checkup'];
      const slots = Array.from({ length: 15 }, (_, index) => ({
        clinicName: `SlotCare Clinic ${(index % 3) + 1}`,
        serviceType: services[index % services.length],
        startsAt: new Date(Date.now() + (index + 1) * 86400000),
        status: SlotStatus.OPEN,
        createdBy: staff._id,
      }));
      await SlotModel.insertMany(slots);
    }
  } finally { await mongoose.disconnect(); }
}
seed().catch(async (error: unknown) => { console.error(error); await mongoose.disconnect(); process.exitCode = 1; });
