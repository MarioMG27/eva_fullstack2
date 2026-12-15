import React, { useState, useEffect } from 'react';
import { Button } from '../atoms/Button';
import { FormField } from '../molecules/FormField';
import { mensajeService } from '../../services/mensajeService';
import { authService } from '../../services/authService';

export const FormularioContacto: React.FC = () => {
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [asunto, setAsunto] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);

  const usuarioActivo = authService.getCurrentUser();

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    if (currentUser) {
      setNombre(currentUser.nombre || '');
      setEmail(currentUser.email || '');
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (enviando) return;

    if (!nombre.trim() || !email.trim() || !mensaje.trim()) {
      alert('Por favor completa todos los campos obligatorios.');
      return;
    }

    setEnviando(true);
    try {
      await mensajeService.enviarMensaje({
        nombreRemitente: nombre.trim(),
        emailRemitente: email.trim(),
        asunto: asunto.trim() || 'Consulta general',
        contenido: mensaje.trim(),
      });

      setEnviado(true);
      setTimeout(() => {
        const currentUser = authService.getCurrentUser();
        setNombre(currentUser?.nombre || '');
        setEmail(currentUser?.email || '');
        setAsunto('');
        setMensaje('');
        setEnviado(false);
      }, 3500);
    } catch (error) {
      console.error('Error al enviar contacto:', error);
      alert('No se pudo enviar el mensaje. Verifica que el microservicio mensajeria (8087) esté corriendo.');
    } finally {
      setEnviando(false);
    }
  };

  if (enviado) {
    return (
      <div className="alert alert-success text-center py-4 my-3" role="alert">
        <div className="fs-1 mb-2">📩</div>
        <h5 className="fw-bold">¡Mensaje enviado con éxito!</h5>
        <p className="mb-0 small">
          Gracias por contactarnos, {nombre}. Te responderemos pronto.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      {usuarioActivo && (
        <div className="mb-3">
          <span className="badge bg-success-subtle text-success border border-success-subtle">
            ✓ Datos completados desde tu cuenta
          </span>
        </div>
      )}

      <FormField
        label="Nombre Completo"
        type="text"
        placeholder="Ej: María González"
        value={nombre}
        onChange={(e) => setNombre(e.target.value)}
        required
      />
      <FormField
        label="Correo Electrónico"
        type="email"
        placeholder="ejemplo@correo.cl"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />
      <FormField
        label="Asunto"
        type="text"
        placeholder="Ej: Consulta por vacuna o producto"
        value={asunto}
        onChange={(e) => setAsunto(e.target.value)}
      />
      <div className="mb-3">
        <label className="form-label fw-bold">Mensaje</label>
        <textarea
          className="form-control"
          rows={4}
          placeholder="Escribe aquí tu consulta..."
          value={mensaje}
          onChange={(e) => setMensaje(e.target.value)}
          required
        ></textarea>
      </div>
      <Button
        type="submit"
        variant="primary"
        className="w-100 py-2 fw-semibold"
        disabled={enviando}
      >
        {enviando ? 'Enviando...' : 'Enviar Consulta'}
      </Button>
    </form>
  );
};