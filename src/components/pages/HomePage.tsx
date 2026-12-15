import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

interface SlideItem {
  id: number;
  titulo: string;
  subtitulo: string;
  textoBoton: string;
  ruta: string;
  imagen: string;
  badge: string;
}

const SLIDES: SlideItem[] = [
  {
    id: 1,
    titulo: 'Tienda Especializada y Farmacia Veterinaria',
    subtitulo: 'Encuentra alimentos premium, suplementos, antiparasitarios y fármacos certificados para el cuidado diario de tu mascota.',
    textoBoton: 'Ir a la Tienda 🛒',
    ruta: '/tienda',
    imagen: 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&w=1600&q=80',
    badge: 'Catálogo Online',
  },
  {
    id: 2,
    titulo: 'Servicios Médicos y Atención Clínica',
    subtitulo: 'Consultas generales, vacunación, cirugías y peluquería canina con agenda online rápida y segura.',
    textoBoton: 'Ver Servicios y Agendar 🩺',
    ruta: '/servicios',
    imagen: 'https://images.unsplash.com/photo-1628009368231-7bb7cfcb0def?auto=format&fit=crop&w=1600&q=80',
    badge: 'Atención Profesional',
  },
  {
    id: 3,
    titulo: 'Conoce Nuestro Equipo y Clínica',
    subtitulo: 'Más de 8 años cuidando la salud y el bienestar de tus compañeros del hogar con compromiso, ética y vocación.',
    textoBoton: 'Conocer Más Sobre Nosotros 🐾',
    ruta: '/nosotros',
    imagen: 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=1600&q=80',
    badge: 'Nuestra Historia',
  },
];

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const [indiceActivo, setIndiceActivo] = useState(0);

  // Avance automático cada 5 segundos
  useEffect(() => {
    const intervalo = setInterval(() => {
      setIndiceActivo((prev) => (prev + 1) % SLIDES.length);
    }, 5000);
    return () => clearInterval(intervalo);
  }, []);

  const irAnterior = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIndiceActivo((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  };

  const irSiguiente = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIndiceActivo((prev) => (prev + 1) % SLIDES.length);
  };

  return (
    <div className="py-3 py-md-4">
      {/* Encabezado de Bienvenida */}
      <div className="text-center mb-4">
        <h1 className="display-5 fw-bold text-primary mb-2">Bienvenidos a PetShop Veterinaria</h1>
        <p className="lead text-muted mb-0">
          Cuidamos la salud y el bienestar de tus mascotas con los mejores productos y servicios.
        </p>
      </div>

      {/* Carrusel Interactivo y Responsivo */}
      <div
        id="homeCarousel"
        className="carousel slide rounded-4 overflow-hidden shadow-lg position-relative mx-auto"
        style={{ maxWidth: '100%' }}
      >
        {/* Indicadores inferiores */}
        <div className="carousel-indicators mb-2 mb-md-3">
          {SLIDES.map((slide, index) => (
            <button
              key={slide.id}
              type="button"
              className={index === indiceActivo ? 'active' : ''}
              aria-current={index === indiceActivo}
              aria-label={`Diapositiva ${index + 1}`}
              onClick={(e) => {
                e.stopPropagation();
                setIndiceActivo(index);
              }}
            />
          ))}
        </div>

        {/* Diapositivas */}
        <div className="carousel-inner">
          {SLIDES.map((slide, index) => (
            <div
              key={slide.id}
              className={`carousel-item ${index === indiceActivo ? 'active' : ''}`}
              onClick={() => navigate(slide.ruta)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  navigate(slide.ruta);
                }
              }}
              style={{ cursor: 'pointer' }}
            >
              <div className="position-relative" style={{ height: 'clamp(280px, 52vh, 520px)' }}>
                <img
                  src={slide.imagen}
                  alt={slide.titulo}
                  className="d-block w-100 h-100"
                  style={{ objectFit: 'cover', filter: 'brightness(0.62)' }}
                />

                {/* Contenido superpuesto centrado */}
                <div
                  className="position-absolute top-0 start-0 w-100 h-100 d-flex flex-column justify-content-center align-items-center text-center text-white px-4 px-md-5"
                  style={{
                    background: 'linear-gradient(to top, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0.2) 60%, rgba(0,0,0,0.35) 100%)',
                  }}
                >
                  <span className="badge bg-warning text-dark fw-bold px-3 py-2 mb-2 mb-md-3 fs-6">
                    {slide.badge}
                  </span>
                  <h2 className="fw-bold display-6 mb-2 mb-md-3" style={{ maxWidth: '820px' }}>
                    {slide.titulo}
                  </h2>
                  <p className="lead d-none d-sm-block mb-3 mb-md-4 text-light" style={{ maxWidth: '720px' }}>
                    {slide.subtitulo}
                  </p>
                  <span className="btn btn-primary btn-lg fw-semibold px-4 shadow">
                    {slide.textoBoton}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Botón Anterior */}
        <button
          className="carousel-control-prev"
          type="button"
          onClick={irAnterior}
          aria-label="Anterior"
        >
          <span className="carousel-control-prev-icon bg-dark bg-opacity-50 rounded-circle p-3" aria-hidden="true" />
        </button>

        {/* Botón Siguiente */}
        <button
          className="carousel-control-next"
          type="button"
          onClick={irSiguiente}
          aria-label="Siguiente"
        >
          <span className="carousel-control-next-icon bg-dark bg-opacity-50 rounded-circle p-3" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};