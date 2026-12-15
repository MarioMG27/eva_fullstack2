import React, { useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import type { CartItem } from '../../types';
import { authService } from '../../services/authService';
import { ordenService } from '../../services/ordenService';
import { Button } from '../atoms/Button';

interface PagoLocationState {
  cart: CartItem[];
  total: number;
  metodoPago: string;
  direccionEnvio: string;
}

interface PagoFieldErrors {
  titular?: string;
  numeroTarjeta?: string;
  vencimiento?: string;
  cvv?: string;
  comprobante?: string;
}

export const PagoPage: React.FC<{ onClearCart: () => void }> = ({ onClearCart }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const user = authService.getCurrentUser();

  const state = location.state as PagoLocationState | null;

  // Datos simulados de pago
  const [titular, setTitular] = useState(user?.nombre || '');
  const [numeroTarjeta, setNumeroTarjeta] = useState('');
  const [vencimiento, setVencimiento] = useState('');
  const [cvv, setCvv] = useState('');
  const [rutTransferencia, setRutTransferencia] = useState('');

  // Estados de control y validación TypeScript
  const [errores, setErrores] = useState<PagoFieldErrors>({});
  const [errorServidor, setErrorServidor] = useState('');
  const [procesando, setProcesando] = useState(false);
  const [estadoResultado, setEstadoResultado] = useState<'formulario' | 'exito' | 'cancelado'>('formulario');
  const [ordenCreadaId, setOrdenCreadaId] = useState<number | undefined>();

  // Si alguien entra directo a /pago sin pasar por el carrito
  if (!state || !state.cart || state.cart.length === 0) {
    return (
      <div className="text-center py-5 my-4">
        <div className="display-3 text-muted mb-3">💳</div>
        <h3 className="fw-bold text-secondary mb-2">No hay un pedido pendiente de pago</h3>
        <p className="text-muted mb-4">
          Agrega productos desde la tienda y presiona "Finalizar Compra" en tu carrito.
        </p>
        <Link to="/tienda" className="btn btn-primary">
          Ir a la Tienda
        </Link>
      </div>
    );
  }

  const { cart, total, metodoPago, direccionEnvio } = state;
  const esTarjeta = metodoPago === 'Tarjeta de Débito / Crédito';
  const esTransferencia = metodoPago === 'Transferencia Bancaria';

  const validarDatosPago = (): boolean => {
    const nuevosErrores: PagoFieldErrors = {};

    if (!titular.trim()) {
      nuevosErrores.titular = 'El nombre del titular es obligatorio.';
    }

    if (esTarjeta) {
      const soloDigitos = numeroTarjeta.replace(/\s+/g, '');
      if (!soloDigitos) {
        nuevosErrores.numeroTarjeta = 'Ingresa el número de tarjeta.';
      } else if (!/^\d{13,19}$/.test(soloDigitos)) {
        nuevosErrores.numeroTarjeta = 'El número de tarjeta debe tener entre 13 y 19 dígitos.';
      }

      if (!vencimiento.trim()) {
        nuevosErrores.vencimiento = 'Ingresa fecha (MM/AA).';
      } else if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(vencimiento.trim())) {
        nuevosErrores.vencimiento = 'Formato inválido (usa MM/AA).';
      }

      if (!cvv.trim()) {
        nuevosErrores.cvv = 'Ingresa el CVV.';
      } else if (!/^\d{3,4}$/.test(cvv.trim())) {
        nuevosErrores.cvv = 'CVV de 3 o 4 dígitos.';
      }
    }

    if (esTransferencia && !rutTransferencia.trim()) {
      nuevosErrores.comprobante = 'Ingresa el RUT o número de operación de transferencia.';
    }

    setErrores(nuevosErrores);
    return Object.keys(nuevosErrores).length === 0;
  };

  const handleConfirmarPago = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorServidor('');

    if (!user?.id) {
      navigate('/login');
      return;
    }

    if (!validarDatosPago()) {
      return;
    }

    setProcesando(true);
    try {
      // Recién aquí se registra la orden en MySQL (8086)
      const ordenCreada = await ordenService.crearOrden({
        usuarioId: user.id,
        total,
        metodoPago,
        direccionEnvio,
        items: cart,
      });

      setOrdenCreadaId(ordenCreada.id);
      onClearCart();
      setEstadoResultado('exito');
    } catch (error) {
      console.error('Error al confirmar el pago:', error);
      setErrorServidor(
        'No se pudo conectar con el servicio de órdenes (8086). Verifica que esté activo e inténtalo nuevamente.'
      );
    } finally {
      setProcesando(false);
    }
  };

  const handleCancelarPago = () => {
    // NO se llama a ordenService ni se vacía el carrito
    setEstadoResultado('cancelado');
  };

  // 1. Pantalla de Compra Exitosa
  if (estadoResultado === 'exito') {
    return (
      <div className="text-center py-5 my-4">
        <div className="display-1 text-success mb-3">🎉</div>
        <h2 className="fw-bold text-success mb-2">
          ¡Compra Realizada con Éxito! {ordenCreadaId ? `(Orden #${ordenCreadaId})` : ''}
        </h2>
        <p className="text-muted mb-4">
          Gracias por tu pedido, <strong>{user?.nombre}</strong>. Hemos registrado tu compra en la base de datos ({user?.email}).
        </p>
        <div className="d-flex justify-content-center gap-3">
          <Button variant="primary" onClick={() => navigate('/tienda')}>
            Volver a la Tienda
          </Button>
          <Button variant="success" onClick={() => navigate('/perfil', { state: { tab: 'compras' } })}>
            Ver Mi Historial
          </Button>
        </div>
      </div>
    );
  }

  // 2. Pantalla de Compra Cancelada / Fallida
  if (estadoResultado === 'cancelado') {
    return (
      <div className="text-center py-5 my-4">
        <div className="display-1 text-danger mb-3">❌</div>
        <h2 className="fw-bold text-danger mb-2">
          Hubo un problema, no se pudo realizar la compra
        </h2>
        <p className="text-muted mb-4">
          El pago fue cancelado y no se ha realizado ningún cargo ni registro de orden. Tus productos siguen guardados en tu carrito.
        </p>
        <div className="d-flex justify-content-center gap-3">
          <Button variant="outline-secondary" onClick={() => navigate('/carrito')}>
            Volver al Carrito
          </Button>
          <Button variant="primary" onClick={() => setEstadoResultado('formulario')}>
            Reintentar Pago
          </Button>
        </div>
      </div>
    );
  }

  // 3. Formulario Simulado de Pasarela de Pago
  return (
    <div className="container py-4" style={{ maxWidth: '880px' }}>
      <div className="mb-4">
        <h2 className="fw-bold text-dark mb-1">💳 Pasarela de Pago Segura</h2>
        <p className="text-muted small mb-0">
          Completa los datos de tu medio de pago para confirmar tu pedido.
        </p>
      </div>

      {errorServidor && (
        <div className="alert alert-danger fw-semibold small" role="alert">
          ⚠️ {errorServidor}
        </div>
      )}

      <div className="row g-4">
        {/* Columna Izquierda: Formulario de Pago */}
        <div className="col-lg-7">
          <div className="card border-0 shadow-sm rounded-4 p-4">
            <div className="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
              <span className="fw-bold text-primary">Medio seleccionado:</span>
              <span className="badge bg-primary-subtle text-primary border border-primary-subtle px-3 py-2">
                {metodoPago}
              </span>
            </div>

            <form onSubmit={handleConfirmarPago} noValidate>
              {/* Titular */}
              <div className="mb-3">
                <label className="form-label fw-bold small">Nombre del Titular *</label>
                <input
                  type="text"
                  className={`form-control ${errores.titular ? 'is-invalid border-danger' : ''}`}
                  placeholder="Ej: María González"
                  value={titular}
                  onChange={(e) => {
                    setTitular(e.target.value);
                    if (errores.titular) setErrores((prev) => ({ ...prev, titular: undefined }));
                  }}
                />
                {errores.titular && (
                  <div className="text-danger small fw-semibold mt-1">⚠️ {errores.titular}</div>
                )}
              </div>

              {esTarjeta && (
                <>
                  {/* Número de Tarjeta */}
                  <div className="mb-3">
                    <label className="form-label fw-bold small">Número de Tarjeta *</label>
                    <input
                      type="text"
                      maxLength={19}
                      className={`form-control ${errores.numeroTarjeta ? 'is-invalid border-danger' : ''}`}
                      placeholder="4532 0151 1283 0366"
                      value={numeroTarjeta}
                      onChange={(e) => {
                        const limpio = e.target.value.replace(/[^\d\s]/g, '');
                        setNumeroTarjeta(limpio);
                        if (errores.numeroTarjeta) {
                          setErrores((prev) => ({ ...prev, numeroTarjeta: undefined }));
                        }
                      }}
                    />
                    {errores.numeroTarjeta && (
                      <div className="text-danger small fw-semibold mt-1">
                        ⚠️ {errores.numeroTarjeta}
                      </div>
                    )}
                  </div>

                  {/* Vencimiento y CVV */}
                  <div className="row g-3 mb-4">
                    <div className="col-6">
                      <label className="form-label fw-bold small">Vencimiento (MM/AA) *</label>
                      <input
                        type="text"
                        maxLength={5}
                        className={`form-control ${errores.vencimiento ? 'is-invalid border-danger' : ''}`}
                        placeholder="12/28"
                        value={vencimiento}
                        onChange={(e) => {
                          setVencimiento(e.target.value);
                          if (errores.vencimiento) {
                            setErrores((prev) => ({ ...prev, vencimiento: undefined }));
                          }
                        }}
                      />
                      {errores.vencimiento && (
                        <div className="text-danger small fw-semibold mt-1">
                          ⚠️ {errores.vencimiento}
                        </div>
                      )}
                    </div>

                    <div className="col-6">
                      <label className="form-label fw-bold small">Código CVV *</label>
                      <input
                        type="password"
                        maxLength={4}
                        className={`form-control ${errores.cvv ? 'is-invalid border-danger' : ''}`}
                        placeholder="123"
                        value={cvv}
                        onChange={(e) => {
                          const soloNum = e.target.value.replace(/\D/g, '');
                          setCvv(soloNum);
                          if (errores.cvv) setErrores((prev) => ({ ...prev, cvv: undefined }));
                        }}
                      />
                      {errores.cvv && (
                        <div className="text-danger small fw-semibold mt-1">⚠️ {errores.cvv}</div>
                      )}
                    </div>
                  </div>
                </>
              )}

              {esTransferencia && (
                <div className="mb-4">
                  <div className="alert alert-info small py-2 mb-3">
                    <strong>Datos de Transferencia:</strong> Banco Estado • Cuenta Corriente N° 123456789 • RUT 76.543.210-K • pagos@veterinaria.cl
                  </div>
                  <label className="form-label fw-bold small">
                    RUT Titular o N° Comprobante de Transferencia *
                  </label>
                  <input
                    type="text"
                    className={`form-control ${errores.comprobante ? 'is-invalid border-danger' : ''}`}
                    placeholder="Ej: 18.456.789-0 / Op. 99812"
                    value={rutTransferencia}
                    onChange={(e) => {
                      setRutTransferencia(e.target.value);
                      if (errores.comprobante) {
                        setErrores((prev) => ({ ...prev, comprobante: undefined }));
                      }
                    }}
                  />
                  {errores.comprobante && (
                    <div className="text-danger small fw-semibold mt-1">
                      ⚠️ {errores.comprobante}
                    </div>
                  )}
                </div>
              )}

              {!esTarjeta && !esTransferencia && (
                <div className="alert alert-secondary small mb-4">
                  Confirmarás tu reserva de pedido para abonarlo presencialmente al momento del retiro en clínica.
                </div>
              )}

              <div className="d-flex flex-column flex-sm-row gap-2">
                <Button
                  type="submit"
                  variant="success"
                  className="w-100 py-2 fw-bold"
                  disabled={procesando}
                >
                  {procesando ? 'Procesando Pago...' : `✅ Aceptar y Pagar $${total.toLocaleString('es-CL')}`}
                </Button>
                <Button
                  type="button"
                  variant="outline-danger"
                  className="w-100 py-2 fw-bold"
                  onClick={handleCancelarPago}
                  disabled={procesando}
                >
                  ❌ Cancelar Pago
                </Button>
              </div>
            </form>
          </div>
        </div>

        {/* Columna Derecha: Resumen de Orden */}
        <div className="col-lg-5">
          <div className="card border-0 shadow-sm bg-light rounded-4 p-4">
            <h5 className="fw-bold mb-3">Resumen a Pagar</h5>
            <div className="small text-muted mb-3">
              <strong>Entrega:</strong> {direccionEnvio}
            </div>

            <ul className="list-group list-group-flush mb-3 rounded-3 overflow-hidden">
              {cart.map((item) => (
                <li
                  key={item.product.id}
                  className="list-group-item d-flex justify-content-between align-items-center small"
                >
                  <span>
                    {item.product.nombre} <strong>x{item.cantidad}</strong>
                  </span>
                  <span className="fw-semibold">
                    ${(item.product.precio * item.cantidad).toLocaleString('es-CL')}
                  </span>
                </li>
              ))}
            </ul>

            <div className="d-flex justify-content-between align-items-center pt-2 border-top">
              <span className="fw-bold fs-5">Total a Pagar</span>
              <span className="fw-bold fs-4 text-primary">${total.toLocaleString('es-CL')}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};