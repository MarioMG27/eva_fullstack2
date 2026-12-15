import { describe, test, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ProductCard } from '../components/molecules/ProductCard';
import type { Product } from '../types';

const productoEjemplo: Product = {
  id: 1,
  nombre: 'Alimento Premium Perro Adulto 15kg',
  precio: 45990,
  categoria: 'Alimentos',
  imagen: '/img/productos/alimento.jpg',
  oferta: true,
  descripcion: 'Nutrición completa y balanceada.',
};

describe('Pruebas unitarias en <ProductCard />', () => {
  test('Debe mostrar el nombre del producto', () => {
    render(
      <MemoryRouter>
        <ProductCard product={productoEjemplo} onAddToCart={() => {}} />
      </MemoryRouter>
    );
    expect(screen.getByText(productoEjemplo.nombre)).toBeInTheDocument();
  });

  test('Debe mostrar la insignia de oferta cuando corresponde', () => {
    render(
      <MemoryRouter>
        <ProductCard product={productoEjemplo} onAddToCart={() => {}} />
      </MemoryRouter>
    );
    expect(screen.getByText(/oferta/i)).toBeInTheDocument();
  });

  test('Debe llamar a onAddToCart con el producto al hacer clic', () => {
    const handleAddToCart = vi.fn();
    render(
      <MemoryRouter>
        <ProductCard product={productoEjemplo} onAddToCart={handleAddToCart} />
      </MemoryRouter>
    );

    const botonAgregar = screen.getByRole('button', { name: /agregar/i });
    fireEvent.click(botonAgregar);

    expect(handleAddToCart).toHaveBeenCalledTimes(1);
    expect(handleAddToCart).toHaveBeenCalledWith(productoEjemplo);
  });
});