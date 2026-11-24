import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { authService } from '../../services/authService';
import { Button } from '../atoms/Button';
import { FormField } from '../molecules/FormField';
import type { User } from '../../types';

interface LoginPageProps {
  onLoginSuccess?: (user: User) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const [modoRegistro, setModoRegistro] = useState(false);
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [telefono, setTelefono] = useState('');
  const [direccion, setDireccion] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    authService.asegurarUsuariosDePrueba();
  }, []);

  const redirigirSegunRol = (user: User) => {
    onLoginSuccess?.(user);

    const state = location.state as any;
    if (state?.fromCart) {
      navigate('/carrito');
      return;
    }
    if (state?.pendingService) {
      navigate('/servicios', { state: { continueService: state.pendingService } });
      return;
    }

    switch (user.rol) {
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

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim()) return;

    setCargando(true);
    try {
      const user = await authService.login(email);
      if (user) {
        redirigirSegunRol(user);
      } else {
        setError('Correo no encontrado en la base de datos. Regístrate o usa un perfil de prueba.');
      }
    } catch {
      setError('No se pudo conectar con el microservicio de usuarios (8081).');
    } finally {
      setCargando(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!nombre.trim() || !email.trim()) {
      setError('Nombre y correo electrónico son obligatorios.');
      return;
    }

    setCargando(true);
    try {
      const nuevoUsuario = await authService.register({
        nombre,
        email,
        password: password || '123456',
        telefono,
        direccion,
        rol: 'cliente',
      });
      redirigirSegunRol(nuevoUsuario);
    } catch {
      setError('No se pudo registrar la cuenta. Verifica que el correo no esté ya registrado.');
    } finally {
      setCargando(false);
    }
  };

  const handleAccesoRapido = async (correoPrueba: string) => {
    setError('');
    setEmail(correoPrueba);
    setCargando(true);
    try {
      await authService.asegurarUsuariosDePrueba();
      const user = await authService.login(correoPrueba);
      if (user) {
        redirigirSegunRol(user);
      } else {
        setError('No se pudo acceder con el perfil de prueba. Verifica el microservicio usuarios (8081).');
      }
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-6 col-lg-5">
          <div className="card shadow border-0 p-4 rounded-4">
            <div className="text-center mb-4">
              <h2 className="fw-bold text-dark mb-1">
                {modoRegistro ? 'Crear Cuenta' : 'Iniciar Sesión'}
              </h2>
              <p className="text-muted small mb-0">
                {modoRegistro
                  ? 'Regístrate para agendar citas y comprar productos'
                  : 'Ingresa tus credenciales para acceder a tu cuenta'}
              </p>
            </div>

            {error && (
              <div className="alert alert-danger text-center small py-2 mb-3" role="alert">
                {error}
              </div>
            )}

            {!modoRegistro ? (
              <form onSubmit={handleLogin}>
                <FormField
                  label="Correo Electrónico"
                  type="email"
                  placeholder="ejemplo@correo.cl"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />

                <Button
                  type="submit"
                  variant="primary"
                  className="w-100 py-2 fw-bold mt-2"
                  disabled={cargando}
                >
                  {cargando ? 'Ingresando...' : 'Ingresar'}
                </Button>
              </form>
            ) : (
              <form onSubmit={handleRegister}>
                <FormField
                  label="Nombre Completo"
                  type="text"
                  placeholder="Ej: Camila Rojas"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  required
                />
                <FormField
                  label="Correo Electrónico"
                  type="email"
                  placeholder="camila@correo.cl"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <FormField
                  label="Contraseña"
                  type="password"
                  placeholder="Mínimo 6 caracteres"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <div className="row g-2">
                  <div className="col-6">
                    <FormField
                      label="Teléfono"
                      type="text"
                      placeholder="912345678"
                      value={telefono}
                      onChange={(e) => setTelefono(e.target.value)}
                    />
                  </div>
                  <div className="col-6">
                    <FormField
                      label="Dirección"
                      type="text"
                      placeholder="Av. Providencia 123"
                      value={direccion}
                      onChange={(e) => setDireccion(e.target.value)}
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  variant="success"
                  className="w-100 py-2 fw-bold mt-2"
                  disabled={cargando}
                >
                  {cargando ? 'Registrando...' : 'Crear Cuenta'}
                </Button>
              </form>
            )}

            <div className="text-center mt-3">
              <button
                type="button"
                className="btn btn-link text-decoration-none small fw-semibold"
                onClick={() => {
                  setModoRegistro(!modoRegistro);
                  setError('');
                }}
              >
                {modoRegistro
                  ? '¿Ya tienes cuenta? Inicia sesión aquí'
                  : '¿No tienes cuenta? Regístrate gratis'}
              </button>
            </div>

            {!modoRegistro && (
              <>
                <hr className="my-3" />
                <p className="text-center fw-bold text-secondary small mb-2">
                  Prueba rápida por perfil:
                </p>
                <div className="d-grid gap-2">
                  <button
                    type="button"
                    className="btn btn-outline-warning text-dark text-start btn-sm py-2 px-3"
                    onClick={() => handleAccesoRapido('admin@veterinaria.cl')}
                    disabled={cargando}
                  >
                    🔑 <strong>Admin:</strong> admin@veterinaria.cl
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-info text-dark text-start btn-sm py-2 px-3"
                    onClick={() => handleAccesoRapido('recepcion@veterinaria.cl')}
                    disabled={cargando}
                  >
                    📋 <strong>Recepcionista:</strong> recepcion@veterinaria.cl
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-primary text-start btn-sm py-2 px-3"
                    onClick={() => handleAccesoRapido('veterinario@veterinaria.cl')}
                    disabled={cargando}
                  >
                    🩺 <strong>Veterinario:</strong> veterinario@veterinaria.cl
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-secondary text-dark text-start btn-sm py-2 px-3"
                    onClick={() => handleAccesoRapido('cliente@gmail.com')}
                    disabled={cargando}
                  >
                    👤 <strong>Cliente:</strong> cliente@gmail.com
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};