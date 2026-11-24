export interface CitaApi {
  id?: number;
  usuarioId: number;
  mascotaId: number;
  veterinarioId?: number | null;
  fecha: string; // Formato YYYY-MM-DD
  hora: string;  // Formato HH:mm o HH:mm:ss
  motivo: string;
  estado?: string;
  notas?: string;
  fechaCreacion?: string;
}

const API_CITAS_URL = 'http://localhost:8083/api/citas';

export const citaService = {
  // GET: Listar todas las citas (Recepción / Veterinario)
  obtenerTodas: async (): Promise<CitaApi[]> => {
    const respuesta = await fetch(API_CITAS_URL);
    if (!respuesta.ok) {
      throw new Error(`Error HTTP ${respuesta.status} al obtener citas`);
    }
    return await respuesta.json();
  },

  // GET: Listar citas de un cliente
  obtenerPorUsuario: async (usuarioId: number): Promise<CitaApi[]> => {
    const respuesta = await fetch(`${API_CITAS_URL}/usuario/${usuarioId}`);
    if (!respuesta.ok) {
      throw new Error(`Error HTTP ${respuesta.status} al obtener citas del usuario`);
    }
    return await respuesta.json();
  },

  // POST: Agendar una nueva cita
  agendarCita: async (cita: Omit<CitaApi, 'id' | 'fechaCreacion'>): Promise<CitaApi> => {
    const respuesta = await fetch(API_CITAS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...cita,
        hora: cita.hora.length === 5 ? `${cita.hora}:00` : cita.hora,
        estado: cita.estado || 'pendiente',
      }),
    });

    if (!respuesta.ok) {
      throw new Error(`Error HTTP ${respuesta.status} al agendar cita`);
    }

    return await respuesta.json();
  },

  // PUT: Reagendar o actualizar una cita existente
  actualizarCita: async (id: number, cita: CitaApi): Promise<CitaApi> => {
    const respuesta = await fetch(`${API_CITAS_URL}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...cita,
        hora: cita.hora.length === 5 ? `${cita.hora}:00` : cita.hora,
      }),
    });

    if (!respuesta.ok) {
      throw new Error(`Error HTTP ${respuesta.status} al reagendar cita`);
    }

    return await respuesta.json();
  },

  // PATCH: Cambiar estado de la cita (confirmada, cancelada, atendida)
  actualizarEstado: async (id: number, estado: string): Promise<CitaApi> => {
    const respuesta = await fetch(`${API_CITAS_URL}/${id}/estado`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ estado }),
    });

    if (!respuesta.ok) {
      throw new Error(`Error HTTP ${respuesta.status} al actualizar estado de la cita`);
    }

    return await respuesta.json();
  },
};