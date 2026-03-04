// src/modules/auth/auth.service.ts
import {
  Injectable,
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { JwtPayload } from '../../common/types/jwt-payload.type';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async register(dto: RegisterDto) {
    // Verifica se já existe tenant com mesmo CNPJ
    if (dto.cnpj) {
      const existing = await this.prisma.tenant.findUnique({ where: { cnpj: dto.cnpj } });
      if (existing) throw new ConflictException('CNPJ já cadastrado');
    }

    // Cria o tenant (empresa)
    const tenant = await this.prisma.tenant.create({
      data: { name: dto.businessName, cnpj: dto.cnpj || null, email: dto.email },
    });

    // Cria o usuário admin do tenant
    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.prisma.user.create({
      data: {
        tenantId: tenant.id,
        username: dto.username,
        email: dto.email,
        passwordHash,
        role: 'ADMIN',
      },
    });

    const tokens = await this.generateTokens(user.id, tenant.id, user.role, user.username);

    return {
      user: { id: user.id, username: user.username, email: user.email, role: user.role },
      tenant: { id: tenant.id, name: tenant.name },
      ...tokens,
    };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findFirst({
      where: { email: dto.email, isActive: true },
      include: { tenant: { select: { id: true, name: true, isActive: true } } },
    });

    if (!user) throw new UnauthorizedException('Credenciais inválidas');
    if (!user.tenant.isActive) throw new UnauthorizedException('Empresa inativa');

    const passwordMatch = await bcrypt.compare(dto.password, user.passwordHash);
    if (!passwordMatch) throw new UnauthorizedException('Credenciais inválidas');

    const tokens = await this.generateTokens(user.id, user.tenantId, user.role, user.username);

    return {
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
      tenant: { id: user.tenant.id, name: user.tenant.name },
      ...tokens,
    };
  }

  async refresh(token: string) {
    const stored = await this.prisma.refreshToken.findUnique({
      where: { token },
      include: { user: { include: { tenant: true } } },
    });

    if (!stored || stored.expiresAt < new Date()) {
      throw new UnauthorizedException('Refresh token inválido ou expirado');
    }

    // Deleta o token antigo (rotação)
    await this.prisma.refreshToken.delete({ where: { id: stored.id } });

    const { user } = stored;
    return this.generateTokens(user.id, user.tenantId, user.role, user.username);
  }

  async logout(token: string) {
    await this.prisma.refreshToken.deleteMany({ where: { token } });
    return { message: 'Logout realizado com sucesso' };
  }

  async getMe(userId: string) {
    return this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        tenant: { select: { id: true, name: true, cnpj: true } },
      },
    });
  }

  private async generateTokens(userId: string, tenantId: string, role: string, username: string) {
    const payload: JwtPayload = { sub: userId, tenantId, role, username };

    const accessToken = this.jwtService.sign(payload, {
      expiresIn: this.configService.get('JWT_EXPIRES_IN') || '15m',
    });

    const refreshToken = this.jwtService.sign(payload, {
      secret: this.configService.get('REFRESH_TOKEN_SECRET'),
      expiresIn: this.configService.get('REFRESH_TOKEN_EXPIRES_IN') || '7d',
    });

    // Salva o refresh token no banco
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await this.prisma.refreshToken.create({
      data: { userId, token: refreshToken, expiresAt },
    });

    return { accessToken, refreshToken };
  }
}
