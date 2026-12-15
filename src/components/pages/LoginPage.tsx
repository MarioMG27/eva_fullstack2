import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import type { User } from '../../types';
import { authService } from '../../services/authService';
import { Button } from '../atoms/Button';

interface LoginPageProps {
  onLoginSuccess: (user: User) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess }) => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const redirigirPorRol = (usuario: User) => {
    switch (usuario.rol) {
      case 'admin':
        navigate('/admin');
        break;
      case 'recepcionista':
        navigate('/recepcionista');
        break;
      case 'veterinario':
        navigate('/veterinario');
        break;
      case 'cliente':
      default:
        navigate('/perfil');
        break;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Por favor ingresa tu correo electrónico y contraseña.');
      return;
    }

    setCargando(true);
    try {
      const usuario = await authService.login(email, password);
      if (usuario) {
        onLoginSuccess(usuario);
        redirigirPorRol(usuario);
      } else {
        setError('Correo electrónico o contraseña incorrectos.');
      }
    } catch {
      setError('Ocurrió un error al intentar iniciar sesión. Inténtalo nuevamente.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="d-flex justify-content-center align-items-center py-5 px-3">
      <div
        className="card shadow-sm border-0 rounded-4 p-4 p-sm-5 w-100"
        style={{ maxWidth: '440px' }}
      >
        <div className="text-center mb-4">
          <h2 className="fw-bold text-dark mb-1">Iniciar Sesión</h2>
          <p className="text-muted small mb-0">
            Ingresa tus credenciales para acceder a tu cuenta
          </p>
        </div>

        {error && (
          <div className="alert alert-danger py-2 px-3 small fw-semibold" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="loginEmail" className="form-label fw-bold small text-dark">
              Correo Electrónico
            </label>
            <input
              id="loginEmail"
              type="email"
              className="form-control"
              placeholder="ejemplo@correo.cl"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>

          <div className="mb-4">
            <label htmlFor="loginPassword" className="form-label fw-bold small text-dark">
              Contraseña
            </label>
            <div className="input-group">
              <input
                id="loginPassword"
                type={mostrarPassword ? 'text' : 'password'}
                className="form-control"
                placeholder="Ingresa tu contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={() => setMostrarPassword((prev) => !prev)}
                tabIndex={-1}
              >
                {mostrarPassword ? 'Ocultar' : 'Ver'}
              </button>
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            className="w-100 fw-bold py-2 mb-3"
            disabled={cargando}
          >
            {cargando ? 'Verificando...' : 'Ingresar'}
          </Button>
        </form>

        <div className="text-center">
          <Link to="/registro" className="text-decoration-none fw-semibold small">
            ¿No tienes cuenta? Regístrate gratis
          </Link>
        </div>
      </div>
    </div>
  );
};