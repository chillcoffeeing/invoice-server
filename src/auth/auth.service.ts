import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { randomBytes } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import { RegistroDto } from './dto/registro.dto';
import { LoginDto } from './dto/login.dto';
import { ActualizarPerfilDto } from './dto/actualizar-perfil.dto';
import { RecuperarDto, RestablecerDto } from './dto/recuperar.dto';
import { renderRecuperacionEmail } from './recuperacion-email.template';

const TOKEN_VIDA_MINUTOS = 60;

const PERFIL_SELECT = {
  id: true,
  email: true,
  nombre: true,
  empresaNombre: true,
  empresaLogoUrl: true,
  empresaCalle: true,
  empresaCiudad: true,
  empresaCP: true,
  empresaPais: true,
  creadoEn: true,
} as const;

@Injectable()
export class AuthService {
  private readonly log = new Logger(AuthService.name);

  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
    private mail: MailService,
    private config: ConfigService,
  ) {}

  async registro(dto: RegistroDto) {
    const existente = await this.prisma.usuario.findUnique({
      where: { email: dto.email },
    });
    if (existente) {
      throw new ConflictException('Ya existe una cuenta con ese email');
    }
    const hash = await bcrypt.hash(dto.password, 10);
    const usuario = await this.prisma.usuario.create({
      data: { email: dto.email, nombre: dto.nombre, password: hash },
      select: { id: true, email: true, nombre: true },
    });
    return this.firmar(usuario.id, usuario);
  }

  async login(dto: LoginDto) {
    const usuario = await this.prisma.usuario.findUnique({
      where: { email: dto.email },
    });
    if (!usuario || !(await bcrypt.compare(dto.password, usuario.password))) {
      throw new UnauthorizedException('Credenciales inválidas');
    }
    const publico = {
      id: usuario.id,
      email: usuario.email,
      nombre: usuario.nombre,
    };
    return this.firmar(usuario.id, publico);
  }

  async yo(id: string) {
    return this.prisma.usuario.findUnique({
      where: { id },
      select: PERFIL_SELECT,
    });
  }

  async solicitarRecuperacion(dto: RecuperarDto) {
    const usuario = await this.prisma.usuario.findUnique({
      where: { email: dto.email },
    });
    if (usuario) {
      const token = randomBytes(32).toString('hex');
      const hash = await bcrypt.hash(token, 10);
      const expira = new Date(Date.now() + TOKEN_VIDA_MINUTOS * 60 * 1000);
      await this.prisma.usuario.update({
        where: { id: usuario.id },
        data: { resetTokenHash: hash, resetTokenExpira: expira },
      });
      const base =
        this.config.get<string>('FRONTEND_URL') ?? 'http://localhost:4200';
      const enlace = `${base}/restablecer?token=${token}&uid=${usuario.id}`;
      try {
        const { asunto, html } = renderRecuperacionEmail({
          nombre: usuario.nombre,
          enlace,
          minutos: TOKEN_VIDA_MINUTOS,
        });
        await this.mail.enviar({ para: usuario.email, asunto, html });
      } catch (e) {
        this.log.error('Fallo al enviar email de recuperación', e as Error);
      }
    }
    // Siempre misma respuesta para no revelar si el email existe
    return {
      mensaje:
        'Si el email existe, recibirás un enlace de recuperación en unos minutos.',
    };
  }

  async restablecer(dto: RestablecerDto, uid?: string) {
    const usuario = uid
      ? await this.prisma.usuario.findUnique({ where: { id: uid } })
      : null;
    if (
      !usuario ||
      !usuario.resetTokenHash ||
      !usuario.resetTokenExpira ||
      usuario.resetTokenExpira < new Date()
    ) {
      throw new BadRequestException('Enlace inválido o expirado.');
    }
    const ok = await bcrypt.compare(dto.token, usuario.resetTokenHash);
    if (!ok) {
      throw new BadRequestException('Enlace inválido o expirado.');
    }
    const passwordHash = await bcrypt.hash(dto.password, 10);
    await this.prisma.usuario.update({
      where: { id: usuario.id },
      data: {
        password: passwordHash,
        resetTokenHash: null,
        resetTokenExpira: null,
      },
    });
    return { mensaje: 'Contraseña actualizada. Ya puedes iniciar sesión.' };
  }

  async actualizarPerfil(id: string, dto: ActualizarPerfilDto) {
    return this.prisma.usuario.update({
      where: { id },
      data: dto,
      select: PERFIL_SELECT,
    });
  }

  private firmar(
    id: string,
    usuario: { id: string; email: string; nombre: string },
  ) {
    const accessToken = this.jwt.sign({ sub: id, email: usuario.email });
    return { accessToken, usuario };
  }
}
