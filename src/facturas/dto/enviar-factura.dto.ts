import { IsEmail, IsOptional } from 'class-validator';

export class EnviarFacturaDto {
  @IsOptional()
  @IsEmail({}, { message: 'El email destinatario no es válido' })
  para?: string;
}
