import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import type { Product } from '../../types';
import { productService } from '../../services/productService';
import { Button } from '../atoms/Button';

interface ProductDetailPageProps {
  onAddToCart: (product: Product) => void;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({ onAddToCart }) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [product, setProduct] = useState<Product | null>(null);
  const [cargando, setCargando] = useState(true);
  const [cantidad, setCantidad] = useState(1);
  const [agregadoMensaje, setAgregadoMensaje] = useState(false);

  useEffect(() => {
    const cargarDetalle = async () => {
      if (!id) return;
      setCargando(true);
      try {
        const encontrado = await productService.getProductById(Number(id));
        setProduct(encontrado || null);
      } catch (error) {
        console.error('Error al obtener detalle del producto:', error);
        setProduct(null);
      } finally {
        setCargando(false);
      }
    };
    cargarDetalle();
  }, [id]);

  const resolverImagen = (src: string) => {
    if (!src) return '/img/logo.jpg';
    if (src.startsWith('http://') || src.startsWith('https://') || src.startsWith('/')) {
      return src;
    }
    return `/img/${src}`;
  };

  const handleAgregarCantidad = () => {
    if (!product) return;
    for (let i = 0; i < cantidad; i++) {
      onAddToCart(product);
    }
    setAgregadoMensaje(true);
    setTimeout(() => setAgregadoMensaje(false), 2500);
  };

  if (cargando) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary mb-2" role="status" />
        <p className="text-muted">Cargando información del producto...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="text-center py-5">
        <h3 className="fw-bold text-dark mb-2">Producto no encontrado</h3>
        <p className="text-muted mb-4">El artículo que buscas no existe o fue retirado del catálogo.</p>
        <Button variant="primary" onClick={() => navigate('/tienda')}>
          ← Volver al Catálogo
        </Button>
      </div>
    );
  }

  return (
    <div className="py-3 py-md-4">
      {/* Navegación superior (Breadcrumb + Botón Volver) */}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <nav aria-label="breadcrumb">
          <ol className="breadcrumb mb-0">
            <li className="breadcrumb-item">
              <Link to="/" className="text-decoration-none">Inicio</Link>
            </li>
            <li className="breadcrumb-item">
              <Link to="/tienda" className="text-decoration-none">Tienda</Link>
            </li>
            <li className="breadcrumb-item active" aria-current="page">
              {product.nombre}
            </li>
          </ol>
        </nav>

        <Button variant="outline-secondary" size="sm" onClick={() => navigate('/tienda')}>
          ← Volver a la Tienda
        </Button>
      </div>

      {/* Tarjeta Principal de Ficha Técnica */}
      <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
        <div className="row g-0">
          {/* Columna Izquierda: Imagen del Producto */}
          <div className="col-12 col-md-5 bg-white d-flex align-items-center justify-content-center p-4 p-lg-5 border-bottom border-md-bottom-0 border-md-end position-relative">
            {product.oferta && (
              <span className="badge bg-danger position-absolute top-0 start-0 m-3 px-3 py-2 fs-6 shadow-sm">
                ¡Producto en Oferta!
              </span>
            )}
            <img
              src={resolverImagen(product.imagen)}
              alt={product.nombre}
              className="img-fluid"
              style={{ maxHeight: '360px', objectFit: 'contain' }}
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = '/img/logo.jpg';
              }}
            />
          </div>

          {/* Columna Derecha: Especificaciones y Compra */}
          <div className="col-12 col-md-7 p-4 p-lg-5 d-flex flex-column justify-content-between">
            <div>
              <span className="badge bg-primary bg-opacity-10 text-primary text-uppercase fw-bold px-3 py-2 mb-3">
                {product.categoria}
              </span>

              <h1 className="fw-bold text-dark h2 mb-3">{product.nombre}</h1>

              <div className="fs-2 fw-bold text-primary mb-4">
                ${product.precio.toLocaleString('es-CL')}
                <span className="fs-6 text-muted fw-normal ms-2">IVA incluido</span>
              </div>

              <h6 className="fw-bold text-uppercase text-secondary small mb-2">
                Descripción del Producto
              </h6>
              <p className="text-dark fs-6 lh-base mb-4">
                {product.descripcion ||
                  'Producto veterinario certificado de alta calidad, formulado para apoyar la salud, nutrición y bienestar integral de tu mascota.'}
              </p>

              {/* Información de respaldo veterinario */}
              <div className="bg-light rounded-3 p-3 mb-4 border">
                <div className="row g-2 small text-secondary">
                  <div className="col-12 col-sm-6">✅ Producto original certificado</div>
                  <div className="col-12 col-sm-6">🏥 Respaldo clínico PetShop Veterinaria</div>
                  <div className="col-12 col-sm-6">🚚 Retiro en clínica o despacho</div>
                  <div className="col-12 col-sm-6">💳 Pago seguro en línea</div>
                </div>
              </div>
            </div>

            {/* Selector de Cantidad y Acciones */}
            <div className="pt-3 border-top">
              {agregadoMensaje && (
                <div className="alert alert-success py-2 px-3 mb-3 fw-semibold">
                  ✓ Se agregaron {cantidad} unidad(es) al carrito.
                </div>
              )}

              <div className="d-flex flex-wrap align-items-center gap-3">
                <div className="d-flex align-items-center border rounded-3 overflow-hidden">
                  <button
                    type="button"
                    className="btn btn-light px-3 fw-bold border-0"
                    onClick={() => setCantidad((prev) => Math.max(1, prev - 1))}
                    disabled={cantidad <= 1}
                  >
                    -
                  </button>
                  <span className="px-3 fw-bold">{cantidad}</span>
                  <button
                    type="button"
                    className="btn btn-light px-3 fw-bold border-0"
                    onClick={() => setCantidad((prev) => prev + 1)}
                  >
                    +
                  </button>
                </div>

                <Button
                  variant="success"
                  className="px-4 py-2 fw-bold flex-grow-1 flex-sm-grow-0"
                  onClick={handleAgregarCantidad}
                >
                  🛒 Agregar al Carrito (${(product.precio * cantidad).toLocaleString('es-CL')})
                </Button>

                <Button
                  variant="outline-primary"
                  className="px-4 py-2 fw-semibold"
                  onClick={() => navigate('/carrito')}
                >
                  Ir al Carrito
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};