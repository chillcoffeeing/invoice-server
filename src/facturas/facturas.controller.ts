import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { EstadoFactura } from '@prisma/client';
import { FacturasService } from './facturas.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { UsuarioReq } from '../auth/usuario-actual.decorador';
import type { UsuarioActual } from '../auth/usuario-actual.decorador';
import { CrearFacturaDto } from './dto/crear-factura.dto';
import { ActualizarFacturaDto } from './dto/actualizar-factura.dto';
import { EnviarFacturaDto } from './dto/enviar-factura.dto';

@UseGuards(JwtAuthGuard)
@Controller('facturas')
export class FacturasController {
  constructor(private facturas: FacturasService) {}

  @Get()
  listar(
    @UsuarioReq() u: UsuarioActual,
    @Query('estado') estado?: string,
  ) {
    const estados = estado
      ? (estado
          .split(',')
          .map((e) => e.trim().toUpperCase())
          .filter((e) =>
            Object.values(EstadoFactura).includes(e as EstadoFactura),
          ) as EstadoFactura[])
      : undefined;
    return this.facturas.listar(u.id, estados);
  }

  @Get(':id')
  obtener(@UsuarioReq() u: UsuarioActual, @Param('id') id: string) {
    return this.facturas.obtener(u.id, id);
  }

  @Post()
  crear(@UsuarioReq() u: UsuarioActual, @Body() dto: CrearFacturaDto) {
    if (dto.estado === EstadoFactura.PENDIENTE) {
      this.validarPendiente(dto);
    }
    return this.facturas.crear(u.id, dto);
  }

  @Patch(':id')
  actualizar(
    @UsuarioReq() u: UsuarioActual,
    @Param('id') id: string,
    @Body() dto: ActualizarFacturaDto,
  ) {
    if (dto.estado === EstadoFactura.PENDIENTE) {
      this.validarPendiente(dto);
    }
    return this.facturas.actualizar(u.id, id, dto);
  }

  @Patch(':id/pagar')
  pagar(@UsuarioReq() u: UsuarioActual, @Param('id') id: string) {
    return this.facturas.marcarPagada(u.id, id);
  }

  @Post(':id/enviar')
  enviar(
    @UsuarioReq() u: UsuarioActual,
    @Param('id') id: string,
    @Body() dto: EnviarFacturaDto,
  ) {
    return this.facturas.enviarPorEmail(u.id, id, dto.para);
  }

  @Delete(':id')
  eliminar(@UsuarioReq() u: UsuarioActual, @Param('id') id: string) {
    return this.facturas.eliminar(u.id, id);
  }

  private validarPendiente(dto: CrearFacturaDto | ActualizarFacturaDto) {
    const obligatorios: Array<keyof CrearFacturaDto> = [
      'descripcion',
      'remitenteCalle',
      'remitenteCiudad',
      'remitenteCP',
      'remitentePais',
      'clienteNombre',
      'clienteEmail',
      'clienteCalle',
      'clienteCiudad',
      'clienteCP',
      'clientePais',
    ];
    const faltantes = obligatorios.filter((k) => !dto[k]);
    if (faltantes.length) {
      throw new BadRequestException({
        mensaje: 'Faltan campos obligatorios para enviar la factura',
        faltantes,
      });
    }
    if (!dto.articulos || dto.articulos.length < 1) {
      throw new BadRequestException(
        'Debe incluir al menos 1 artículo para enviar la factura',
      );
    }
  }
}
