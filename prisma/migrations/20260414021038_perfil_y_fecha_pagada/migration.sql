-- AlterTable
ALTER TABLE "Factura" ADD COLUMN     "fechaPagada" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "Usuario" ADD COLUMN     "actualizadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "empresaCP" TEXT,
ADD COLUMN     "empresaCalle" TEXT,
ADD COLUMN     "empresaCiudad" TEXT,
ADD COLUMN     "empresaLogoUrl" TEXT,
ADD COLUMN     "empresaNombre" TEXT,
ADD COLUMN     "empresaPais" TEXT;
