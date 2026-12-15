import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { authService } from '../../services/authService';
import { ordenService } from '../../services/ordenService';
import { mascotaService } from '../../services/mascotaService';
import { citaService } from '../../services/citaService';
import { TablaHorasAgendadas, type Cita } from '../organisms/TablaHorasAgendadas';
import { FichaMascota, type RegistroMascota } from '../organisms/FichaMascota';
import { HistorialComprasTabla, type CompraHistorial } from '../organisms/HistorialComprasTabla';
import { mensajeService, type MensajeContacto } from '../../services/mensajeService';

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
  const [mensajes, setMensajes] = useState<MensajeContacto[]>([]);
  const [cargandoDatos, setCargandoDatos] = useState(true);
  const [tabActiva, setTabActiva] = useState<'horas' | 'mascotas' | 'compras' | 'mensajes'>('horas');

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    setUser(currentUser);

    const cargarDatosPerfil = async () => {
      if (!currentUser?.id) {
        setCitas([]);
        setMascotas([]);
        setCompras([]);
        setMensajes([]);
        setCargandoDatos(false);
        return;
      }

      setCargandoDatos(true);
      try {
        const [mascotasApi, citasApi, ordenesApi, mensajesApi] = await Promise.all([
          mascotaService.obtenerPorUsuario(currentUser.id).catch(() => []),
          citaService.obtenerPorUsuario(currentUser.id).catch(() => []),
          ordenService.obtenerOrdenesPorUsuario(currentUser.id).catch(() => []),
          currentUser.email
            ? mensajeService.obtenerPorEmail(currentUser.email).catch(() => [])
            : Promise.resolve([]),
        ]);

        const mapaMascotas = new Map<number, string>();
        mascotasApi.forEach((m) => {
          if (m.id) mapaMascotas.set(m.id, m.nombre);
        });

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

        const citasMapeadas: Cita[] = citasApi.map((c) => ({
          id: c.id!,
          servicio: c.motivo,
          paciente: mapaMascotas.get(c.mascotaId) || `Mascota #${c.mascotaId}`,
          fecha: c.fecha,
          hora: c.hora ? c.hora.slice(0, 5) : '09:00',
          estado: normalizarEstadoCita(c.estado),
        }));
        setCitas(citasMapeadas);

        const comprasMapeadas: CompraHistorial[] = ordenesApi.map((ord: any) => ({
          id: `ORD-${ord.id}`,
          fecha: ord.fechaOrden
            ? new Date(ord.fechaOrden).toLocaleDateString('es-CL')
            : new Date().toLocaleDateString('es-CL'),
          total: ord.total,
          items: (ord.detalles || []).map((d: any) => `${d.nombreProducto} x${d.cantidad}`),
          estado: ord.estado?.toLowerCase() === 'entregada' ? 'Entregado' : 'Procesado',
          detalles: (ord.detalles || []).map((d: any) => ({
            nombreProducto: d.nombreProducto,
            cantidad: d.cantidad,
            precioUnitario: d.precioUnitario ?? d.precio ?? 0,
            subtotal: d.subtotal ?? (d.precioUnitario ?? d.precio ?? 0) * d.cantidad,
          })),
          direccionEntrega: ord.direccionEntrega || currentUser.direccion || 'Retiro en clínica',
          telefonoContacto: ord.telefonoContacto || currentUser.telefono || 'No registrado',
        }));
        setCompras(comprasMapeadas);

        setMensajes(mensajesApi);
      } catch (error) {
        console.error('Error al cargar datos del perfil desde los microservicios:', error);
      } finally {
        setCargandoDatos(false);
      }
    };

    cargarDatosPerfil();

    const targetTab = (location.state as any)?.tab;
    if (['compras', 'mascotas', 'horas', 'mensajes'].includes(targetTab)) {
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
      <div className="bg-dark text-white p-4 rounded mb-4 shadow-sm d-flex align-items-center justify-content-between">
        <div>
          <h2 className="fw-bold mb-1">👤 Mi Perfil de Tutor</h2>
          <p className="mb-0 text-muted">
            Bienvenido, <strong>{user?.nombre || 'Cliente Registrado'}</strong> ({user?.email || 'cliente@gmail.com'})
          </p>
        </div>
        <span className="badge bg-success px-3 py-2 fs-6">Cliente Activo</span>
      </div>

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
        <li className="nav-item">
          <button
            className={`nav-link fw-bold ${tabActiva === 'mensajes' ? 'active text-success' : 'text-secondary'}`}
            onClick={() => setTabActiva('mensajes')}
          >
            📩 Mis Consultas ({mensajes.length})
          </button>
        </li>
      </ul>

      {cargandoDatos ? (
        <div className="text-center py-5 text-muted">
          Sincronizando tus citas, mascotas, compras y consultas desde MySQL...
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
              <HistorialComprasTabla compras={compras} usuario={user} />
            </div>
          )}

          {tabActiva === 'mensajes' && (
            <div className="card shadow-sm border-0 p-4">
              <h4 className="fw-bold mb-3">📩 Mis Consultas y Respuestas</h4>
              {mensajes.length === 0 ? (
                <div className="alert alert-info text-center py-4 mb-0">
                  Aún no has enviado consultas desde la sección Contacto.
                </div>
              ) : (
                <div className="d-flex flex-column gap-3">
                  {mensajes.map((msg) => (
                    <div key={msg.id} className="border rounded-3 p-3 bg-white shadow-sm">
                      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                        <div>
                          <span className="fw-bold text-primary">
                            Consulta #{msg.id}: {msg.asunto}
                          </span>
                          {msg.fechaEnvio && (
                            <span className="text-muted small ms-2">
                              • {new Date(msg.fechaEnvio).toLocaleString('es-CL')}
                            </span>
                          )}
                        </div>
                        <span
                          className={`badge ${
                            msg.leido ? 'bg-success' : 'bg-warning text-dark'
                          }`}
                        >
                          {msg.leido ? '✓ Respondido' : 'Pendiente de respuesta'}
                        </span>
                      </div>

                      <p className="mb-2 text-dark">{msg.contenido}</p>

                      {msg.respuesta ? (
                        <div className="bg-light border-start border-4 border-success rounded p-3 mt-3">
                          <div className="d-flex justify-content-between align-items-center mb-1">
                            <strong className="text-success small">
                              🏥 Respuesta de Recepción — {msg.asuntoRespuesta || `Re: ${msg.asunto}`}
                            </strong>
                            {msg.fechaRespuesta && (
                              <small className="text-muted">
                                {new Date(msg.fechaRespuesta).toLocaleString('es-CL')}
                              </small>
                            )}
                          </div>
                          <p className="mb-0 small text-dark">{msg.respuesta}</p>
                        </div>
                      ) : (
                        <div className="small text-muted fst-italic mt-2">
                          Nuestro equipo de recepción responderá tu consulta a la brevedad.
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};