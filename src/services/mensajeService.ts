export interface MensajeContacto {
  id?: number;
  remitenteId?: number | null;
  destinatarioId?: number | null;
  nombreRemitente: string;
  emailRemitente: string;
  asunto: string;
  contenido: string;
  tipo?: string;
  leido?: boolean;
  fechaEnvio?: string;
}

const API_MENSAJES_URL = 'http://localhost:8087/api/mensajes';

export const mensajeService = {
  // POST: Enviar un nuevo mensaje de contacto a MySQL
  enviarMensaje: async (datos: {
    nombreRemitente: string;
    emailRemitente: string;
    asunto: string;
    contenido: string;
    remitenteId?: number | null;
  }): Promise<MensajeContacto> => {
    const respuesta = await fetch(API_MENSAJES_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        remitenteId: datos.remitenteId ?? null,
        destinatarioId: null,
        nombreRemitente: datos.nombreRemitente.trim(),
        emailRemitente: datos.emailRemitente.trim(),
        asunto: datos.asunto.trim() || 'Consulta web',
        contenido: datos.contenido.trim(),
        tipo: 'consulta_web',
        leido: false,
      }),
    });

    if (!respuesta.ok) {
      throw new Error(`Error HTTP ${respuesta.status} al enviar mensaje`);
    }

    return await respuesta.json();
  },

  // GET: Listar todos los mensajes almacenados
  obtenerMensajes: async (): Promise<MensajeContacto[]> => {
    const respuesta = await fetch(API_MENSAJES_URL);
    if (!respuesta.ok) {
      throw new Error(`Error HTTP ${respuesta.status} al cargar mensajes`);
    }
    return await respuesta.json();
  },

  // PATCH: Marcar mensaje como atendido/leído en el backend
  marcarComoAtendido: async (id: number): Promise<MensajeContacto> => {
    const respuesta = await fetch(`${API_MENSAJES_URL}/${id}/leido`, {
      method: 'PATCH',
    });

    if (!respuesta.ok) {
      throw new Error(`Error HTTP ${respuesta.status} al actualizar mensaje`);
    }
    return await respuesta.json();
  },

  // DELETE: Eliminar mensaje por ID
  eliminarMensaje: async (id: number): Promise<void> => {
    const respuesta = await fetch(`${API_MENSAJES_URL}/${id}`, {
      method: 'DELETE',
    });

    if (!respuesta.ok) {
      throw new Error(`Error HTTP ${respuesta.status} al eliminar mensaje`);
    }
  },
};