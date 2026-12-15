import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import type { User } from '../../types';

interface NavbarProps {
  user: User | null;
  cartCount: number;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ user, cartCount, onLogout }) => {
  const navigate = useNavigate();

  // Determina la ruta y etiqueta del botón según el rol del usuario
  const obtenerConfigPanel = (rol?: string) => {
    switch (rol?.toLowerCase()) {
      case 'admin':
        return { ruta: '/admin', texto: '🔑 Panel Admin', clase: 'btn-warning text-dark' };
      case 'recepcionista':
        return { ruta: '/recepcionista', texto: '📋 Panel Recepción', clase: 'btn-info text-dark' };
      case 'veterinario':
        return { ruta: '/veterinario', texto: '🩺 Panel Veterinario', clase: 'btn-primary' };
      case 'cliente':
      default:
        return { ruta: '/perfil', texto: '👤 Mi Perfil', clase: 'btn-outline-info' };
    }
  };

  const panel = obtenerConfigPanel(user?.rol);

  const handleSalir = () => {
    onLogout();
    navigate('/login');
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark shadow-sm sticky-top py-2">
      <div className="container-fluid px-3 px-lg-5">
        <Link className="navbar-brand d-flex align-items-center fw-bold gap-2" to="/">
          <img
            src="/img/logo.jpg"
            alt="PetShop Veterinaria"
            width="34"
            height="34"
            className="rounded-2 object-fit-cover bg-white"
          />
          <span>PetShop Veterinaria</span>
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarMain"
          aria-controls="navbarMain"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon" />
        </button>

        <div className="collapse navbar-collapse" id="navbarMain">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0 ms-lg-3 gap-lg-2">
            <li className="nav-item">
              <NavLink className="nav-link" to="/">Inicio</NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/tienda">Tienda</NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/servicios">Servicios</NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/nosotros">Nosotros</NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/contacto">Contacto</NavLink>
            </li>
          </ul>

          <div className="d-flex flex-wrap align-items-center gap-2">
            <Link to="/carrito" className="btn btn-outline-light btn-sm d-flex align-items-center gap-1">
              <span>🛒 Carrito</span>
              {cartCount > 0 && (
                <span className="badge bg-success rounded-pill">{cartCount}</span>
              )}
            </Link>

            {user ? (
              <>
                <Link
                  to={panel.ruta}
                  className={`btn btn-sm fw-bold ${panel.clase}`}
                >
                  {panel.texto}
                </Link>

                <span className="text-light small ms-1 d-none d-xl-inline">
                  Hola, <strong>{user.nombre || 'Usuario'}</strong>
                </span>

                <button
                  type="button"
                  onClick={handleSalir}
                  className="btn btn-danger btn-sm fw-semibold"
                >
                  Salir
                </button>
              </>
            ) : (
              <Link to="/login" className="btn btn-primary btn-sm fw-semibold px-3">
                Iniciar Sesión
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};