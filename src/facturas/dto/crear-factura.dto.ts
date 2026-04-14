import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsDateString,
  IsEmail,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  ValidateNested,
} from 'class-validator';
import { EstadoFactura } from '@prisma/client';
import { ArticuloDto } from './articulo.dto';

export class CrearFacturaDto {
  @IsEnum(EstadoFactura, { message: 'Estado inválido' })
  estado!: EstadoFactura;

  @IsDateString({}, { message: 'Fecha de emisión inválida' })
  fechaEmision!: string;

  @IsInt({ message: 'El plazo de pago es obligatorio' })
  plazoPagoDias!: number;

  @IsOptional()
  descripcion?: string;

  @IsOptional() remitenteCalle?: string;
  @IsOptional() remitenteCiudad?: string;
  @IsOptional() remitenteCP?: string;
  @IsOptional() remitentePais?: string;

  @IsOptional() clienteNombre?: string;
  @IsOptional()
  @IsEmail({}, { message: 'Email del cliente inválido' })
  clienteEmail?: string;
  @IsOptional() clienteCalle?: string;
  @IsOptional() clienteCiudad?: string;
  @IsOptional() clienteCP?: string;
  @IsOptional() clientePais?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ArticuloDto)
  @IsOptional()
  articulos?: ArticuloDto[];
}

export class CrearFacturaPendienteDto {
  @IsEnum(EstadoFactura)
  estado!: EstadoFactura;

  @IsDateString()
  fechaEmision!: string;

  @IsInt()
  plazoPagoDias!: number;

  @IsNotEmpty({ message: 'La descripción es obligatoria' })
  descripcion!: string;

  @IsNotEmpty() remitenteCalle!: string;
  @IsNotEmpty() remitenteCiudad!: string;
  @IsNotEmpty() remitenteCP!: string;
  @IsNotEmpty() remitentePais!: string;

  @IsNotEmpty() clienteNombre!: string;
  @IsEmail() clienteEmail!: string;
  @IsNotEmpty() clienteCalle!: string;
  @IsNotEmpty() clienteCiudad!: string;
  @IsNotEmpty() clienteCP!: string;
  @IsNotEmpty() clientePais!: string;

  @IsArray()
  @ArrayMinSize(1, { message: 'Debe haber al menos 1 artículo' })
  @ValidateNested({ each: true })
  @Type(() => ArticuloDto)
  articulos!: ArticuloDto[];
}
