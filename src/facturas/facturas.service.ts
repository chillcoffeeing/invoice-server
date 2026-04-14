import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { EstadoFactura, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import { CrearFacturaDto } from './dto/crear-factura.dto';
import { ActualizarFacturaDto } from './dto/actualizar-factura.dto';
import { ArticuloDto } from './dto/articulo.dto';
import { renderFacturaEmail } from './factura-email.template';

@Injectable()
export class FacturasService {
  constructor(
    private prisma: PrismaService,
    private mail: MailService,
  ) {}

  async listar(usuarioId: string, estados?: EstadoFactura[]) {
    return this.prisma.factura.findMany({
      where: {
        usuarioId,
        ...(estados && estados.length ? { estado: { in: estados } } : {}),
      },
      orderBy: { creadaEn: 'desc' },
      include: { articulos: true },
    });
  }

  async obtener(usuarioId: string, id: string) {
    const factura = await this.prisma.factura.findUnique({
      where: { id },
      include: { articulos: true },
    });
    if (!factura) throw new NotFoundException('Factura no encontrada');
    if (factura.usuarioId !== usuarioId) throw new ForbiddenException();
    return factura;
  }

  async crear(usuarioId: string, dto: CrearFacturaDto) {
    const id = await this.generarIdUnico();
    const articulos = dto.articulos ?? [];
    const total = this.calcularTotal(articulos);
    const emision = new Date(dto.fechaEmision);
    const vencimiento = new Date(
      emision.getTime() + dto.plazoPagoDias * 24 * 60 * 60 * 1000,
    );

    return this.prisma.factura.create({
      data: {
        id,
        usuarioId,
        estado: dto.estado,
        fechaEmision: emision,
        plazoPagoDias: dto.plazoPagoDias,
        fechaVencimiento: vencimiento,
        descripcion: dto.descripcion ?? '',
        remitenteCalle: dto.remitenteCalle ?? '',
        remitenteCiudad: dto.remitenteCiudad ?? '',
        remitenteCP: dto.remitenteCP ?? '',
        remitentePais: dto.remitentePais ?? '',
        clienteNombre: dto.clienteNombre ?? '',
        clienteEmail: dto.clienteEmail ?? '',
        clienteCalle: dto.clienteCalle ?? '',
        clienteCiudad: dto.clienteCiudad ?? '',
        clienteCP: dto.clienteCP ?? '',
        clientePais: dto.clientePais ?? '',
        total,
        articulos: {
          create: articulos.map((a) => ({
            nombre: a.nombre,
            cantidad: a.cantidad,
            precio: new Prisma.Decimal(a.precio),
            total: new Prisma.Decimal(a.precio * a.cantidad),
          })),
        },
      },
      include: { articulos: true },
    });
  }

  async actualizar(
    usuarioId: string,
    id: string,
    dto: ActualizarFacturaDto,
  ) {
    const actual = await this.obtener(usuarioId, id);
    const articulos = dto.articulos ?? [];
    const total =
      dto.articulos !== undefined
        ? this.calcularTotal(articulos)
        : actual.total;

    const emision = dto.fechaEmision
      ? new Date(dto.fechaEmision)
      : actual.fechaEmision;
    const plazo = dto.plazoPagoDias ?? actual.plazoPagoDias;
    const vencimiento = new Date(
      emision.getTime() + plazo * 24 * 60 * 60 * 1000,
    );

    return this.prisma.$transaction(async (tx) => {
      if (dto.articulos !== undefined) {
        await tx.articulo.deleteMany({ where: { facturaId: id } });
      }
      return tx.factura.update({
        where: { id },
        data: {
          estado: dto.estado ?? actual.estado,
          fechaEmision: emision,
          plazoPagoDias: plazo,
          fechaVencimiento: vencimiento,
          descripcion: dto.descripcion ?? actual.descripcion,
          remitenteCalle: dto.remitenteCalle ?? actual.remitenteCalle,
          remitenteCiudad: dto.remitenteCiudad ?? actual.remitenteCiudad,
          remitenteCP: dto.remitenteCP ?? actual.remitenteCP,
          remitentePais: dto.remitentePais ?? actual.remitentePais,
          clienteNombre: dto.clienteNombre ?? actual.clienteNombre,
          clienteEmail: dto.clienteEmail ?? actual.clienteEmail,
          clienteCalle: dto.clienteCalle ?? actual.clienteCalle,
          clienteCiudad: dto.clienteCiudad ?? actual.clienteCiudad,
          clienteCP: dto.clienteCP ?? actual.clienteCP,
          clientePais: dto.clientePais ?? actual.clientePais,
          total,
          ...(dto.articulos !== undefined
            ? {
                articulos: {
                  create: articulos.map((a) => ({
                    nombre: a.nombre,
                    cantidad: a.cantidad,
                    precio: new Prisma.Decimal(a.precio),
                    total: new Prisma.Decimal(a.precio * a.cantidad),
                  })),
                },
              }
            : {}),
        },
        include: { articulos: true },
      });
    });
  }

  async marcarPagada(usuarioId: string, id: string) {
    await this.obtener(usuarioId, id);
    return this.prisma.factura.update({
      where: { id },
      data: { estado: EstadoFactura.PAGADA, fechaPagada: new Date() },
      include: { articulos: true },
    });
  }

  async enviarPorEmail(usuarioId: string, id: string, paraOverride?: string) {
    const factura = await this.obtener(usuarioId, id);
    const destinatario = paraOverride?.trim() || factura.clienteEmail;
    if (!destinatario) {
      throw new BadRequestException(
        'La factura no tiene email de cliente. Añádelo o especifica un destinatario.',
      );
    }
    const emisor = await this.prisma.usuario.findUnique({
      where: { id: usuarioId },
    });
    const { asunto, html } = renderFacturaEmail(factura, emisor);
    await this.mail.enviar({ para: destinatario, asunto, html });
    return this.prisma.factura.update({
      where: { id },
      data: { fechaEnviada: new Date() },
      include: { articulos: true },
    });
  }

  async eliminar(usuarioId: string, id: string) {
    await this.obtener(usuarioId, id);
    await this.prisma.factura.delete({ where: { id } });
    return { ok: true };
  }

  private calcularTotal(arts: ArticuloDto[]): Prisma.Decimal {
    return arts.reduce(
      (acc, a) => acc.plus(new Prisma.Decimal(a.precio).mul(a.cantidad)),
      new Prisma.Decimal(0),
    );
  }

  private async generarIdUnico(): Promise<string> {
    for (let i = 0; i < 10; i++) {
      const id = this.generarId();
      const existe = await this.prisma.factura.findUnique({ where: { id } });
      if (!existe) return id;
    }
    throw new Error('No se pudo generar un ID único');
  }

  private generarId(): string {
    const letras = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const l1 = letras[Math.floor(Math.random() * 26)];
    const l2 = letras[Math.floor(Math.random() * 26)];
    const num = Math.floor(1000 + Math.random() * 9000);
    return `${l1}${l2}${num}`;
  }
}
