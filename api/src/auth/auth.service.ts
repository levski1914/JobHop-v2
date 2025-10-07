// src/auth/auth.service.ts
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    private users: UsersService,
    private jwt: JwtService,
  ) {}

  async login(email: string, password: string) {
    const user = await this.users.findByEmail(email);
    if (!user) throw new UnauthorizedException('Invalid credentials');

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) throw new UnauthorizedException('Invalid credentials');

    const payload = {
      _id: user._id.toString(), // 👈 ключово: _id вместо sub
      email: user.email,
      role: (user.role || 'worker').toLowerCase(),
    };

    const token = await this.jwt.signAsync(payload);
    return {
      access_token: token, // може и token, фронтът ти го чете така или иначе
      user: { _id: user._id, email: user.email, role: payload.role },
    };
  }
}
