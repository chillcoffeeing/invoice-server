import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export interface UsuarioActual {
  id: string;
  email: string;
}

export const UsuarioReq = createParamDecorator(
  (_: unknown, ctx: ExecutionContext): UsuarioActual => {
    const req = ctx.switchToHttp().getRequest();
    return req.user as UsuarioActual;
  },
);
