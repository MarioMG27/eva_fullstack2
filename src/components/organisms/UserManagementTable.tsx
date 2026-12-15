import React, { useState, useEffect } from 'react';
import type { User } from '../../types';
import { authService } from '../../services/authService';
import { Button } from '../atoms/Button';

export const UserManagementTable: React.FC = () => {
  const [usuarios, setUsuarios] = useState<User[]>([]);
  const [cargando, setCargando] = useState(true);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [editandoId, setEditandoId] = useState<number | null>(null);

  // Campos del formulario (incluye telefono y direccion)
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rol, setRol] = useState<User['rol']>('cliente');
  const [telefono, setTelefono] = useState('');
  const [direccion, setDireccion] = useState('');

  const cargarUsuarios = async () => {
    setCargando(true);
    try {
      const lista = await authService.getAllUsers();
      setUsuarios(lista);
    } catch (error) {
      console.error('Error al cargar usuarios:', error);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarUsuarios();
  }, []);

  const limpiarFormulario = () => {
    setNombre('');
    setEmail('');
    setPassword('');
    setRol('cliente');
    setTelefono('');
    setDireccion('');
    setEditandoId(null);
    setMostrarFormulario(false);
  };

  const abrirNuevo = () => {
    limpiarFormulario();
    setMostrarFormulario(true);
  };

  const abrirEdicion = (u: User) => {
    setEditandoId(u.id);
    setNombre(u.nombre);
    setEmail(u.email);
    setPassword('');
    setRol(u.rol);
    setTelefono(u.telefono || '');
    setDireccion(u.direccion || '');
    setMostrarFormulario(true);
  };

  const handleGuardar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim() || !email.trim()) return;

    try {
      if (editandoId !== null) {
        const actualizado = await authService.updateUser(editandoId, {
          nombre: nombre.trim(),
          email: email.trim().toLowerCase(),
          ...(password.trim() ? { password: password.trim() } : {}),
          rol,
          telefono: telefono.trim(),
          direccion: direccion.trim(),
        });
        setUsuarios((prev) =>
          prev.map((u) => (u.id === editandoId ? actualizado : u))
        );
      } else {
        const creado = await authService.createUser({
          nombre: nombre.trim(),
          email: email.trim().toLowerCase(),
          password: password.trim() || '123456',
          rol,
          telefono: telefono.trim(),
          direccion: direccion.trim(),
        });
        setUsuarios((prev) => [...prev, creado]);
      }
      limpiarFormulario();
    } catch (error) {
      console.error('Error al guardar usuario:', error);
    }
  };

  const handleEliminar = async (id: number, nombreUsuario: string) => {
    if (!window.confirm(`¿Eliminar al usuario "${nombreUsuario}"?`)) return;
    try {
      await authService.deleteUser(id);
      setUsuarios((prev) => prev.filter((u) => u.id !== id));
    } catch (error) {
      console.error('Error al eliminar usuario:', error);
    }
  };

  const badgeRol = (r: string) => {
    switch (r?.toLowerCase()) {
      case 'admin':
        return 'bg-warning text-dark';
      case 'recepcionista':
        return 'bg-info text-dark';
      case 'veterinario':
        return 'bg-primary text-white';
      default:
        return 'bg-secondary text-white';
    }
  };

  return (
    <div className="card border-0 shadow-sm rounded-3 p-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <h4 className="fw-bold mb-0">👥 Gestión Global de Usuarios y Cuentas</h4>
        <Button variant="success" onClick={abrirNuevo}>
          + Registrar Nuevo Usuario
        </Button>
      </div>

      {/* Formulario Crear / Editar Usuario */}
      {mostrarFormulario && (
        <form onSubmit={handleGuardar} className="bg-light border rounded-3 p-3 mb-4">
          <h6 className="fw-bold mb-3">
            {editandoId !== null ? 'Editar Usuario' : 'Registrar Nuevo Usuario'}
          </h6>
          <div className="row g-3">
            <div className="col-12 col-md-4">
              <label className="form-label small fw-bold">Nombre Completo *</label>
              <input
                type="text"
                className="form-control form-control-sm"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                required
              />
            </div>

            <div className="col-12 col-md-4">
              <label className="form-label small fw-bold">Correo Electrónico *</label>
              <input
                type="email"
                className="form-control form-control-sm"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="col-12 col-md-4">
              <label className="form-label small fw-bold">
                Contraseña {editandoId !== null ? '(opcional)' : '*'}
              </label>
              <input
                type="password"
                className="form-control form-control-sm"
                placeholder={editandoId !== null ? 'Dejar vacío para mantener' : 'Mínimo 4 caracteres'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required={editandoId === null}
              />
            </div>

            <div className="col-12 col-md-3">
              <label className="form-label small fw-bold">Rol de Acceso *</label>
              <select
                className="form-select form-select-sm"
                value={rol}
                onChange={(e) => setRol(e.target.value as User['rol'])}
              >
                <option value="cliente">Cliente</option>
                <option value="veterinario">Veterinario</option>
                <option value="recepcionista">Recepcionista</option>
                <option value="admin">Administrador</option>
              </select>
            </div>

            <div className="col-12 col-md-4">
              <label className="form-label small fw-bold">Teléfono</label>
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="+56 9 1234 5678"
                value={telefono}
                onChange={(e) => setTelefono(e.target.value)}
              />
            </div>

            <div className="col-12 col-md-5">
              <label className="form-label small fw-bold">Dirección</label>
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Ej: Av. Principal #1234, Santiago"
                value={direccion}
                onChange={(e) => setDireccion(e.target.value)}
              />
            </div>
          </div>

          <div className="d-flex justify-content-end gap-2 mt-3">
            <Button type="button" variant="outline-secondary" size="sm" onClick={limpiarFormulario}>
              Cancelar
            </Button>
            <Button type="submit" variant="primary" size="sm">
              {editandoId !== null ? 'Guardar Cambios' : 'Crear Usuario'}
            </Button>
          </div>
        </form>
      )}

      {/* Tabla de Usuarios */}
      {cargando ? (
        <div className="text-center py-4 text-muted">Cargando usuarios...</div>
      ) : usuarios.length === 0 ? (
        <div className="text-center py-4 text-muted">No hay usuarios registrados.</div>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>ID</th>
                <th>Nombre</th>
                <th>Correo</th>
                <th>Rol</th>
                <th>Teléfono</th>
                <th>Dirección</th>
                <th className="text-end">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {usuarios.map((u) => (
                <tr key={u.id}>
                  <td className="text-muted small">#{u.id}</td>
                  <td className="fw-semibold">{u.nombre}</td>
                  <td>{u.email}</td>
                  <td>
                    <span className={`badge text-uppercase ${badgeRol(u.rol)}`}>
                      {u.rol}
                    </span>
                  </td>
                  <td className="small">{u.telefono || '—'}</td>
                  <td className="small">{u.direccion || '—'}</td>
                  <td className="text-end">
                    <div className="btn-group btn-group-sm">
                      <button
                        type="button"
                        className="btn btn-outline-primary"
                        onClick={() => abrirEdicion(u)}
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline-danger"
                        onClick={() => handleEliminar(u.id, u.nombre)}
                      >
                        Eliminar
                      </button>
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