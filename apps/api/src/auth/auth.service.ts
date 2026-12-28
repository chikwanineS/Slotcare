import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { JwtService } from '@nestjs/jwt';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { User, UserDocument, UserRole } from '../users/schemas/user.schema.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';

@Injectable()
export class AuthService {
  constructor(@InjectModel(User.name) private readonly users: Model<UserDocument>, private readonly jwt: JwtService, private readonly config: ConfigService) {}
  private async response(user: UserDocument) {
    const accessToken = await this.jwt.signAsync({ sub: user.id, email: user.email, role: user.role }, { secret: this.config.getOrThrow<string>('JWT_SECRET') });
    return { accessToken, user: { id: user.id, name: user.name, email: user.email, role: user.role } };
  }
  async register(dto: RegisterDto) {
    const email = dto.email.toLowerCase();
    if (await this.users.exists({ email })) throw new ConflictException('Email is already registered');
    const user = await this.users.create({ name: dto.name, email, passwordHash: await bcrypt.hash(dto.password, 10), role: dto.role ?? UserRole.PATIENT });
    return this.response(user);
  }
  async login(dto: LoginDto) {
    const user = await this.users.findOne({ email: dto.email.toLowerCase() });
    if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) throw new UnauthorizedException('Invalid email or password');
    return this.response(user);
  }
}
