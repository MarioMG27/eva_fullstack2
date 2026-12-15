import React, { useEffect, useState } from 'react';
import { mensajeService, type MensajeContacto } from '../../services/mensajeService';
import { Button } from '../atoms/Button';

interface NotificacionUI {
  tipo: 'success' | 'danger' | 'warning';
  titulo: string;
  mensaje: string;
}

export const TablaMensajesContacto: React.FC = () => {
  const [mensajes, setMensajes] = useState<MensajeContacto[]>([]);
  const [cargando, setCargando] = useState(true);

  // Estados del modal de respuesta
  const [mensajeAResponder, setMensajeAResponder] = useState<MensajeContacto | null>(null);
  const [asuntoRespuesta, setAsuntoRespuesta] = useState('');
  const [textoRespuesta, setTextoRespuesta] = useState('');
  const [enviandoRespuesta, setEnviandoRespuesta] = useState(false);

  // Estado para alerta/validación en TypeScript (reemplaza alert() nativo)
  const [notificacion, setNotificacion] = useState<NotificacionUI | null>(null);

  // Estado para confirmación de eliminación en TypeScript (reemplaza window.confirm())
  const [idAEliminar, setIdAEliminar] = useState<number | null>(null);

  const cargarMensajes = async () => {
    setCargando(true);
    try {
      const datos = await mensajeService.obtenerMensajes();
      setMensajes(datos);
    } catch (error) {
      console.error('Error al cargar mensajes:', error);
      setNotificacion({
        tipo: 'danger',
        titulo: 'Error de conexión',
        mensaje: 'No se pudieron cargar los mensajes desde el microservicio (8087).',
      });
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarMensajes();
  }, []);

  const abrirModalRespuesta = (msg: MensajeContacto) => {
    setMensajeAResponder(msg);
    setAsuntoRespuesta(`Re: ${msg.asunto || 'Consulta Veterinaria'}`);
    setTextoRespuesta('');
  };

  const cerrarModalRespuesta = () => {
    setMensajeAResponder(null);
    setAsuntoRespuesta('');
    setTextoRespuesta('');
  };

  const handleEnviarRespuesta = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mensajeAResponder || !asuntoRespuesta.trim() || !textoRespuesta.trim()) return;

    setEnviandoRespuesta(true);
    try {
      const actualizado = await mensajeService.responderMensaje(
        mensajeAResponder,
        asuntoRespuesta,
        textoRespuesta
      );

      setMensajes((prev) =>
        prev.map((m) => (m.id === actualizado.id ? actualizado : m))
      );

      const correoDestino = mensajeAResponder.emailRemitente;
      cerrarModalRespuesta();

      setNotificacion({
        tipo: 'success',
        titulo: 'Respuesta enviada con éxito',
        mensaje: `La respuesta fue enviada a ${correoDestino} y publicada en su perfil de cliente.`,
      });
    } catch (error) {
      console.error('Error al responder mensaje:', error);
      setNotificacion({
        tipo: 'danger',
        titulo: 'Error al responder',
        mensaje: 'No se pudo procesar la respuesta del mensaje.',
      });
    } finally {
      setEnviandoRespuesta(false);
    }
  };

  const confirmarEliminacion = async () => {
    if (idAEliminar === null) return;

    try {
      await mensajeService.eliminarMensaje(idAEliminar);
      setMensajes((prev) => prev.filter((m) => m.id !== idAEliminar));
      setNotificacion({
        tipo: 'warning',
        titulo: 'Mensaje eliminado',
        mensaje: `La consulta #${idAEliminar} ha sido eliminada correctamente.`,
      });
    } catch (error) {
      console.error('Error al eliminar mensaje:', error);
      setNotificacion({
        tipo: 'danger',
        titulo: 'Error al eliminar',
        mensaje: 'No se pudo eliminar el mensaje en el servidor.',
      });
    } finally {
      setIdAEliminar(null);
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
            Gestiona y responde los mensajes enviados desde el formulario de contacto.
          </p>
        </div>
        <Button variant="outline-primary" size="sm" onClick={cargarMensajes}>
          🔄 Actualizar
        </Button>
      </div>

      {/* Tabla de mensajes */}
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
                    <p className="mb-1 small text-secondary">{msg.contenido}</p>
                    {msg.respuesta && (
                      <div className="bg-success-subtle border-start border-3 border-success rounded px-2 py-1 mt-1 small">
                        <strong className="text-success d-block">
                          ↪ {msg.asuntoRespuesta || 'Respuesta enviada'}:
                        </strong>
                        <span className="text-dark">{msg.respuesta}</span>
                      </div>
                    )}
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
                          onClick={() => abrirModalRespuesta(msg)}
                        >
                          ✅ Atender
                        </Button>
                      )}
                      {msg.id && (
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => setIdAEliminar(msg.id!)}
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

      {/* Modal de Respuesta al Cliente */}
      {mensajeAResponder && (
        <div
          className="modal show d-block"
          style={{ backgroundColor: 'rgba(0,0,0,0.55)', zIndex: 1055 }}
          tabIndex={-1}
          onClick={cerrarModalRespuesta}
        >
          <div
            className="modal-dialog modal-lg modal-dialog-centered"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-content border-0 shadow-lg rounded-3 overflow-hidden">
              <div className="modal-header bg-info text-dark">
                <div>
                  <h5 className="modal-title fw-bold mb-0">
                    ✉️ Responder Consulta #{mensajeAResponder.id}
                  </h5>
                  <small className="text-dark opacity-75">
                    Para: {mensajeAResponder.nombreRemitente} ({mensajeAResponder.emailRemitente})
                  </small>
                </div>
                <button
                  type="button"
                  className="btn-close"
                  onClick={cerrarModalRespuesta}
                  aria-label="Cerrar"
                />
              </div>

              <form onSubmit={handleEnviarRespuesta}>
                <div className="modal-body p-4">
                  <div className="bg-light border rounded-3 p-3 mb-4">
                    <span className="text-muted small d-block mb-1">
                      Consulta original del cliente:
                    </span>
                    <div className="fw-bold text-dark">{mensajeAResponder.asunto}</div>
                    <p className="mb-0 small text-secondary mt-1">
                      {mensajeAResponder.contenido}
                    </p>
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-bold">Asunto de la Respuesta *</label>
                    <input
                      type="text"
                      className="form-control"
                      value={asuntoRespuesta}
                      onChange={(e) => setAsuntoRespuesta(e.target.value)}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-bold">Mensaje de Respuesta *</label>
                    <textarea
                      className="form-control"
                      rows={5}
                      placeholder="Escribe la respuesta oficial para el cliente..."
                      value={textoRespuesta}
                      onChange={(e) => setTextoRespuesta(e.target.value)}
                      required
                    />
                    <div className="form-text">
                      Al enviar, se notificará al correo <strong>{mensajeAResponder.emailRemitente}</strong> y quedará visible en el perfil del usuario.
                    </div>
                  </div>
                </div>

                <div className="modal-footer bg-light d-flex justify-content-between">
                  <a
                    href={`mailto:${mensajeAResponder.emailRemitente}?subject=${encodeURIComponent(
                      asuntoRespuesta
                    )}&body=${encodeURIComponent(textoRespuesta)}`}
                    className="btn btn-outline-secondary btn-sm"
                  >
                    📤 Abrir también en app de correo
                  </a>

                  <div className="d-flex gap-2">
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={cerrarModalRespuesta}
                    >
                      Cancelar
                    </Button>
                    <Button
                      type="submit"
                      variant="success"
                      disabled={enviandoRespuesta}
                    >
                      {enviandoRespuesta ? 'Enviando...' : '📩 Enviar Respuesta y Atender'}
                    </Button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Validación / Notificación en TypeScript */}
      {notificacion && (
        <div
          className="modal show d-block"
          style={{ backgroundColor: 'rgba(0,0,0,0.55)', zIndex: 1060 }}
          tabIndex={-1}
          onClick={() => setNotificacion(null)}
        >
          <div
            className="modal-dialog modal-dialog-centered"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-content border-0 shadow-lg rounded-3 overflow-hidden">
              <div
                className={`modal-header text-white ${
                  notificacion.tipo === 'success'
                    ? 'bg-success'
                    : notificacion.tipo === 'warning'
                    ? 'bg-warning text-dark'
                    : 'bg-danger'
                }`}
              >
                <h5 className="modal-title fw-bold mb-0">
                  {notificacion.tipo === 'success' && '✅ '}
                  {notificacion.tipo === 'warning' && '⚠️ '}
                  {notificacion.tipo === 'danger' && '❌ '}
                  {notificacion.titulo}
                </h5>
                <button
                  type="button"
                  className={`btn-close ${notificacion.tipo !== 'warning' ? 'btn-close-white' : ''}`}
                  onClick={() => setNotificacion(null)}
                  aria-label="Cerrar"
                />
              </div>
              <div className="modal-body p-4">
                <p className="mb-0 fs-6 text-dark">{notificacion.mensaje}</p>
              </div>
              <div className="modal-footer bg-light">
                <Button
                  variant={notificacion.tipo === 'danger' ? 'danger' : 'primary'}
                  onClick={() => setNotificacion(null)}
                >
                  Aceptar
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Confirmación de Eliminación en TypeScript */}
      {idAEliminar !== null && (
        <div
          className="modal show d-block"
          style={{ backgroundColor: 'rgba(0,0,0,0.55)', zIndex: 1060 }}
          tabIndex={-1}
          onClick={() => setIdAEliminar(null)}
        >
          <div
            className="modal-dialog modal-dialog-centered"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-content border-0 shadow-lg rounded-3 overflow-hidden">
              <div className="modal-header bg-danger text-white">
                <h5 className="modal-title fw-bold mb-0">🗑️ Confirmar Eliminación</h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setIdAEliminar(null)}
                  aria-label="Cerrar"
                />
              </div>
              <div className="modal-body p-4">
                <p className="mb-0">
                  ¿Estás seguro de que deseas eliminar la consulta <strong>#{idAEliminar}</strong>? Esta acción no se puede deshacer.
                </p>
              </div>
              <div className="modal-footer bg-light">
                <Button variant="secondary" onClick={() => setIdAEliminar(null)}>
                  Cancelar
                </Button>
                <Button variant="danger" onClick={confirmarEliminacion}>
                  Sí, Eliminar
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};