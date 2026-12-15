import React, { useState } from 'react';
import type { User } from '../../types';

export interface DetalleItemCompra {
  nombreProducto: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

export interface CompraHistorial {
  id: string;
  fecha: string;
  total: number;
  items: string[];
  estado: 'Procesado' | 'Entregado';
  detalles?: DetalleItemCompra[];
  direccionEntrega?: string;
  telefonoContacto?: string;
}

interface HistorialComprasTablaProps {
  compras: CompraHistorial[];
  usuario?: User | null;
}

export const HistorialComprasTabla: React.FC<HistorialComprasTablaProps> = ({
  compras,
  usuario,
}) => {
  const [compraSeleccionada, setCompraSeleccionada] = useState<CompraHistorial | null>(null);

  if (compras.length === 0) {
    return (
      <div className="alert alert-info text-center py-4 mb-0">
        Aún no registras compras en nuestra tienda online.
      </div>
    );
  }

  return (
    <>
      <div className="d-flex flex-column gap-3">
        {compras.map((compra) => (
          <div
            key={compra.id}
            role="button"
            tabIndex={0}
            onClick={() => setCompraSeleccionada(compra)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') setCompraSeleccionada(compra);
            }}
            className="border rounded-3 p-3 bg-white shadow-sm d-flex flex-wrap justify-content-between align-items-center gap-3"
            style={{ cursor: 'pointer', transition: 'transform 0.15s ease, box-shadow 0.15s ease' }}
            onMouseEnter={(e) => {
              e.currentTarget.style.boxShadow = '0 0.35rem 0.9rem rgba(0,0,0,0.12)';
              e.currentTarget.style.borderColor = '#0d6efd';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow = '';
              e.currentTarget.style.borderColor = '';
            }}
          >
            <div>
              <div className="d-flex align-items-center gap-2 mb-1">
                <span className="fw-bold text-primary">{compra.id}</span>
                <span className="text-muted small">• {compra.fecha}</span>
                <span
                  className={`badge ${
                    compra.estado === 'Entregado' ? 'bg-primary' : 'bg-success'
                  }`}
                >
                  {compra.estado}
                </span>
              </div>
              <div className="text-secondary small">
                {compra.items.join(', ')}
              </div>
            </div>

            <div className="text-end">
              <div className="fw-bold fs-5 text-dark">
                ${compra.total.toLocaleString('es-CL')}
              </div>
              <span className="text-primary small fw-semibold">
                Ver detalle de compra →
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Modal con el Detalle Completo de la Compra */}
      {compraSeleccionada && (
        <div
          className="modal show d-block"
          style={{ backgroundColor: 'rgba(0,0,0,0.55)', zIndex: 1055 }}
          tabIndex={-1}
          onClick={() => setCompraSeleccionada(null)}
        >
          <div
            className="modal-dialog modal-lg modal-dialog-centered"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-content border-0 shadow-lg rounded-3 overflow-hidden">
              <div className="modal-header bg-dark text-white">
                <div>
                  <h5 className="modal-title fw-bold mb-0">
                    🧾 Comprobante de Orden {compraSeleccionada.id}
                  </h5>
                  <small className="text-light opacity-75">
                    Fecha de emisión: {compraSeleccionada.fecha}
                  </small>
                </div>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setCompraSeleccionada(null)}
                  aria-label="Cerrar"
                />
              </div>

              <div className="modal-body p-4">
                {/* Datos del Cliente y Despacho */}
                <div className="row g-3 bg-light border rounded-3 p-3 mb-4">
                  <div className="col-md-6">
                    <span className="text-muted small d-block">Cliente / Tutor</span>
                    <strong>{usuario?.nombre || 'Cliente Registrado'}</strong>
                    {usuario?.email && (
                      <div className="small text-muted">{usuario.email}</div>
                    )}
                  </div>

                  <div className="col-md-6">
                    <span className="text-muted small d-block">Estado del Pedido</span>
                    <span
                      className={`badge fs-6 mt-1 ${
                        compraSeleccionada.estado === 'Entregado' ? 'bg-primary' : 'bg-success'
                      }`}
                    >
                      {compraSeleccionada.estado}
                    </span>
                  </div>

                  <div className="col-md-6">
                    <span className="text-muted small d-block">Teléfono de Contacto</span>
                    <span className="fw-semibold">
                      {compraSeleccionada.telefonoContacto || usuario?.telefono || 'No registrado'}
                    </span>
                  </div>

                  <div className="col-md-6">
                    <span className="text-muted small d-block">Dirección de Despacho</span>
                    <span className="fw-semibold">
                      {compraSeleccionada.direccionEntrega || usuario?.direccion || 'Retiro en clínica'}
                    </span>
                  </div>
                </div>

                {/* Tabla Desglosada de Productos */}
                <h6 className="fw-bold mb-3">🛍️ Detalle de Productos Comprados</h6>
                <div className="table-responsive">
                  <table className="table table-bordered align-middle mb-0">
                    <thead className="table-light">
                      <tr>
                        <th>Producto</th>
                        <th className="text-center">Cantidad</th>
                        <th className="text-end">Precio Unitario</th>
                        <th className="text-end">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {compraSeleccionada.detalles && compraSeleccionada.detalles.length > 0 ? (
                        compraSeleccionada.detalles.map((det, idx) => (
                          <tr key={idx}>
                            <td className="fw-semibold">{det.nombreProducto}</td>
                            <td className="text-center fw-bold">{det.cantidad}</td>
                            <td className="text-end">
                              ${Number(det.precioUnitario).toLocaleString('es-CL')}
                            </td>
                            <td className="text-end fw-bold">
                              ${Number(det.subtotal).toLocaleString('es-CL')}
                            </td>
                          </tr>
                        ))
                      ) : (
                        compraSeleccionada.items.map((textoItem, idx) => (
                          <tr key={idx}>
                            <td colSpan={3} className="fw-semibold">
                              {textoItem}
                            </td>
                            <td className="text-end text-muted">—</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                    <tfoot className="table-light">
                      <tr>
                        <td colSpan={3} className="text-end fw-bold fs-6">
                          Total Pagado:
                        </td>
                        <td className="text-end fw-bold fs-5 text-primary">
                          ${compraSeleccionada.total.toLocaleString('es-CL')}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>

              <div className="modal-footer bg-light">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => window.print()}
                >
                  🖨️ Imprimir Comprobante
                </button>
                <button
                  type="button"
                  className="btn btn-primary fw-semibold"
                  onClick={() => setCompraSeleccionada(null)}
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};