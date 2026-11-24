import type { CartItem, User } from '../types';

const API_USUARIOS_URL = 'http://localhost:8081/api/usuarios';
const USER_SESSION_KEY = 'petshop_session_user';
const JWT_TOKEN_KEY = 'petshop_jwt_token';
const CART_KEY = 'petshop_cart';

const USUARIOS_BASE_PRUEBA = [
  { nombre: 'Administrador General', email: 'admin@veterinaria.cl', rol: 'admin' as const },
  { nombre: 'Recepción Clínica', email: 'recepcion@veterinaria.cl', rol: 'recepcionista' as const },
  { nombre: 'Dr. Martín Veterinario', email: 'veterinario@veterinaria.cl', rol: 'veterinario' as const },
  { nombre: 'Cliente Prueba', email: 'cliente@gmail.com', rol: 'cliente' as const },
];

const mapUsuarioFromApi = (apiUser: any): User => ({
  id: apiUser.id,
  nombre: apiUser.nombre,
  email: apiUser.correo,
  rol: (apiUser.rol || 'cliente').toLowerCase() as User['rol'],
});

export const authService = {
  getToken: (): string | null => {
    return localStorage.getItem(JWT_TOKEN_KEY);
  },

  getAuthHeaders: (): Record<string, string> => {
    const token = localStorage.getItem(JWT_TOKEN_KEY);
    return token
      ? { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }
      : { 'Content-Type': 'application/json' };
  },

  getUsers: async (): Promise<User[]> => {
    const respuesta = await fetch(API_USUARIOS_URL, {
      headers: authService.getAuthHeaders(),
    });
    if (!respuesta.ok) {
      throw new Error(`Error HTTP ${respuesta.status} al obtener usuarios`);
    }
    const data = await respuesta.json();
    return Array.isArray(data) ? data.map(mapUsuarioFromApi) : [];
  },

  createUser: async (nuevoUsuario: {
    nombre: string;
    email: string;
    password?: string;
    telefono?: string;
    direccion?: string;
    rol?: User['rol'];
  }): Promise<User> => {
    const respuesta = await fetch(API_USUARIOS_URL, {
      method: 'POST',
      headers: authService.getAuthHeaders(),
      body: JSON.stringify({
        nombre: nuevoUsuario.nombre.trim(),
        correo: nuevoUsuario.email.trim(),
        password: nuevoUsuario.password || '123456',
        rol: nuevoUsuario.rol || 'cliente',
        telefono: nuevoUsuario.telefono || '912345678',
        direccion: nuevoUsuario.direccion || 'Santiago, Chile',
      }),
    });

    if (!respuesta.ok) {
      throw new Error(`Error al crear usuario: ${respuesta.status}`);
    }

    const data = await respuesta.json();
    const entidadUsuario = data.usuario ? data.usuario : data;
    if (data.token) {
      localStorage.setItem(JWT_TOKEN_KEY, data.token);
    }
    return mapUsuarioFromApi(entidadUsuario);
  },

  deleteUser: async (id: number): Promise<void> => {
    const respuesta = await fetch(`${API_USUARIOS_URL}/${id}`, {
      method: 'DELETE',
      headers: authService.getAuthHeaders(),
    });

    if (!respuesta.ok) {
      throw new Error(`Error al eliminar usuario: ${respuesta.status}`);
    }
  },

  asegurarUsuariosDePrueba: async (): Promise<void> => {
    try {
      const existentes = await authService.getUsers();
      const emailsExistentes = new Set(
        existentes
          .map((u) => (u.email || '').toLowerCase())
          .filter((e) => e.length > 0)
      );

      for (const prueba of USUARIOS_BASE_PRUEBA) {
        if (!emailsExistentes.has(prueba.email.toLowerCase())) {
          await authService.createUser(prueba);
        }
      }
    } catch (error) {
      console.error('No se pudieron inicializar los usuarios de prueba en MySQL:', error);
    }
  },

  login: async (email: string, password: string = '123456'): Promise<User | null> => {
    try {
      const correoLimpio = email.trim();

      // Si es usuario de prueba y aún no existe en BD, aseguramos su creación
      const esCorreoPrueba = USUARIOS_BASE_PRUEBA.some(
        (p) => p.email.toLowerCase() === correoLimpio.toLowerCase()
      );
      if (esCorreoPrueba) {
        await authService.asegurarUsuariosDePrueba();
      }

      const respuesta = await fetch(`${API_USUARIOS_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          correo: correoLimpio,
          password: password || '123456',
        }),
      });

      if (!respuesta.ok) {
        return null;
      }

      const data = await respuesta.json();
      const entidadUsuario = data.usuario ? data.usuario : data;
      const user = mapUsuarioFromApi(entidadUsuario);

      if (data.token) {
        localStorage.setItem(JWT_TOKEN_KEY, data.token);
      }
      localStorage.setItem(USER_SESSION_KEY, JSON.stringify(user));
      return user;
    } catch (error) {
      console.error('Error al iniciar sesión con JWT en usuarios (8081):', error);
      return null;
    }
  },

  register: async (nuevoUsuario: {
    nombre: string;
    email: string;
    password?: string;
    telefono?: string;
    direccion?: string;
    rol?: User['rol'];
  }): Promise<User> => {
    const user = await authService.createUser(nuevoUsuario);
    localStorage.setItem(USER_SESSION_KEY, JSON.stringify(user));
    return user;
  },

  getCurrentUser: (): User | null => {
    const data = localStorage.getItem(USER_SESSION_KEY);
    return data ? JSON.parse(data) : null;
  },

  logout: (): void => {
    localStorage.removeItem(USER_SESSION_KEY);
    localStorage.removeItem(JWT_TOKEN_KEY);
  },
};

export const cartService = {
  getCart: (): CartItem[] => {
    const data = localStorage.getItem(CART_KEY);
    return data ? JSON.parse(data) : [];
  },

  saveCart: (cart: CartItem[]): void => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  },

  clearCart: (): void => {
    localStorage.removeItem(CART_KEY);
  },
};