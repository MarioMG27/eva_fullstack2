import React, { useState, useEffect } from 'react';
import { Button } from '../atoms/Button';
import { EtiquetaEstado } from '../atoms/EtiquetaEstado';
import { FormularioReagendarCita } from './FormularioReagendarCita';
import { ModuloAgendamiento, type ServiceItem } from './ModuloAgendamiento';
import { citaService, type CitaApi } from '../../services/citaService';
import { mascotaService } from '../../services/mascotaService';
import { authService } from '../../services/authService';

export interface Cita {
  id: number;
  usuarioId?: number;
  mascotaId?: number;
  servicio: string;
  paciente: string;
  dueno: string;
  fecha: string;
  hora: string;
  estado: 'Pendiente' | 'Confirmado' | 'Atendido' | 'Cancelado';
}

const SERVICIO_DEFAULT: ServiceItem = {
  id: 1,
  titulo: 'Consulta Médica General',
  descripcion: 'Agendamiento rápido desde la Recepción',
  icono: '🩺',
  precio: '$15.000',
};

const normalizarEstado = (estadoApi?: string): Cita['estado'] => {
  const est = (estadoApi || 'pendiente').toLowerCase();
  if (est === 'confirmada' || est === 'confirmado') return 'Confirmado';
  if (est === 'atendida' || est === 'atendido') return 'Atendido';
  if (est === 'cancelada' || est === 'cancelado') return 'Cancelado';
  return 'Pendiente';
};

export const TablaCitasRecepcion: React.FC = () => {
  const [citas, setCitas] = useState<Cita[]>([]);
  const [citasRaw, setCitasRaw] = useState<CitaApi[]>([]);
  const [cargando, setCargando] = useState(true);
  const [citaAReagendar, setCitaAReagendar] = useState<Cita | null>(null);
  const [servicioAgendamiento, setServicioAgendamiento] = useState<ServiceItem | null>(null);

  const cargarCitas = async () => {
    setCargando(true);
    try {
      const [citasApi, mascotasApi, usuariosApi] = await Promise.all([
        citaService.obtenerTodas(),
        mascotaService.obtenerTodas().catch(() => []),
        authService.getAllUsers().catch(() => []),
      ]);

      setCitasRaw(citasApi);

      const mapaMascotas = new Map<number, string>();
      mascotasApi.forEach((m) => {
        if (m.id) mapaMascotas.set(m.id, m.nombre);
      });

      const mapaUsuarios = new Map<number, string>();
      usuariosApi.forEach((u) => {
        if (u.id) mapaUsuarios.set(u.id, u.nombre);
      });

      const citasMapeadas: Cita[] = citasApi.map((item) => ({
        id: item.id!,
        usuarioId: item.usuarioId,
        mascotaId: item.mascotaId,
        servicio: item.motivo,
        paciente: mapaMascotas.get(item.mascotaId) || `Mascota #${item.mascotaId}`,
        dueno: mapaUsuarios.get(item.usuarioId) || `Usuario #${item.usuarioId}`,
        fecha: item.fecha,
        hora: item.hora ? item.hora.slice(0, 5) : '09:00',
        estado: normalizarEstado(item.estado),
      }));

      setCitas(citasMapeadas);
    } catch (error) {
      console.error('Error al cargar citas desde el microservicio (8083):', error);
      alert('No se pudieron cargar las citas desde el microservicio agendamiento (8083).');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarCitas();
  }, []);

  const handleCambiarEstado = async (id: number, nuevoEstado: Cita['estado']) => {
    try {
      await citaService.actualizarEstado(id, nuevoEstado.toLowerCase());
      setCitas((prev) =>
        prev.map((c) => (c.id === id ? { ...c, estado: nuevoEstado } : c))
      );
    } catch (error) {
      console.error('Error al actualizar estado de cita:', error);
      alert('No se pudo actualizar el estado de la cita.');
    }
  };

  const handleReagendar = async (citaId: number, nuevaFecha: string, nuevaHora: string) => {
    const original = citasRaw.find((c) => c.id === citaId);
    if (!original) return;

    try {
      await citaService.actualizarCita(citaId, {
        ...original,
        fecha: nuevaFecha,
        hora: nuevaHora,
        estado: 'pendiente',
      });

      setCitas((prev) =>
        prev.map((c) =>
          c.id === citaId
            ? { ...c, fecha: nuevaFecha, hora: nuevaHora, estado: 'Pendiente' }
            : c
        )
      );
      setCitaAReagendar(null);
    } catch (error) {
      console.error('Error al reagendar cita:', error);
      alert('No se pudo reagendar la cita en la base de datos.');
    }
  };

  const obtenerVariante = (estado: Cita['estado']) => {
    switch (estado) {
      case 'Atendido':
        return 'success';
      case 'Confirmado':
        return 'primary';
      case 'Cancelado':
        return 'danger';
      case 'Pendiente':
      default:
        return 'warning';
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4 className="fw-bold mb-0">🗓️ Control General de Citas y Agendamiento</h4>
        <Button variant="success" onClick={() => setServicioAgendamiento(SERVICIO_DEFAULT)}>
          📅 + Agendar Cita (Módulo Reutilizado)
        </Button>
      </div>

      {cargando ? (
        <div className="text-center py-4 text-muted">Cargando agenda de citas desde MySQL...</div>
      ) : citas.length === 0 ? (
        <div className="alert alert-light border text-center py-4">
          No hay citas agendadas registradas en el sistema.
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover align-middle border shadow-sm">
            <thead className="table-light">
              <tr>
                <th>Servicio</th>
                <th>Mascota / Paciente</th>
                <th>Dueño / Tutor</th>
                <th>Fecha</th>
                <th>Hora</th>
                <th>Estado</th>
                <th className="text-end">Acciones Recepción</th>
              </tr>
            </thead>
            <tbody>
              {citas.map((c) => (
                <tr key={c.id}>
                  <td className="fw-semibold">{c.servicio}</td>
                  <td>
                    <strong className="text-dark">{c.paciente}</strong>
                  </td>
                  <td className="fw-semibold text-secondary">{c.dueno}</td>
                  <td>{c.fecha}</td>
                  <td>{c.hora} hrs</td>
                  <td>
                    <EtiquetaEstado texto={c.estado} variante={obtenerVariante(c.estado)} />
                  </td>
                  <td className="text-end">
                    <div className="d-flex justify-content-end gap-2">
                      {c.estado !== 'Confirmado' && c.estado !== 'Atendido' && c.estado !== 'Cancelado' && (
                        <Button
                          variant="success"
                          size="sm"
                          onClick={() => handleCambiarEstado(c.id, 'Confirmado')}
                        >
                          Confirmar
                        </Button>
                      )}
                      {c.estado !== 'Cancelado' && (
                        <Button
                          variant="warning"
                          size="sm"
                          onClick={() => setCitaAReagendar(c)}
                        >
                          Reagendar
                        </Button>
                      )}
                      {c.estado !== 'Cancelado' && (
                        <Button
                          variant="outline-danger"
                          size="sm"
                          onClick={() => handleCambiarEstado(c.id, 'Cancelado')}
                        >
                          Cancelar
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {servicioAgendamiento && (
        <ModuloAgendamiento
          service={servicioAgendamiento}
          onClose={() => {
            setServicioAgendamiento(null);
            cargarCitas();
          }}
        />
      )}

      {citaAReagendar && (
        <FormularioReagendarCita
          cita={citaAReagendar}
          onGuardar={handleReagendar}
          onCerrar={() => setCitaAReagendar(null)}
        />
      )}
    </div>
  );
};