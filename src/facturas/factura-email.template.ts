import type { Factura, Articulo, Usuario } from '@prisma/client';

type FacturaConArticulos = Factura & { articulos: Articulo[] };

const euro = (v: unknown) =>
  new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR',
  }).format(Number(v));

const fecha = (d: Date) =>
  new Intl.DateTimeFormat('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(d);

export function renderFacturaEmail(
  factura: FacturaConArticulos,
  emisor?: Partial<Usuario> | null,
): { asunto: string; html: string } {
  const nombreEmisor =
    emisor?.empresaNombre || emisor?.nombre || 'Tu proveedor';
  const asunto = `Factura ${factura.id} · ${nombreEmisor}`;

  const filas = factura.articulos
    .map(
      (a) => `
      <tr>
        <td style="padding:10px 12px;border-bottom:1px solid #e4e4e7;font-size:14px;color:#18181b;">
          ${a.nombre}
        </td>
        <td style="padding:10px 12px;border-bottom:1px solid #e4e4e7;font-size:14px;color:#71717a;text-align:center;">
          ${a.cantidad}
        </td>
        <td style="padding:10px 12px;border-bottom:1px solid #e4e4e7;font-size:14px;color:#71717a;text-align:right;">
          ${euro(a.precio)}
        </td>
        <td style="padding:10px 12px;border-bottom:1px solid #e4e4e7;font-size:14px;color:#18181b;text-align:right;font-weight:600;">
          ${euro(a.total)}
        </td>
      </tr>`,
    )
    .join('');

  const logo = emisor?.empresaLogoUrl
    ? `<img src="${emisor.empresaLogoUrl}" alt="" width="40" height="40" style="border-radius:8px;border:1px solid #e4e4e7;object-fit:contain;" />`
    : '';

  const html = `<!DOCTYPE html>
<html lang="es">
  <body style="margin:0;padding:24px;background:#fafafa;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#18181b;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:640px;margin:0 auto;">
      <tr>
        <td style="padding-bottom:16px;">
          <table role="presentation" width="100%">
            <tr>
              <td style="vertical-align:middle;">
                <table role="presentation" cellpadding="0" cellspacing="0">
                  <tr>
                    <td style="padding-right:12px;vertical-align:middle;">${logo}</td>
                    <td style="vertical-align:middle;">
                      <div style="font-size:16px;font-weight:600;color:#18181b;">${nombreEmisor}</div>
                      <div style="font-size:13px;color:#71717a;">Factura ${factura.id}</div>
                    </td>
                  </tr>
                </table>
              </td>
              <td style="text-align:right;vertical-align:middle;">
                <span style="display:inline-block;padding:4px 10px;border-radius:9999px;background:rgba(79,70,229,0.1);color:#4f46e5;font-size:12px;font-weight:600;letter-spacing:0.05em;text-transform:uppercase;">
                  ${factura.estado}
                </span>
              </td>
            </tr>
          </table>
        </td>
      </tr>

      <tr>
        <td style="background:#ffffff;border:1px solid #e4e4e7;border-radius:14px;overflow:hidden;">
          <table role="presentation" width="100%" cellpadding="24" cellspacing="0">
            <tr>
              <td>
                <h1 style="margin:0;font-size:22px;color:#18181b;">Hola, ${factura.clienteNombre || 'cliente'}</h1>
                <p style="margin:8px 0 0;font-size:15px;line-height:1.5;color:#3f3f46;">
                  Te enviamos la factura
                  <strong style="color:#18181b;">${factura.id}</strong>
                  ${factura.descripcion ? `· ${factura.descripcion}` : ''}.
                  Vence el <strong>${fecha(factura.fechaVencimiento)}</strong>.
                </p>
              </td>
            </tr>
            <tr>
              <td>
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #e4e4e7;">
                  <tr>
                    <td style="padding:12px;font-size:11px;text-transform:uppercase;letter-spacing:0.05em;color:#71717a;">Artículo</td>
                    <td style="padding:12px;font-size:11px;text-transform:uppercase;letter-spacing:0.05em;color:#71717a;text-align:center;">Cant.</td>
                    <td style="padding:12px;font-size:11px;text-transform:uppercase;letter-spacing:0.05em;color:#71717a;text-align:right;">Precio</td>
                    <td style="padding:12px;font-size:11px;text-transform:uppercase;letter-spacing:0.05em;color:#71717a;text-align:right;">Total</td>
                  </tr>
                  ${filas}
                  <tr>
                    <td colspan="3" style="padding:16px 12px;font-size:14px;color:#3f3f46;">Total a pagar</td>
                    <td style="padding:16px 12px;font-size:22px;font-weight:700;color:#18181b;text-align:right;">${euro(factura.total)}</td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </td>
      </tr>

      <tr>
        <td style="padding-top:20px;font-size:12px;color:#71717a;text-align:center;">
          ${nombreEmisor}
          ${emisor?.empresaCiudad ? ` · ${emisor.empresaCiudad}` : ''}
          ${emisor?.empresaPais ? ` · ${emisor.empresaPais}` : ''}
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return { asunto, html };
}
