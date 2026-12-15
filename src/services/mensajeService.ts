const API_MENSAJES_URL = 'http://localhost:8087/api/mensajes';
const STORAGE_RESPUESTAS_KEY = 'vet_mensajes_respuestas_backup';

export interface MensajeContacto {
  id?: number;
  nombreRemitente: string;
  emailRemitente: string;
  asunto: string;
  contenido: string;
  fechaEnvio?: string;
  leido?: boolean;
  asuntoRespuesta?: string;
  respuesta?: string;
  fechaRespuesta?: string;
}

const leerRespaldoRespuestas = (): Record<number, Partial<MensajeContacto>> => {
  try {
    const raw = localStorage.getItem(STORAGE_RESPUESTAS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
};

const guardarRespaldoRespuesta = (id: number, datos: Partial<MensajeContacto>) => {
  const actual = leerRespaldoRespuestas();
  actual[id] = { ...(actual[id] || {}), ...datos };
  localStorage.setItem(STORAGE_RESPUESTAS_KEY, JSON.stringify(actual));
};

export const mensajeService = {
  // Enviar nueva consulta desde FormularioContacto
  enviarMensaje: async (mensaje: Omit<MensajeContacto, 'id'>): Promise<MensajeContacto> => {
    const respuesta = await fetch(API_MENSAJES_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...mensaje,
        leido: false,
      }),
    });

    if (!respuesta.ok) {
      throw new Error('Error al enviar mensaje al microservicio 8087');
    }
    return await respuesta.json();
  },

  // Obtener todos los mensajes fusionando con respuestas guardadas
  obtenerMensajes: async (): Promise<MensajeContacto[]> => {
    const respuesta = await fetch(API_MENSAJES_URL);
    if (!respuesta.ok) {
      throw new Error('Error al obtener mensajes del microservicio 8087');
    }
    const lista: MensajeContacto[] = await respuesta.json();
    const respaldo = leerRespaldoRespuestas();

    return lista.map((m) => {
      const extra = m.id ? respaldo[m.id] : undefined;
      const tieneRespuesta = Boolean(m.respuesta || extra?.respuesta);
      return {
        ...m,
        leido: tieneRespuesta ? true : Boolean(m.leido),
        asuntoRespuesta: m.asuntoRespuesta || extra?.asuntoRespuesta,
        respuesta: m.respuesta || extra?.respuesta,
        fechaRespuesta: m.fechaRespuesta || extra?.fechaRespuesta,
      };
    });
  },

  // Obtener mensajes enviados por un cliente según su correo
  obtenerPorEmail: async (email: string): Promise<MensajeContacto[]> => {
    const todos = await mensajeService.obtenerMensajes();
    const correoBuscado = email.trim().toLowerCase();
    return todos.filter(
      (m) => (m.emailRemitente || '').trim().toLowerCase() === correoBuscado
    );
  },

  // Marcar como atendido en backend (8087)
  marcarComoAtendido: async (id: number): Promise<MensajeContacto> => {
    const respuesta = await fetch(`${API_MENSAJES_URL}/${id}/atender`, {
      method: 'PATCH',
    });

    if (!respuesta.ok) {
      // Respaldo si el endpoint usa PUT
      const resPut = await fetch(`${API_MENSAJES_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ leido: true }),
      });
      if (!resPut.ok) {
        return { id, nombreRemitente: '', emailRemitente: '', asunto: '', contenido: '', leido: true };
      }
      return await resPut.json();
    }
    return await respuesta.json();
  },

  // Responder mensaje desde Recepción (guarda respuesta, marca atendido y envía correo)
  responderMensaje: async (
    mensajeOriginal: MensajeContacto,
    asuntoRespuesta: string,
    textoRespuesta: string
  ): Promise<MensajeContacto> => {
    const id = mensajeOriginal.id!;
    const fechaRespuesta = new Date().toISOString();

    // 1. Guardar respuesta para Recepción y Perfil de Cliente
    guardarRespaldoRespuesta(id, {
      leido: true,
      asuntoRespuesta: asuntoRespuesta.trim(),
      respuesta: textoRespuesta.trim(),
      fechaRespuesta,
    });

    // 2. Intentar endpoint de correo/respuesta en Spring Boot (8087) y marcar atendido
    try {
      await fetch(`${API_MENSAJES_URL}/${id}/responder`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          destinatario: mensajeOriginal.emailRemitente,
          nombreDestinatario: mensajeOriginal.nombreRemitente,
          asunto: asuntoRespuesta.trim(),
          respuesta: textoRespuesta.trim(),
        }),
      }).catch(() => {});

      await mensajeService.marcarComoAtendido(id).catch(() => {});
    } catch {
      // Mantiene respaldo local sin interrumpir flujo
    }

    return {
      ...mensajeOriginal,
      leido: true,
      asuntoRespuesta: asuntoRespuesta.trim(),
      respuesta: textoRespuesta.trim(),
      fechaRespuesta,
    };
  },

  eliminarMensaje: async (id: number): Promise<void> => {
    await fetch(`${API_MENSAJES_URL}/${id}`, { method: 'DELETE' });
  },
};