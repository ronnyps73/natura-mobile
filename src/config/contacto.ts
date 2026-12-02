// src/config/contacto.ts
// Equipo de atención de NaturMD: ahí se agendan las citas (llamada o WhatsApp).
// Es el mismo número que usa el backend (DOCTOR_TELEFONO en el .env del servidor, que es el teléfono de atención de NaturMD); las
// recomendaciones nuevas traen el número del servidor en recomendacion.contacto.
export const TELEFONO_CITAS = '17869669388';
export const TELEFONO_CITAS_FORMATO = '+1 786 966 9388';

function soloDigitos(telefono?: string | null): string {
  return String(telefono || '').replace(/\D/g, '') || TELEFONO_CITAS;
}

export function telefonoCitasFormateado(telefono?: string | null): string {
  const numero = soloDigitos(telefono);
  return numero === TELEFONO_CITAS ? TELEFONO_CITAS_FORMATO : `+${numero}`;
}

// WhatsApp con el mensaje ya escrito (el paciente lo puede cambiar antes de enviarlo)
export function linkWhatsappCita(mensaje: string, telefono?: string | null): string {
  return `https://wa.me/${soloDigitos(telefono)}?text=${encodeURIComponent(mensaje)}`;
}
