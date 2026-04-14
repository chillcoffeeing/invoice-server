import { IsEmail, IsNotEmpty, MinLength } from 'class-validator';

export class RegistroDto {
  @IsEmail({}, { message: 'El email no es válido' })
  email!: string;

  @IsNotEmpty({ message: 'El nombre es obligatorio' })
  nombre!: string;

  @MinLength(6, { message: 'La contraseña debe tener al menos 6 caracteres' })
  password!: string;
}
