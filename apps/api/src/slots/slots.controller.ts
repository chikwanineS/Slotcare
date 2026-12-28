import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiCreatedResponse, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { UserRole } from '../users/schemas/user.schema.js';
import { CreateSlotDto } from './dto/create-slot.dto.js';
import { UpdateSlotDto } from './dto/update-slot.dto.js';
import { QuerySlotsDto } from './dto/query-slots.dto.js';
import { SlotsService } from './slots.service.js';
@ApiTags('slots') @ApiBearerAuth() @Controller('slots')
export class SlotsController {
  constructor(private readonly slots: SlotsService) {}
  @Get() findAll(@Query() query: QuerySlotsDto) { return this.slots.findAll(query); }
  @Get(':id') findOne(@Param('id') id: string) { return this.slots.findOne(id); }
  @Post() @UseGuards(JwtAuthGuard, RolesGuard) @Roles(UserRole.CLINIC_STAFF) @ApiCreatedResponse()
  create(@Body() dto: CreateSlotDto, @Req() req: Request & { user: { sub: string } }) { return this.slots.create(dto, req.user.sub); }
  @Patch(':id') @UseGuards(JwtAuthGuard, RolesGuard) @Roles(UserRole.CLINIC_STAFF)
  update(@Param('id') id: string, @Body() dto: UpdateSlotDto) { return this.slots.update(id, dto); }
  @Delete(':id') @UseGuards(JwtAuthGuard, RolesGuard) @Roles(UserRole.CLINIC_STAFF)
  remove(@Param('id') id: string) { return this.slots.remove(id); }
}
