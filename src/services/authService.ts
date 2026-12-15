import type { User, CartItem, Product } from '../types';
import { INITIAL_USERS } from './initialData';

const API_AUTH_URL = 'http://localhost:8081/api/usuarios';
const STORAGE_USER_KEY = 'petshop_current_user';
const STORAGE_USERS_LIST_KEY = 'petshop_registered_users';
const STORAGE_CART_KEY = 'petshop_cart';

export const authService = {
  // Iniciar sesión exigiendo correo y contraseña
  login: async (email: string, password: string): Promise<User | null> => {
    const emailLimpio = email.trim().toLowerCase();

    if (!emailLimpio || !password) {
      return null;
    }

    try {
      // 1. Intento de autenticación contra el microservicio de usuarios
      const respuesta = await fetch(`${API_AUTH_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: emailLimpio,
          password,
        }),
      });

      if (respuesta.ok) {
        const usuarioApi: User = await respuesta.json();
        localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(usuarioApi));
        return usuarioApi;
      }

      if (respuesta.status === 401 || respuesta.status === 404) {
        return null;
      }
    } catch {
      // Si el microservicio no responde, pasamos al respaldo local
    }

    // 2. Respaldo local (usuarios registrados en localStorage + INITIAL_USERS con contraseña '123456')
    const guardados = localStorage.getItem(STORAGE_USERS_LIST_KEY);
    const usuariosRegistrados: any[] = guardados ? JSON.parse(guardados) : [];

    const encontradoLocal = usuariosRegistrados.find(
      (u) => u.email.toLowerCase() === emailLimpio && u.password === password
    );

    if (encontradoLocal) {
      const { password: _, ...usuarioSinClave } = encontradoLocal;
      localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(usuarioSinClave));
      return usuarioSinClave;
    }

    const encontradoInicial = INITIAL_USERS.find(
      (u) => u.email.toLowerCase() === emailLimpio
    );

    if (encontradoInicial && password === '123456') {
      localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(encontradoInicial));
      return encontradoInicial;
    }

    return null;
  },

  // Registrar nuevo cliente con contraseña
  register: async (nombre: string, email: string, password: string): Promise<User> => {
    const emailLimpio = email.trim().toLowerCase();

    try {
      const respuesta = await fetch(`${API_AUTH_URL}/registro`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre: nombre.trim(),
          email: emailLimpio,
          password,
          rol: 'cliente',
        }),
      });

      if (respuesta.ok) {
        const nuevoUsuario: User = await respuesta.json();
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
};