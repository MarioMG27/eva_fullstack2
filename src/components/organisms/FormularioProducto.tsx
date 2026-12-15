import React, { useState, useEffect } from 'react';
import type { Product } from '../../types';
import { Button } from '../atoms/Button';

interface FormularioProductoProps {
  productoAEditar: Product | null;
  onGuardar: (producto: Product) => void;
  onCerrar: () => void;
}

export const FormularioProducto: React.FC<FormularioProductoProps> = ({
  productoAEditar,
  onGuardar,
  onCerrar,
}) => {
  const [nombre, setNombre] = useState('');
  const [precio, setPrecio] = useState<number>(0);
  const [categoria, setCategoria] = useState('Alimentos');
  const [imagen, setImagen] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [oferta, setOferta] = useState(false);
  const [subiendoImagen, setSubiendoImagen] = useState(false);

  useEffect(() => {
    if (productoAEditar) {
      setNombre(productoAEditar.nombre);
      setPrecio(productoAEditar.precio);
      setCategoria(productoAEditar.categoria);
      setImagen(productoAEditar.imagen);
      setDescripcion(productoAEditar.descripcion || '');
      setOferta(Boolean(productoAEditar.oferta));
    } else {
      setNombre('');
      setPrecio(0);
      setCategoria('Alimentos');
      setImagen('');
      setDescripcion('');
      setOferta(false);
    }
  }, [productoAEditar]);

  const handleSeleccionarImagen = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSubiendoImagen(true);
    const reader = new FileReader();

    reader.onload = async () => {
      try {
        const base64Data = reader.result as string;
        const respuesta = await fetch('/api/upload-producto', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fileName: file.name,
            base64Data,
          }),
        });

        if (respuesta.ok) {
          const { ruta } = await respuesta.json();
          setImagen(ruta);
        } else {
          alert('No se pudo guardar la imagen en public/img/productos/.');
        }
      } catch (error) {
        console.error('Error al subir imagen:', error);
        alert('Ocurrió un error al cargar la imagen.');
      } finally {
        setSubiendoImagen(false);
      }
    };

    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim() || precio <= 0) return;

    const productoFinal: Product = {
      id: productoAEditar ? productoAEditar.id : Date.now(),
      nombre: nombre.trim(),
      precio: Number(precio),
      categoria,
      imagen: imagen || '/img/logo.jpg',
      descripcion: descripcion.trim(),
      oferta,
    };

    onGuardar(productoFinal);
    onCerrar();
  };

  return (
    <div
      className="modal show d-block"
      style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
      tabIndex={-1}
    >
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content border-0 shadow-lg rounded-3 overflow-hidden">
          <div className="modal-header bg-primary text-white">
            <h5 className="modal-title fw-bold">
              {productoAEditar ? '✏️ Editar Producto' : '🛍️ Agregar Nuevo Producto'}
            </h5>
            <button
              type="button"
              className="btn-close btn-close-white"
              onClick={onCerrar}
              aria-label="Cerrar"
            />
          </div>

          <form onSubmit={handleSubmit}>
            <div className="modal-body p-4">
              <div className="mb-3">
                <label className="form-label fw-bold">Nombre del Producto</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Ej: Alimento Premium Perro 15kg"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label fw-bold">Precio ($)</label>
                <input
                  type="number"
                  className="form-control"
                  placeholder="25000"
                  min={1}
                  value={precio || ''}
                  onChange={(e) => setPrecio(Number(e.target.value))}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label fw-bold">Categoría</label>
                <select
                  className="form-select"
                  value={categoria}
                  onChange={(e) => setCategoria(e.target.value)}
                >
                  <option value="Alimentos">Alimentos</option>
                  <option value="Fármacos">Fármacos</option>
                  <option value="Antiparasitarios">Antiparasitarios</option>
                  <option value="Suplementos">Suplementos</option>
                  <option value="Accesorios">Accesorios</option>
                </select>
              </div>

              <div className="mb-3">
                <label className="form-label fw-bold">Cargar Imagen</label>
                <input
                  type="file"
                  className="form-control"
                  accept="image/png, image/jpeg, image/webp, image/jpg"
                  onChange={handleSeleccionarImagen}
                  disabled={subiendoImagen}
                />

                {subiendoImagen && (
                  <div className="form-text text-primary fw-semibold mt-1">
                    Guardando imagen en public/img/productos/...
                  </div>
                )}

                {imagen && !subiendoImagen && (
                  <div className="d-flex align-items-center gap-3 mt-2 p-2 border rounded bg-light">
                    <img
                      src={imagen.startsWith('/') ? imagen : `/img/${imagen}`}
                      alt="Vista previa"
                      style={{ width: '54px', height: '54px', objectFit: 'contain' }}
                      className="bg-white rounded border p-1"
                    />
                    <div className="small text-truncate">
                      <span className="text-success fw-bold d-block">✓ Imagen guardada</span>
                      <span className="text-muted">{imagen}</span>
                    </div>
                  </div>
                )}
              </div>

              <div className="mb-3">
                <label className="form-label fw-bold">Descripción</label>
                <textarea
                  className="form-control"
                  rows={3}
                  placeholder="Describe las características del producto..."
                  value={descripcion}
                  onChange={(e) => setDescripcion(e.target.value)}
                />
              </div>

              <div className="form-check">
                <input
                  className="form-check-input"
                  type="checkbox"
                  id="checkOferta"
                  checked={oferta}
                  onChange={(e) => setOferta(e.target.checked)}
                />
                <label className="form-check-label fw-semibold" htmlFor="checkOferta">
                  Marcar producto en oferta
                </label>
              </div>
            </div>

            <div className="modal-footer bg-light">
              <Button type="button" variant="secondary" onClick={onCerrar}>
                Cancelar
              </Button>
              <Button type="submit" variant="success" disabled={subiendoImagen}>
                {productoAEditar ? 'Guardar Cambios' : 'Guardar Producto'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};