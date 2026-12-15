import React from 'react';
import { useNavigate } from 'react-router-dom';
import type { Product } from '../../types';
import { Button } from '../atoms/Button';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onAddToCart }) => {
  const navigate = useNavigate();
  const { id, nombre, precio, imagen, oferta, categoria, descripcion } = product;

  const resolverImagen = (src: string) => {
    if (!src) return '/img/logo.jpg';
    if (src.startsWith('http://') || src.startsWith('https://') || src.startsWith('/')) {
      return src;
    }
    return `/img/${src}`;
  };

  const abrirDetalle = () => {
    navigate(`/tienda/${id}`);
  };

  return (
    <div className="card h-100 shadow-sm border-0 rounded-3 overflow-hidden">
      {/* Imagen clicable hacia el detalle */}
      <div
        onClick={abrirDetalle}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && abrirDetalle()}
        className="position-relative text-center bg-white d-flex align-items-center justify-content-center p-2 border-bottom"
        style={{ height: '200px', cursor: 'pointer' }}
        title={`Ver detalle de ${nombre}`}
      >
        {oferta && (
          <span className="badge bg-danger position-absolute top-0 start-0 m-2 px-2 py-1 shadow-sm">
            ¡Oferta!
          </span>
        )}
        <img
          src={resolverImagen(imagen)}
          alt={nombre}
          className="w-100 h-100"
          style={{ objectFit: 'contain' }}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = '/img/logo.jpg';
          }}
        />
      </div>

      <div className="card-body d-flex flex-column p-3">
        <span className="text-primary small text-uppercase fw-bold mb-1">
          {categoria}
        </span>

        {/* Título clicable hacia el detalle */}
        <h5
          onClick={abrirDetalle}
          role="button"
          className="card-title fs-6 fw-bold text-dark mb-2"
          style={{ cursor: 'pointer' }}
          title={nombre}
        >
          {nombre}
        </h5>

        <p
          onClick={abrirDetalle}
          className="card-text text-muted small mb-3 flex-grow-1"
          style={{
            cursor: 'pointer',
            display: '-webkit-box',
            WebkitLineClamp: 3,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {descripcion || 'Producto veterinario certificado para el cuidado y bienestar de tu mascota.'}
        </p>

        <div className="mt-auto pt-2 border-top">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <p className="card-text fw-bold fs-5 text-dark mb-0">
              ${precio.toLocaleString('es-CL')}
            </p>
            <button
              type="button"
              onClick={abrirDetalle}
              className="btn btn-link btn-sm text-decoration-none p-0 fw-semibold"
            >
              Ver detalle →
            </button>
          </div>
          <Button
            variant="success"
            className="w-100 fw-semibold"
            onClick={() => onAddToCart(product)}
          >
            🛒 Agregar al Carrito
          </Button>
        </div>
      </div>
    </div>
  );
};