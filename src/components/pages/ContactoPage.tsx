import React from 'react';
import { FormularioContacto } from '../organisms/FormularioContacto';

export const ContactoPage: React.FC = () => {
  return (
    <div className="container py-4">
      <div className="text-center mb-5">
        <h1 className="fw-bold text-primary">Contáctanos</h1>
        <p className="text-muted fs-5 mb-0">
          ¿Tienes dudas sobre nuestros servicios, fármacos o agendamientos?
          <br />
          Escríbenos y nuestro equipo te responderá a la brevedad.
        </p>
      </div>

      <div className="row g-4 align-items-stretch">
        <div className="col-12 col-lg-7">
          <div className="card border-0 shadow-sm rounded-3 p-4 h-100">
            <h4 className="fw-bold mb-3">Envíanos un mensaje</h4>
            <FormularioContacto />
          </div>
        </div>

        <div className="col-12 col-lg-5">
          <div className="card border-0 shadow-sm rounded-3 bg-dark text-white p-4 h-100 d-flex flex-column justify-content-between">
            <div>
              <h4 className="fw-bold text-warning mb-4">Información de Atención</h4>

              <div className="d-flex align-items-start gap-3 mb-4">
                <span className="fs-4">📍</span>
                <div>
                  <strong className="d-block">Dirección Principal:</strong>
                  <span className="text-light opacity-75">Av. Principal #1234, Santiago, Chile</span>
                </div>
              </div>

              <div className="d-flex align-items-start gap-3 mb-4">
                <span className="fs-4">📞</span>
                <div>
                  <strong className="d-block">Teléfonos de Contacto:</strong>
                  <span className="text-light opacity-75">+56 9 1234 5678 / +56 2 2987 6543</span>
                </div>
              </div>

              <div className="d-flex align-items-start gap-3 mb-4">
                <span className="fs-4">✉️</span>
                <div>
                  <strong className="d-block">Correo Electrónico:</strong>
                  <span className="text-light opacity-75">contacto@veterinaria.cl</span>
                </div>
              </div>

              <div className="d-flex align-items-start gap-3 mb-4">
                <span className="fs-4">⏰</span>
                <div>
                  <strong className="d-block">Horario de Atención:</strong>
                  <span className="text-light opacity-75">Lunes a Sábado: 08:00 - 21:00 hrs</span>
                </div>
              </div>
            </div>

            <div className="p-3 rounded-3 bg-secondary bg-opacity-25 border border-secondary">
              <p className="mb-0 small">
                🚨 <strong>Urgencias Médicas:</strong> Atención disponible con turno clínico según agenda telefónica.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};