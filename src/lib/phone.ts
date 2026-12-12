import { onlyDigits } from "./utils";

/**
 * Devuelve un enlace de WhatsApp con el mensaje prellenado.
 * Normaliza teléfonos venezolanos: 0412..., 412..., +58 412...
 */
export function whatsappLink(telefono: string | null | undefined, message: string): string | null {
  if (!telefono) return null;
  let digits = onlyDigits(telefono);
  if (!digits) return null;

  if (digits.startsWith("0")) {
    digits = `58${digits.slice(1)}`;
  } else if (!digits.startsWith("58")) {
    digits = `58${digits}`;
  }

  if (digits.length < 10) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function telefonoParaLlamar(telefono: string | null | undefined): string | null {
  if (!telefono) return null;
  const digits = onlyDigits(telefono);
  return digits ? `tel:+${digits.startsWith("58") ? digits : `58${digits.replace(/^0/, "")}`}` : null;
}
