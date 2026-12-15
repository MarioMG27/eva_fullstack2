import { describe, test, expect, beforeEach } from 'vitest';
import { authService } from '../services/authService';

describe('Pruebas unitarias en authService', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('Debe retornar null si no hay sesión iniciada en localStorage', () => {
    const user = authService.getCurrentUser();
    expect(user).toBeNull();
  });

  test('Debe iniciar sesión correctamente con correo y contraseña registrados', async () => {
    const user = await authService.login('admin@veterinaria.cl', 'admin123');
    expect(user).not.toBeNull();
    expect(user?.rol).toBe('admin');
  });

  test('Debe retornar null al ingresar una contraseña incorrecta', async () => {
    const user = await authService.login('cliente@gmail.com', 'clave_erronea');
    expect(user).toBeNull();
  });

  test('Debe retornar null al intentar iniciar sesión con un correo no existente', async () => {
    const user = await authService.login('usuario@falso.com', '123456');
    expect(user).toBeNull();
  });

  test('Debe cerrar la sesión correctamente y limpiar localStorage', async () => {
    await authService.login('admin@veterinaria.cl', 'admin123');
    authService.logout();
    const user = authService.getCurrentUser();
    expect(user).toBeNull();
  });
});