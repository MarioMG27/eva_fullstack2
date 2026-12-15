import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import type { User } from '../../types';
import { authService } from '../../services/authService';
import { Button } from '../atoms/Button';

interface LoginPageProps {
  onLoginSuccess: (user: User) => void;
}

interface LoginFieldErrors {
  email?: string;
  password?: string;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess }) => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<LoginFieldErrors>({});
  const [generalError, setGeneralError] = useState('');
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

  const validarCampos = (): boolean => {
    const errores: LoginFieldErrors = {};

    if (!email.trim()) {
      errores.email = 'Por favor ingresa tu correo electrónico.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errores.email = 'Ingresa un correo electrónico válido (ej: usuario@correo.cl).';
    }

    if (!password.trim()) {
      errores.password = 'Por favor ingresa tu contraseña.';
    }

    setFieldErrors(errores);
    return Object.keys(errores).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralError('');

    if (!validarCampos()) {
      return;
    }

    setCargando(true);
    try {
      const usuario = await authService.login(email.trim(), password);
      if (usuario) {
        onLoginSuccess(usuario);
        redirigirPorRol(usuario);
      } else {
        setGeneralError('Correo electrónico o contraseña incorrectos.');
      }
    } catch {
      setGeneralError('Ocurrió un error al intentar iniciar sesión. Inténtalo nuevamente.');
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

        {generalError && (
          <div className="alert alert-danger py-2 px-3 small fw-semibold" role="alert">
            ⚠️ {generalError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-3">
            <label htmlFor="loginEmail" className="form-label fw-bold small text-dark">
              Correo Electrónico
            </label>
            <input
              id="loginEmail"
              type="email"
              className={`form-control ${fieldErrors.email ? 'is-invalid border-danger' : ''}`}
              placeholder="ejemplo@correo.cl"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldErrors.email) {
                  setFieldErrors((prev) => ({ ...prev, email: undefined }));
                }
              }}
              autoComplete="email"
            />
            {fieldErrors.email && (
              <div className="text-danger small fw-semibold mt-1">
                ⚠️ {fieldErrors.email}
              </div>
            )}
          </div>

          <div className="mb-4">
            <label htmlFor="loginPassword" className="form-label fw-bold small text-dark">
              Contraseña
            </label>
            <div className="input-group">
              <input
                id="loginPassword"
                type={mostrarPassword ? 'text' : 'password'}
                className={`form-control ${fieldErrors.password ? 'is-invalid border-danger' : ''}`}
                placeholder="Ingresa tu contraseña"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (fieldErrors.password) {
                    setFieldErrors((prev) => ({ ...prev, password: undefined }));
                  }
                }}
                autoComplete="current-password"
              />
              <button
                type="button"
                className={`btn ${fieldErrors.password ? 'btn-outline-danger' : 'btn-outline-secondary'}`}
                onClick={() => setMostrarPassword((prev) => !prev)}
                tabIndex={-1}
              >
                {mostrarPassword ? 'Ocultar' : 'Ver'}
              </button>
            </div>
            {fieldErrors.password && (
              <div className="text-danger small fw-semibold mt-1">
                ⚠️ {fieldErrors.password}
              </div>
            )}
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