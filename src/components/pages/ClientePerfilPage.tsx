import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { authService } from '../../services/authService';
import { ordenService } from '../../services/ordenService';
import { mascotaService } from '../../services/mascotaService';
import { citaService } from '../../services/citaService';
import { TablaHorasAgendadas, type Cita } from '../organisms/TablaHorasAgendadas';
import { FichaMascota, type RegistroMascota } from '../organisms/FichaMascota';
import { HistorialComprasTabla, type CompraHistorial } from '../organisms/HistorialComprasTabla';

const normalizarEstadoCita = (estadoApi?: string): Cita['estado'] => {
  const est = (estadoApi || 'pendiente').toLowerCase();
  if (est === 'confirmada' || est === 'confirmado') return 'Confirmado';
  if (est === 'cancelada' || est === 'cancelado') return 'Cancelado';
  return 'Pendiente';
};

export const ClientePerfilPage: React.FC = () => {
  const location = useLocation();
  const [user, setUser] = useState(authService.getCurrentUser());
  const [citas, setCitas] = useState<Cita[]>([]);
  const [mascotas, setMascotas] = useState<RegistroMascota[]>([]);
  const [compras, setCompras] = useState<CompraHistorial[]>([]);
  const [cargandoDatos, setCargandoDatos] = useState(true);
  const [tabActiva, setTabActiva] = useState<'horas' | 'mascotas' | 'compras'>('horas');

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    setUser(currentUser);

    const cargarDatosPerfil = async () => {
      if (!currentUser?.id) {
        setCitas([]);
        setMascotas([]);
        setCompras([]);
        setCargandoDatos(false);
        return;
      }

      setCargandoDatos(true);
      try {
        const [mascotasApi, citasApi, ordenesApi] = await Promise.all([
          mascotaService.obtenerPorUsuario(currentUser.id).catch(() => []),
          citaService.obtenerPorUsuario(currentUser.id).catch(() => []),
          ordenService.obtenerOrdenesPorUsuario(currentUser.id).catch(() => []),
        ]);

        // Mapa de ID -> Nombre de mascota para mostrar en las citas
        const mapaMascotas = new Map<number, string>();
        mascotasApi.forEach((m) => {
          if (m.id) mapaMascotas.set(m.id, m.nombre);
        });

        // 1. Mapear Mascotas reales (8082)
        const mascotasMapeadas: RegistroMascota[] = mascotasApi.map((m) => ({
          id: m.id!,
          nombre: m.nombre,
          especie: m.especie,
          raza: m.raza || 'Mestizo / No especificada',
          edad: m.edad ? `${m.edad} años` : 'No registrada',
          vacunas: [
            { nombre: 'Control Preventivo / Vacunación', fecha: 'Al día', estado: 'Al día' },
          ],
        }));
        setMascotas(mascotasMapeadas);

        // 2. Mapear Citas reales (8083)
        const citasMapeadas: Cita[] = citasApi.map((c) => ({
          id: c.id!,
          servicio: c.motivo,
          paciente: mapaMascotas.get(c.mascotaId) || `Mascota #${c.mascotaId}`,
          fecha: c.fecha,
          hora: c.hora ? c.hora.slice(0, 5) : '09:00',
          estado: normalizarEstadoCita(c.estado),
        }));
        setCitas(citasMapeadas);

        // 3. Mapear Órdenes reales (8086)
        const comprasMapeadas: CompraHistorial[] = ordenesApi.map((ord) => ({
          id: `ORD-${ord.id}`,
          fecha: ord.fechaOrden
            ? new Date(ord.fechaOrden).toLocaleDateString('es-CL')
            : new Date().toLocaleDateString('es-CL'),
          total: ord.total,
          items: (ord.detalles || []).map((d) => `${d.nombreProducto} x${d.cantidad}`),
          estado: ord.estado?.toLowerCase() === 'entregada' ? 'Entregado' : 'Procesado',
        }));
        setCompras(comprasMapeadas);
      } catch (error) {
        console.error('Error al cargar datos del perfil desde los microservicios:', error);
      } finally {
        setCargandoDatos(false);
      }
    };

    cargarDatosPerfil();

    const targetTab = (location.state as any)?.tab;
    if (targetTab === 'compras' || targetTab === 'mascotas' || targetTab === 'horas') {
      setTabActiva(targetTab);
    }
  }, [location]);

  const handleCancelarCita = async (id: number) => {
    try {
      await citaService.actualizarEstado(id, 'cancelada');
      setCitas((prev) =>
        prev.map((c) => (c.id === id ? { ...c, estado: 'Cancelado' } : c))
      );
    } catch (error) {
      console.error('Error al cancelar cita:', error);
      alert('No se pudo cancelar la cita en el servidor.');
    }
  };

  const handleConfirmarCita = async (id: number) => {
    try {
      await citaService.actualizarEstado(id, 'confirmada');
      setCitas((prev) =>
        prev.map((c) => (c.id === id ? { ...c, estado: 'Confirmado' } : c))
      );
    } catch (error) {
      console.error('Error al confirmar cita:', error);
      alert('No se pudo confirmar la cita en el servidor.');
    }
  };

  return (
    <div className="py-3">
      {/* Encabezado del Perfil */}
      <div className="bg-dark text-white p-4 rounded mb-4 shadow-sm d-flex align-items-center justify-content-between">
        <div>
          <h2 className="fw-bold mb-1">👤 Mi Perfil de Tutor</h2>
          <p className="mb-0 text-muted">
            Bienvenido, <strong>{user?.nombre || 'Cliente Registrado'}</strong> ({user?.email || 'cliente@gmail.com'})
          </p>
        </div>
        <span className="badge bg-success px-3 py-2 fs-6">Cliente Activo</span>
      </div>

      {/* Navegación por Pestañas */}
      <ul className="nav nav-tabs mb-4 border-bottom">
        <li className="nav-item">
          <button
            className={`nav-link fw-bold ${tabActiva === 'horas' ? 'active text-success' : 'text-secondary'}`}
            onClick={() => setTabActiva('horas')}
          >
            📅 Mis Horas Agendadas ({citas.length})
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link fw-bold ${tabActiva === 'mascotas' ? 'active text-success' : 'text-secondary'}`}
            onClick={() => setTabActiva('mascotas')}
          >
            🐾 Ficha de Mascotas y Vacunas ({mascotas.length})
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link fw-bold ${tabActiva === 'compras' ? 'active text-success' : 'text-secondary'}`}
            onClick={() => setTabActiva('compras')}
          >
            🛍️ Historial de Compras ({compras.length})
          </button>
        </li>
      </ul>

      {/* Contenido según la Pestaña Activa */}
      {cargandoDatos ? (
        <div className="text-center py-5 text-muted">
          Sincronizando tus citas, mascotas y compras desde MySQL...
        </div>
      ) : (
        <>
          {tabActiva === 'horas' && (
            <div className="card shadow-sm border-0 p-4">
              <h4 className="fw-bold mb-3">Mis Citas Médicas</h4>
              <TablaHorasAgendadas
                citas={citas}
                onCancelarCita={handleCancelarCita}
                onConfirmarCita={handleConfirmarCita}
              />
            </div>
          )}

          {tabActiva === 'mascotas' && (
            mascotas.length === 0 ? (
              <div className="alert alert-info text-center py-4">
                Aún no tienes mascotas registradas. Al agendar tu primera hora médica se creará su ficha automáticamente.
              </div>
            ) : (
              <div className="row row-cols-1 row-cols-md-2 g-4">
                {mascotas.map((mascota) => (
                  <div key={mascota.id} className="col">
                    <FichaMascota mascota={mascota} />
                  </div>
                ))}
              </div>
            )
          )}

          {tabActiva === 'compras' && (
            <div className="card shadow-sm border-0 p-4">
              <h4 className="fw-bold mb-3">Historial de Compras de Productos</h4>
              <HistorialComprasTabla compras={compras} />
            </div>
          )}
        </>
      )}
    </div>
  );
};