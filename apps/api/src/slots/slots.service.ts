import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model } from 'mongoose';
import { Slot, SlotDocument } from './schemas/slot.schema.js';
import { CreateSlotDto } from './dto/create-slot.dto.js';
import { UpdateSlotDto } from './dto/update-slot.dto.js';
import { QuerySlotsDto } from './dto/query-slots.dto.js';
@Injectable()
export class SlotsService {
  constructor(@InjectModel(Slot.name) private readonly slots: Model<SlotDocument>) {}
  async findAll(query: QuerySlotsDto) {
    const filter: Record<string, unknown> = {};
    if (query.serviceType) filter.serviceType = query.serviceType;
    if (query.status) filter.status = query.status;
    if (query.clinicName) filter.clinicName = { $regex: query.clinicName, $options: 'i' };
    const { page = 1, limit = 10 } = query;
    const [items, total] = await Promise.all([this.slots.find(filter).sort({ startsAt: 1 }).skip((page - 1) * limit).limit(limit).exec(), this.slots.countDocuments(filter)]);
    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  }
  async findOne(id: string) { if (!isValidObjectId(id)) throw new BadRequestException('Invalid slot id'); const slot = await this.slots.findById(id); if (!slot) throw new NotFoundException('Slot not found'); return slot; }
  create(dto: CreateSlotDto, userId: string) { return this.slots.create({ ...dto, startsAt: new Date(dto.startsAt), createdBy: userId }); }
  async update(id: string, dto: UpdateSlotDto) { await this.findOne(id); return this.slots.findByIdAndUpdate(id, { ...dto, ...(dto.startsAt ? { startsAt: new Date(dto.startsAt) } : {}) }, { new: true, runValidators: true }); }
  async remove(id: string) { const slot = await this.slots.findByIdAndDelete(id); if (!slot) throw new NotFoundException('Slot not found'); return { deleted: true }; }
}
