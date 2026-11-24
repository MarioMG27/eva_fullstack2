import React, { useEffect, useState } from 'react';
import { mensajeService, type MensajeContacto } from '../../services/mensajeService';
import { Button } from '../atoms/Button';

export const TablaMensajesContacto: React.FC = () => {
  const [mensajes, setMensajes] = useState<MensajeContacto[]>([]);
  const [cargando, setCargando] = useState(true);

  const cargarMensajes = async () => {
    setCargando(true);
    try {
      const datos = await mensajeService.obtenerMensajes();
      setMensajes(datos);
    } catch (error) {
      console.error('Error al cargar mensajes:', error);
      alert('No se pudieron cargar los mensajes desde el microservicio (8087).');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarMensajes();
  }, []);

  const handleMarcarAtendido = async (id: number) => {
    try {
      const actualizado = await mensajeService.marcarComoAtendido(id);
      setMensajes((prev) =>
        prev.map((m) => (m.id === id ? { ...m, leido: actualizado.leido ?? true } : m))
      );
    } catch (error) {
      console.error('Error al marcar como atendido:', error);
      alert('No se pudo actualizar el estado del mensaje.');
    }
  };

  const handleEliminar = async (id: number) => {
    const confirmado = window.confirm(
      '¿Estás seguro de que deseas eliminar este mensaje de contacto?'
    );
    if (!confirmado) return;

    try {
      await mensajeService.eliminarMensaje(id);
      setMensajes((prev) => prev.filter((m) => m.id !== id));
    } catch (error) {
      console.error('Error al eliminar mensaje:', error);
      alert('No se pudo eliminar el mensaje.');
    }
  };

  if (cargando) {
    return <div className="text-center py-4 text-muted">Cargando consultas recibidas...</div>;
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h4 className="fw-bold mb-1">📩 Consultas y Mensajes Web</h4>
          <p className="text-muted small mb-0">
            Gestiona los mensajes enviados desde el formulario de contacto.
          </p>
        </div>
        <Button variant="outline-primary" size="sm" onClick={cargarMensajes}>
          🔄 Actualizar
        </Button>
      </div>

      {mensajes.length === 0 ? (
        <div className="alert alert-light border text-center py-4">
          No hay mensajes de contacto registrados todavía.
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead className="table-light">
              <tr>
                <th>ID</th>
                <th>Remitente</th>
                <th>Asunto y Mensaje</th>
                <th>Fecha</th>
                <th>Estado</th>
                <th className="text-end">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {mensajes.map((msg) => (
                <tr key={msg.id}>
                  <td className="fw-bold">#{msg.id}</td>
                  <td>
                    <div className="fw-semibold">{msg.nombreRemitente}</div>
                    <small className="text-muted">{msg.emailRemitente}</small>
                  </td>
                  <td>
                    <div className="fw-bold text-dark">{msg.asunto}</div>
                    <p className="mb-0 small text-secondary">{msg.contenido}</p>
                  </td>
                  <td>
                    <small className="text-muted">
                      {msg.fechaEnvio
                        ? new Date(msg.fechaEnvio).toLocaleString('es-CL')
                        : 'Reciente'}
                    </small>
                  </td>
                  <td>
                    {msg.leido ? (
                      <span className="badge bg-success">ATENDIDO</span>
                    ) : (
                      <span className="badge bg-warning text-dark">PENDIENTE</span>
                    )}
                  </td>
                  <td className="text-end">
                    <div className="d-flex justify-content-end gap-2">
                      {!msg.leido && msg.id && (
                        <Button
                          variant="success"
                          size="sm"
                          onClick={() => handleMarcarAtendido(msg.id!)}
                        >
                          ✅ Atender
                        </Button>
                      )}
                      {msg.id && (
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => handleEliminar(msg.id!)}
                        >
                          🗑️ Eliminar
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
    </div>
  );
};