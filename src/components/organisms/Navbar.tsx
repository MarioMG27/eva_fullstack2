import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { User } from '../../types';
import { Button } from '../atoms/Button';

interface NavbarProps {
  cartCount: number;
  user: User | null;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ cartCount, user, onLogout }) => {
  const navigate = useNavigate();
  const [menuAbierto, setMenuAbierto] = useState(false);

  const cerrarMenu = () => setMenuAbierto(false);

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark sticky-top shadow-sm w-100 py-2">
      <div className="container-fluid px-3 px-sm-4 px-lg-5">
        {/* Logo con tamaño fijo controlado y título más visible */}
        <Link
          className="navbar-brand d-flex align-items-center gap-2 gap-lg-3 me-3 me-lg-4 py-0"
          to="/"
          onClick={cerrarMenu}
        >
          <img
            src="/img/logo.jpg"
            alt="Logo Veterinaria"
            className="rounded flex-shrink-0"
            style={{ width: '48px', height: '48px', objectFit: 'cover' }}
          />
          <span className="fw-bold text-truncate" style={{ fontSize: '1.35rem' }}>
            PetShop Veterinaria
          </span>
        </Link>

        {/* Botón hamburguesa para celular y tablet */}
        <button
          className="navbar-toggler border-secondary py-1 px-2"
          type="button"
          onClick={() => setMenuAbierto((prev) => !prev)}
          aria-controls="navbarContent"
          aria-expanded={menuAbierto}
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon" style={{ width: '1.2em', height: '1.2em' }}></span>
        </button>

        {/* Menú de Navegación */}
        <div className={`collapse navbar-collapse ${menuAbierto ? 'show' : ''}`} id="navbarContent">
          <ul
            className="navbar-nav me-auto mb-2 mb-lg-0 gap-lg-2"
            style={{ fontSize: '1.08rem' }}
          >
            <li className="nav-item">
              <Link className="nav-link px-2 text-nowrap" to="/" onClick={cerrarMenu}>Inicio</Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link px-2 text-nowrap" to="/tienda" onClick={cerrarMenu}>Tienda</Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link px-2 text-nowrap" to="/servicios" onClick={cerrarMenu}>Servicios</Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link px-2 text-nowrap" to="/nosotros" onClick={cerrarMenu}>Nosotros</Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link px-2 text-nowrap" to="/contacto" onClick={cerrarMenu}>Contacto</Link>
            </li>

            {/* Accesos de navegación estrictamente por ROL */}
            {user?.rol === 'cliente' && (
              <li className="nav-item">
                <Link className="nav-link px-2 text-success fw-bold text-nowrap" to="/perfil" onClick={cerrarMenu}>
                  Mi Perfil
                </Link>
              </li>
            )}

            {user?.rol === 'admin' && (
              <li className="nav-item">
                <Link className="nav-link px-2 text-warning fw-bold text-nowrap" to="/admin" onClick={cerrarMenu}>
                  Panel Admin
                </Link>
              </li>
            )}

            {user?.rol === 'recepcionista' && (
              <li className="nav-item">
                <Link className="nav-link px-2 text-info fw-bold text-nowrap" to="/recepcionista" onClick={cerrarMenu}>
                  Panel Recepción
                </Link>
              </li>
            )}

            {user?.rol === 'veterinario' && (
              <li className="nav-item">
                <Link className="nav-link px-2 text-primary fw-bold text-nowrap" to="/veterinario" onClick={cerrarMenu}>
                  Panel Veterinario
                </Link>
              </li>
            )}
          </ul>

          {/* Área de usuario y Carrito */}
          <div className="d-flex flex-wrap align-items-center gap-2 gap-lg-3 pt-2 pt-lg-0 border-top border-secondary border-lg-0 mt-2 mt-lg-0">
            <Link
              to="/carrito"
              className="btn btn-outline-light position-relative text-nowrap d-inline-flex align-items-center gap-2 px-3"
              onClick={cerrarMenu}
            >
              🛒 Carrito
              {cartCount > 0 && (
                <span className="badge rounded-pill bg-danger ms-1">
                  {cartCount}
                </span>
              )}
            </Link>

            {user ? (
              <div className="d-flex align-items-center gap-2">
                <span className="text-light text-nowrap">
                  Hola, <strong>{user.nombre}</strong>
                </span>
                <Button
                  variant="danger"
                  size="sm"
                  className="text-nowrap px-3"
                  onClick={() => {
                    cerrarMenu();
                    onLogout();
                  }}
                >
                  Salir
                </Button>
              </div>
            ) : (
              <Button
                variant="primary"
                className="text-nowrap px-3"
                onClick={() => {
                  cerrarMenu();
                  navigate('/login');
                }}
              >
                Iniciar Sesión
              </Button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};