import { IsEmail, IsNotEmpty, MinLength } from 'class-validator';

export class RecuperarDto {
  @IsEmail({}, { message: 'El email no es válido' })
  email!: string;
}

export class RestablecerDto {
  @IsNotEmpty({ message: 'Token requerido' })
  token!: string;

  @MinLength(6, { message: 'La contraseña debe tener al menos 6 caracteres' })
  password!: string;
}
