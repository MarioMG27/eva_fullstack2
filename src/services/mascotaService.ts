export interface MascotaApi {
  id?: number;
  nombre: string;
  especie: string;
  raza?: string;
  edad?: number;
  peso?: number;
  sexo?: string;
  usuarioId: number;
  fechaCreacion?: string;
}

const API_MASCOTAS_URL = 'http://localhost:8082/api/mascotas';

export const mascotaService = {
  // GET: Listar todas las mascotas
  obtenerTodas: async (): Promise<MascotaApi[]> => {
    const respuesta = await fetch(API_MASCOTAS_URL);
    if (!respuesta.ok) {
      throw new Error(`Error HTTP ${respuesta.status} al obtener mascotas`);
    }
    return await respuesta.json();
  },

  // GET: Listar mascotas de un usuario específico
  obtenerPorUsuario: async (usuarioId: number): Promise<MascotaApi[]> => {
    const respuesta = await fetch(`${API_MASCOTAS_URL}/usuario/${usuarioId}`);
    if (!respuesta.ok) {
      throw new Error(`Error HTTP ${respuesta.status} al obtener mascotas del usuario`);
    }
    return await respuesta.json();
  },

  // POST: Registrar una nueva mascota
  registrarMascota: async (mascota: Omit<MascotaApi, 'id' | 'fechaCreacion'>): Promise<MascotaApi> => {
    const respuesta = await fetch(API_MASCOTAS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(mascota),
    });

    if (!respuesta.ok) {
      throw new Error(`Error HTTP ${respuesta.status} al registrar mascota`);
    }

    return await respuesta.json();
  },
};