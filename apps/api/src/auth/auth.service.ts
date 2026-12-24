import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto, RegisterDto } from './dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  async register(dto: RegisterDto) {
    const passwordHash = await bcrypt.hash(dto.password, 12);
    try {
      return await this.prisma.$transaction(async (tx) => {
        const user = await tx.user.create({
          data: {
            email: dto.email.toLowerCase(),
            passwordHash,
            firstName: dto.firstName,
            lastName: dto.lastName,
            roles: {
              create: {
                role: { connect: { code: 'CUSTOMER' } },
              },
            },
          },
          select: { id: true, email: true, firstName: true, lastName: true, status: true },
        });
        await tx.auditLog.create({
          data: {
            actorId: user.id,
            action: 'user.register',
            resourceType: 'user',
            resourceId: user.id,
            afterJson: { id: user.id, email: user.email, status: user.status },
          },
        });
        return user;
      });
    } catch (error: any) {
      if (error?.code === 'P2002') {
        throw new ConflictException('Un compte existe déjà avec cet e-mail');
      }
      throw error;
    }
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email.toLowerCase() } });
    if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) {
      throw new UnauthorizedException('E-mail ou mot de passe incorrect');
    }
    if (user.status !== 'ACTIVE') {
      throw new UnauthorizedException('Ce compte n’est pas actif');
    }

    const accessToken = await this.jwt.signAsync(
      { sub: user.id, email: user.email },
      { expiresIn: Number(this.config.get('JWT_ACCESS_TTL') ?? 900) },
    );
    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    return {
      accessToken,
      tokenType: 'Bearer',
      expiresIn: Number(this.config.get('JWT_ACCESS_TTL') ?? 900),
      user: { id: user.id, email: user.email, firstName: user.firstName, lastName: user.lastName },
    };
  }
}
