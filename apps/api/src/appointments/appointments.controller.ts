import { Body, Controller, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiCreatedResponse, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { UserRole } from '../users/schemas/user.schema.js';
import { JwtPayload } from '../auth/strategies/jwt.strategy.js';
import { CreateAppointmentDto } from './dto/create-appointment.dto.js';
import { AppointmentsService } from './appointments.service.js';
@ApiTags('appointments') @ApiBearerAuth() @UseGuards(JwtAuthGuard) @Controller('appointments')
export class AppointmentsController {
  constructor(private readonly appointments: AppointmentsService) {}
  @Post() @ApiCreatedResponse() create(@Body() dto: CreateAppointmentDto, @Req() req: Request & { user: JwtPayload }) { return this.appointments.create(dto, req.user); }
  @Get('mine') mine(@Req() req: Request & { user: JwtPayload }) { return this.appointments.findMine(req.user); }
  @Get() @UseGuards(RolesGuard) @Roles(UserRole.CLINIC_STAFF) staffList() { return this.appointments.findAllForStaff(); }
  @Get(':id') findOne(@Param('id') id: string, @Req() req: Request & { user: JwtPayload }) { return this.appointments.findOne(id, req.user); }
  @Patch(':id/cancel') cancel(@Param('id') id: string, @Req() req: Request & { user: JwtPayload }) { return this.appointments.cancel(id, req.user); }
}
