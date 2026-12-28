import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Slot, SlotSchema } from './schemas/slot.schema.js';
import { SlotsController } from './slots.controller.js';
import { SlotsService } from './slots.service.js';
@Module({ imports: [MongooseModule.forFeature([{ name: Slot.name, schema: SlotSchema }])], controllers: [SlotsController], providers: [SlotsService], exports: [SlotsService] })
export class SlotsModule {}
