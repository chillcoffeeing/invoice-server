import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';

export interface EnviarCorreoParams {
  para: string;
  asunto: string;
  html: string;
}

@Injectable()
export class MailService {
  private readonly log = new Logger(MailService.name);
  private readonly resend: Resend | null;
  private readonly from: string;

  constructor(config: ConfigService) {
    const apiKey = config.get<string>('RESEND_API_KEY');
    this.from =
      config.get<string>('MAIL_FROM') ?? 'Facturas <onboarding@resend.dev>';
    this.resend = apiKey ? new Resend(apiKey) : null;
    if (!this.resend) {
      this.log.warn(
        'RESEND_API_KEY no configurada — los envíos fallarán hasta definirla',
      );
    }
  }

  async enviar(params: EnviarCorreoParams): Promise<{ id: string }> {
    if (!this.resend) {
      throw new ServiceUnavailableException(
        'El envío por email no está configurado en el servidor (RESEND_API_KEY).',
      );
    }
    const { data, error } = await this.resend.emails.send({
      from: this.from,
      to: params.para,
      subject: params.asunto,
      html: params.html,
    });
    if (error) {
      this.log.error('Error al enviar correo', error);
      throw new ServiceUnavailableException(
        error.message ?? 'No se pudo enviar el correo',
      );
    }
    return { id: data?.id ?? 'desconocido' };
  }
}
