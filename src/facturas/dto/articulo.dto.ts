import { IsInt, IsNotEmpty, IsNumber, Min } from 'class-validator';

export class ArticuloDto {
  @IsNotEmpty({ message: 'El nombre del artículo es obligatorio' })
  nombre!: string;

  @IsInt({ message: 'La cantidad debe ser un entero' })
  @Min(1, { message: 'La cantidad mínima es 1' })
  cantidad!: number;

  @IsNumber({}, { message: 'El precio debe ser numérico' })
  @Min(0, { message: 'El precio no puede ser negativo' })
  precio!: number;
}
