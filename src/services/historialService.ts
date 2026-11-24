export interface ConsultaApi {
  id?: number;
  mascotaId: number;
  veterinarioId: number;
  citaId?: number | null;
  fechaConsulta?: string;
  motivo: string;
  diagnostico: string;
  tratamiento?: string;
  observaciones?: string;
  pesoActual?: number | null;
  temperatura?: number | null;
}

export interface VacunaApi {
  id?: number;
  mascotaId: number;
  veterinarioId: number;
  nombreVacuna: string;
  lote?: string;
  fechaAplicacion: string; // YYYY-MM-DD
  proximaDosis?: string | null;
  observaciones?: string;
}

const API_HISTORIAL_URL = 'http://localhost:8084/api/historial';

export const historialService = {
  // Consultas
  obtenerConsultasPorMascota: async (mascotaId: number): Promise<ConsultaApi[]> => {
    const respuesta = await fetch(`${API_HISTORIAL_URL}/consultas/mascota/${mascotaId}`);
    if (!respuesta.ok) {
      throw new Error(`Error HTTP ${respuesta.status} al obtener consultas`);
    }
    return await respuesta.json();
  },

  registrarConsulta: async (consulta: Omit<ConsultaApi, 'id' | 'fechaConsulta'>): Promise<ConsultaApi> => {
    const respuesta = await fetch(`${API_HISTORIAL_URL}/consultas`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(consulta),
    });
    if (!respuesta.ok) {
      throw new Error(`Error HTTP ${respuesta.status} al registrar consulta`);
    }
    return await respuesta.json();
  },

  // Vacunas
  obtenerVacunasPorMascota: async (mascotaId: number): Promise<VacunaApi[]> => {
    const respuesta = await fetch(`${API_HISTORIAL_URL}/vacunas/mascota/${mascotaId}`);
    if (!respuesta.ok) {
      throw new Error(`Error HTTP ${respuesta.status} al obtener vacunas`);
    }
    return await respuesta.json();
  },

  registrarVacuna: async (vacuna: Omit<VacunaApi, 'id'>): Promise<VacunaApi> => {
    const respuesta = await fetch(`${API_HISTORIAL_URL}/vacunas`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(vacuna),
    });
    if (!respuesta.ok) {
      throw new Error(`Error HTTP ${respuesta.status} al registrar vacuna`);
    }
    return await respuesta.json();
  },
};