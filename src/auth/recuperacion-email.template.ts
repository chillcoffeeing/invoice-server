export function renderRecuperacionEmail(params: {
  nombre: string;
  enlace: string;
  minutos: number;
}): { asunto: string; html: string } {
  const { nombre, enlace, minutos } = params;
  const asunto = 'Restablece tu contraseña · Facturas';
  const html = `<!DOCTYPE html>
<html lang="es">
  <body style="margin:0;padding:24px;background:#fafafa;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#18181b;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;">
      <tr>
        <td style="padding-bottom:16px;font-size:13px;color:#71717a;">
          Facturas · Recuperación de contraseña
        </td>
      </tr>
      <tr>
        <td style="background:#ffffff;border:1px solid #e4e4e7;border-radius:14px;padding:32px;">
          <h1 style="margin:0 0 12px;font-size:22px;color:#18181b;">Hola, ${nombre}</h1>
          <p style="margin:0 0 16px;font-size:15px;line-height:1.5;color:#3f3f46;">
            Recibimos una solicitud para restablecer tu contraseña. Pulsa el botón para elegir una nueva.
          </p>
          <p style="margin:20px 0;">
            <a href="${enlace}"
               style="display:inline-block;padding:12px 20px;border-radius:10px;background:#4f46e5;color:#ffffff;font-size:14px;font-weight:600;text-decoration:none;">
              Restablecer contraseña
            </a>
          </p>
          <p style="margin:0;font-size:13px;color:#71717a;">
            El enlace caduca en ${minutos} minutos. Si no fuiste tú, puedes ignorar este correo.
          </p>
          <hr style="border:none;border-top:1px solid #e4e4e7;margin:24px 0;" />
          <p style="margin:0;font-size:12px;color:#a1a1aa;word-break:break-all;">
            Si el botón no funciona, copia y pega este enlace:<br/>
            <a href="${enlace}" style="color:#4f46e5;text-decoration:none;">${enlace}</a>
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>`;
  return { asunto, html };
}
