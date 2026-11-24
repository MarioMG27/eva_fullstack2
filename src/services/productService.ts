import type { Product } from '../types';

const API_PRODUCTOS_URL = 'http://localhost:8085/api/productos';

// Mapea la entidad Producto de Java (imagenUrl) a la interfaz Product de React (imagen)
const mapProductFromApi = (apiProd: any): Product => ({
  id: apiProd.id,
  nombre: apiProd.nombre,
  precio: apiProd.precio,
  imagen: apiProd.imagenUrl || 'https://via.placeholder.com/300',
  categoria: apiProd.categoria,
  descripcion: apiProd.descripcion || '',
  oferta: false,
});

export const productService = {
  // GET: Obtener todos los productos desde MySQL
  getProducts: async (): Promise<Product[]> => {
    const respuesta = await fetch(API_PRODUCTOS_URL);
    if (!respuesta.ok) {
      throw new Error(`Error al obtener productos: ${respuesta.status}`);
    }
    const data = await respuesta.json();
    return data.map(mapProductFromApi);
  },

  // GET /{id}: Obtener un producto por ID
  getProductById: async (id: number): Promise<Product | undefined> => {
    const respuesta = await fetch(`${API_PRODUCTOS_URL}/${id}`);
    if (respuesta.status === 404) return undefined;
    if (!respuesta.ok) {
      throw new Error(`Error al obtener producto ${id}: ${respuesta.status}`);
    }
    const data = await respuesta.json();
    return mapProductFromApi(data);
  },

  // POST: Crear un nuevo producto (Panel Admin)
  saveProduct: async (product: Omit<Product, 'id'>): Promise<Product> => {
    const respuesta = await fetch(API_PRODUCTOS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nombre: product.nombre.trim(),
        descripcion: product.descripcion || '',
        categoria: product.categoria.trim(),
        precio: Number(product.precio),
        stock: 20,
        imagenUrl: product.imagen.trim(),
        activo: true,
      }),
    });

    if (!respuesta.ok) {
      throw new Error(`Error al guardar producto: ${respuesta.status}`);
    }
    const creado = await respuesta.json();
    return mapProductFromApi(creado);
  },

  // PUT /{id}: Actualizar un producto existente
  updateProduct: async (id: number, updatedData: Partial<Product>): Promise<Product> => {
    const respuesta = await fetch(`${API_PRODUCTOS_URL}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nombre: updatedData.nombre,
        descripcion: updatedData.descripcion || '',
        categoria: updatedData.categoria,
        precio: Number(updatedData.precio),
        stock: 20,
        imagenUrl: updatedData.imagen,
        activo: true,
      }),
    });

    if (!respuesta.ok) {
      throw new Error(`Error al actualizar producto: ${respuesta.status}`);
    }
    const actualizado = await respuesta.json();
    return mapProductFromApi(actualizado);
  },

  // DELETE /{id}: Eliminar un producto
  deleteProduct: async (id: number): Promise<void> => {
    const respuesta = await fetch(`${API_PRODUCTOS_URL}/${id}`, {
      method: 'DELETE',
    });

    if (!respuesta.ok) {
      throw new Error(`Error al eliminar producto: ${respuesta.status}`);
    }
  },
};