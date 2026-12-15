import type { User, CartItem, Product } from '../types';
import { INITIAL_USERS } from './initialData';

const API_AUTH_URL = 'http://localhost:8081/api/usuarios';
const STORAGE_USER_KEY = 'petshop_current_user';
const STORAGE_USERS_LIST_KEY = 'petshop_registered_users';
const STORAGE_CART_KEY = 'petshop_cart';

// Mapea la respuesta de Spring Boot al tipo User del frontend
const mapUserFromApi = (raw: any): User => {
  const apiUser = raw?.usuario || raw?.user || raw || {};
  const rolNormalizado = String(apiUser.rol || 'cliente').toLowerCase().trim();

  return {
    id: apiUser.id || Date.now(),
    nombre:
      apiUser.nombre ||
      apiUser.name ||
      (apiUser.correo || apiUser.email || 'Usuario').split('@')[0],
    email: apiUser.correo || apiUser.email || '',
    rol: rolNormalizado as User['rol'],
    telefono: apiUser.telefono || '',
    direccion: apiUser.direccion || '',
  };
};

// Contraseñas locales sincronizadas con la tabla vet_usuarios.usuarios
const CLAVES_INICIALES: Record<string, string> = {
  'admin@veterinaria.cl': 'admin123',
  'recepcion@veterinaria.cl': 'recep123',
  'vet@veterinaria.cl': 'vet123',
  'veterinario@veterinaria.cl': '123456',
  'cliente@gmail.com': '123456',
  'miguel@gmail.com': '1234',
};

export const authService = {
  // Iniciar sesión contra el microservicio 8081 (con validación estricta de contraseña)
  login: async (email: string, password: string): Promise<User | null> => {
    const emailLimpio = email.trim().toLowerCase();

    if (!emailLimpio || !password) {
      return null;
    }

    // Buscar si existe una contraseña conocida en usuarios registrados localmente o en CLAVES_INICIALES
    const guardados = localStorage.getItem(STORAGE_USERS_LIST_KEY);
    const usuariosRegistrados: any[] = guardados ? JSON.parse(guardados) : [];
    const encontradoLocal = usuariosRegistrados.find(
      (u) => u.email?.toLowerCase() === emailLimpio
    );
    const claveLocalEsperada = encontradoLocal?.password || CLAVES_INICIALES[emailLimpio];

    try {
      // 1. Petición al microservicio de usuarios (8081)
      const respuesta = await fetch(`${API_AUTH_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          correo: emailLimpio,
          email: emailLimpio,
          password,
        }),
      });

      if (respuesta.ok) {
        const data = await respuesta.json();
        const rawUser = data?.usuario || data?.user || data;

        // Verificar que la API realmente devolvió un usuario con correo válido
        if (rawUser && (rawUser.correo || rawUser.email)) {
          // Si la API incluye el campo password/clave en el JSON, validarlo estrictamente
          const claveApi = rawUser.password || rawUser.clave;
          if (claveApi && claveApi !== password) {
            return null;
          }

          // Si el usuario tiene clave definida en CLAVES_INICIALES o localStorage y la API no validó clave en backend,
          // verificamos que coincida para evitar accesos con cualquier carácter
          if (!claveApi && claveLocalEsperada && password !== claveLocalEsperada) {
            return null;
          }

          const usuarioApi = mapUserFromApi(data);
          localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(usuarioApi));
          return usuarioApi;
        }
      } else if (respuesta.status === 401 || respuesta.status === 403) {
        // El backend rechazó explícitamente las credenciales
        return null;
      }
    } catch {
      // Si el microservicio no responde, pasamos al respaldo local
    }

    // 2. Respaldo local (usuarios registrados en el navegador)
    if (encontradoLocal) {
      if (encontradoLocal.password !== password) {
        return null;
      }
      const { password: _, ...usuarioSinClave } = encontradoLocal;
      localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(usuarioSinClave));
      return usuarioSinClave;
    }

    // 3. Respaldo con usuarios base de tu tabla MySQL
    const claveEsperada = CLAVES_INICIALES[emailLimpio];
    if (claveEsperada) {
      if (password !== claveEsperada) {
        return null;
      }
      const encontradoInicial = INITIAL_USERS.find(
        (u) => u.email.toLowerCase() === emailLimpio
      ) || {
        id: Date.now(),
        nombre: emailLimpio.split('@')[0],
        email: emailLimpio,
        rol: emailLimpio.startsWith('vet@') ? 'veterinario' : 'cliente',
      };

      localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(encontradoInicial));
      return encontradoInicial as User;
    }

    return null;
  },

  // Registrar nuevo cliente en el microservicio 8081 (con respaldo local)
  register: async (nombre: string, email: string, password: string): Promise<User> => {
    const emailLimpio = email.trim().toLowerCase();

    try {
      const respuesta = await fetch(`${API_AUTH_URL}/registro`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre: nombre.trim(),
          correo: emailLimpio,
          email: emailLimpio,
          password,
          rol: 'cliente',
        }),
      });

      if (respuesta.ok) {
        const data = await respuesta.json();
        const nuevoUsuario = mapUserFromApi(data);
        localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(nuevoUsuario));
        return nuevoUsuario;
      }
    } catch {
      // Respaldo local si el microservicio no está disponible
    }

    const guardados = localStorage.getItem(STORAGE_USERS_LIST_KEY);
    const usuariosRegistrados: any[] = guardados ? JSON.parse(guardados) : [];

    const nuevoLocal = {
      id: Date.now(),
      nombre: nombre.trim(),
      email: emailLimpio,
      password,
      rol: 'cliente' as const,
    };

    localStorage.setItem(
      STORAGE_USERS_LIST_KEY,
      JSON.stringify([...usuariosRegistrados, nuevoLocal])
    );

    const { password: _, ...usuarioSinClave } = nuevoLocal;
    localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(usuarioSinClave));
    return usuarioSinClave;
  },

  getCurrentUser: (): User | null => {
    const data = localStorage.getItem(STORAGE_USER_KEY);
    return data ? JSON.parse(data) : null;
  },

  logout: (): void => {
    localStorage.removeItem(STORAGE_USER_KEY);
  },

  // Obtener todos los usuarios (desde microservicio 8081 o respaldo local)
  getAllUsers: async (): Promise<User[]> => {
    try {
      const respuesta = await fetch(API_AUTH_URL);
      if (respuesta.ok) {
        const lista = await respuesta.json();
        if (Array.isArray(lista)) {
          return lista.map(mapUserFromApi);
        }
      }
    } catch {
      // Si el microservicio 8081 no responde, usamos el respaldo local
    }

    const guardados = localStorage.getItem(STORAGE_USERS_LIST_KEY);
    const locales: any[] = guardados ? JSON.parse(guardados) : [];
    const localesMapeados = locales.map(mapUserFromApi);

    const correosLocales = new Set(localesMapeados.map((u) => u.email.toLowerCase()));
    const baseFiltrada = INITIAL_USERS.filter(
      (u) => !correosLocales.has(u.email.toLowerCase())
    );

    return [...baseFiltrada, ...localesMapeados];
  },

  // Crear usuario desde el Panel de Administración
  createUser: async (nuevo: Omit<User, 'id'> & { password?: string }): Promise<User> => {
    const emailLimpio = nuevo.email.trim().toLowerCase();

    try {
      const respuesta = await fetch(API_AUTH_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre: nuevo.nombre.trim(),
          correo: emailLimpio,
          email: emailLimpio,
          password: nuevo.password || '123456',
          rol: nuevo.rol,
          telefono: nuevo.telefono || '',
          direccion: nuevo.direccion || '',
        }),
      });

      if (respuesta.ok) {
        const creado = await respuesta.json();
        return mapUserFromApi(creado);
      }
    } catch {
      // Respaldo local
    }

    const guardados = localStorage.getItem(STORAGE_USERS_LIST_KEY);
    const locales: any[] = guardados ? JSON.parse(guardados) : [];
    const usuarioLocal = {
      id: Date.now(),
      nombre: nuevo.nombre.trim(),
      email: emailLimpio,
      password: nuevo.password || '123456',
      rol: nuevo.rol,
      telefono: nuevo.telefono || '',
      direccion: nuevo.direccion || '',
    };

    localStorage.setItem(STORAGE_USERS_LIST_KEY, JSON.stringify([...locales, usuarioLocal]));
    return mapUserFromApi(usuarioLocal);
  },

  // Actualizar usuario existente
  updateUser: async (id: number, datos: Partial<User> & { password?: string }): Promise<User> => {
    try {
      const respuesta = await fetch(`${API_AUTH_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...datos,
          correo: datos.email,
        }),
      });

      if (respuesta.ok) {
        const actualizado = await respuesta.json();
        return mapUserFromApi(actualizado);
      }
    } catch {
      // Respaldo local
    }

    const guardados = localStorage.getItem(STORAGE_USERS_LIST_KEY);
    const locales: any[] = guardados ? JSON.parse(guardados) : [];
    const existeEnLocal = locales.some((u) => u.id === id);

    let listaActualizada: any[];
    if (existeEnLocal) {
      listaActualizada = locales.map((u) => (u.id === id ? { ...u, ...datos } : u));
    } else {
      const base = INITIAL_USERS.find((u) => u.id === id);
      listaActualizada = [...locales, { ...base, ...datos, id }];
    }

    localStorage.setItem(STORAGE_USERS_LIST_KEY, JSON.stringify(listaActualizada));
    const finalUser = listaActualizada.find((u) => u.id === id);
    return mapUserFromApi(finalUser);
  },

  // Eliminar usuario
  deleteUser: async (id: number): Promise<void> => {
    try {
      await fetch(`${API_AUTH_URL}/${id}`, { method: 'DELETE' });
    } catch {
      // Respaldo local
    }

    const guardados = localStorage.getItem(STORAGE_USERS_LIST_KEY);
    const locales: any[] = guardados ? JSON.parse(guardados) : [];
    localStorage.setItem(
      STORAGE_USERS_LIST_KEY,
      JSON.stringify(locales.filter((u) => u.id !== id))
    );
  },
};

export const cartService = {
  getCart: (): CartItem[] => {
    const data = localStorage.getItem(STORAGE_CART_KEY);
    return data ? JSON.parse(data) : [];
  },

  saveCart: (cart: CartItem[]): void => {
    localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(cart));
  },

  addItem: (product: Product): CartItem[] => {
    const cart = cartService.getCart();
    const existente = cart.find((item) => item.product.id === product.id);
    const actualizado = existente
      ? cart.map((item) =>
          item.product.id === product.id
            ? { ...item, cantidad: item.cantidad + 1 }
            : item
        )
      : [...cart, { product, cantidad: 1 }];

    cartService.saveCart(actualizado);
    return actualizado;
  },

  updateQuantity: (productId: number, newQuantity: number): CartItem[] => {
    const cart = cartService.getCart();
    const actualizado =
      newQuantity <= 0
        ? cart.filter((item) => item.product.id !== productId)
        : cart.map((item) =>
            item.product.id === productId
              ? { ...item, cantidad: newQuantity }
              : item
          );

    cartService.saveCart(actualizado);
    return actualizado;
  },

  removeItem: (productId: number): CartItem[] => {
    const actualizado = cartService
      .getCart()
      .filter((item) => item.product.id !== productId);
    cartService.saveCart(actualizado);
    return actualizado;
  },

  clearCart: (): void => {
    localStorage.removeItem(STORAGE_CART_KEY);
  },

  // Alias para compatibilidad con componentes que llamen a getUsers()
  getUsers: async (): Promise<User[]> => {
    return authService.getAllUsers();
  },
};