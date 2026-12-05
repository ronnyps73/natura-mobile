/** Extrae mensajes de error de los formatos de respuesta habituales del backend. */
export function extraerMensajesBackend(detalles: unknown): string[] {
  if (Array.isArray(detalles)) {
    return detalles.filter((item): item is string => typeof item === 'string');
  }
  if (typeof detalles !== 'object' || detalles === null || !('message' in detalles)) {
    return [];
  }

  const message = detalles.message;
  if (typeof message === 'string') return [message];
  if (Array.isArray(message)) {
    return message.filter((item): item is string => typeof item === 'string');
  }
  return [];
}
