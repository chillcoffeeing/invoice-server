import { IsOptional, IsString, IsUrl, MaxLength } from 'class-validator';

export class ActualizarPerfilDto {
  @IsOptional() @IsString() @MaxLength(120)
  nombre?: string;

  @IsOptional() @IsString() @MaxLength(120)
  empresaNombre?: string;

  @IsOptional() @IsUrl({}, { message: 'La URL del logo no es válida' })
  empresaLogoUrl?: string;

  @IsOptional() @IsString() empresaCalle?: string;
  @IsOptional() @IsString() empresaCiudad?: string;
  @IsOptional() @IsString() empresaCP?: string;
  @IsOptional() @IsString() empresaPais?: string;
}
