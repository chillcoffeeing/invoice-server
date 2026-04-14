import {
  Body,
  Controller,
  Get,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegistroDto } from './dto/registro.dto';
import { LoginDto } from './dto/login.dto';
import { ActualizarPerfilDto } from './dto/actualizar-perfil.dto';
import { RecuperarDto, RestablecerDto } from './dto/recuperar.dto';
import { JwtAuthGuard } from './jwt-auth.guard';
import { UsuarioReq } from './usuario-actual.decorador';
import type { UsuarioActual } from './usuario-actual.decorador';

@Controller('auth')
export class AuthController {
  constructor(private auth: AuthService) {}

  @Post('registro')
  registro(@Body() dto: RegistroDto) {
    return this.auth.registro(dto);
  }

  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto);
  }

  @Post('recuperar')
  recuperar(@Body() dto: RecuperarDto) {
    return this.auth.solicitarRecuperacion(dto);
  }

  @Post('restablecer')
  restablecer(@Body() dto: RestablecerDto, @Query('uid') uid?: string) {
    return this.auth.restablecer(dto, uid);
  }

  @UseGuards(JwtAuthGuard)
  @Get('yo')
  yo(@UsuarioReq() usuario: UsuarioActual) {
    return this.auth.yo(usuario.id);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('perfil')
  actualizarPerfil(
    @UsuarioReq() usuario: UsuarioActual,
    @Body() dto: ActualizarPerfilDto,
  ) {
    return this.auth.actualizarPerfil(usuario.id, dto);
  }
}
