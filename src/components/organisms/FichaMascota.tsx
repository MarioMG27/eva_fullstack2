import React, { useState, useEffect } from 'react';
import { ElementoVacuna, type Vacuna } from '../molecules/ElementoVacuna';
import { ConsultaMedicaItem, type ConsultaMedica } from '../molecules/ConsultaMedicaItem';
import { FormularioDiagnosticoReceta } from './FormularioDiagnosticoReceta';
import { Button } from '../atoms/Button';
import { historialService, type ConsultaApi } from '../../services/historialService';
import { authService } from '../../services/authService';

export interface RegistroMascota {
  id: number;
  nombre: string;
  especie: string;
  raza: string;
  edad: string;
  duenoId?: number;
  duenoNombre?: string;
  vacunas: Vacuna[];
  consultas?: ConsultaMedica[];
}

interface FichaMascotaProps {
  mascota: RegistroMascota;
  esModoVeterinario?: boolean;
  onActualizarConsultas?: (mascotaId: number, nuevasConsultas: ConsultaMedica[]) => void;
}

const mapConsultaApiToUi = (c: ConsultaApi): ConsultaMedica => {
  // Reconstruye las líneas de receta guardadas en "tratamiento"
  const lineasReceta = (c.tratamiento || '')
    .split('\n')
    .filter((l) => l.trim().length > 0)
    .map((linea) => {
      const partes = linea.split(' | ');
      return {
        medicamento: partes[0] || linea,
        dosis: partes[1] || 'Según indicación',
        frecuencia: partes[2] || 'Según indicación médica',
      };
    });

  return {
    id: c.id || Date.now(),
    fecha: c.fechaConsulta ? c.fechaConsulta.split('T')[0] : new Date().toISOString().split('T')[0],
    veterinario: c.observaciones || `Veterinario #${c.veterinarioId}`,
    diagnostico: c.diagnostico,
    receta: lineasReceta,
  };
};

export const FichaMascota: React.FC<FichaMascotaProps> = ({
  mascota,
  esModoVeterinario = false,
  onActualizarConsultas,
}) => {
  const [mostrarModal, setMostrarModal] = useState(false);
  const [mostrarFormVacuna, setMostrarFormVacuna] = useState(false);
  const [cargando, setCargando] = useState(true);

  const [consultas, setConsultas] = useState<ConsultaMedica[]>(mascota.consultas || []);
  const [vacunas, setVacunas] = useState<Vacuna[]>(mascota.vacunas || []);

  // Estados para nueva vacuna
  const [nombreVacuna, setNombreVacuna] = useState('');
  const [loteVacuna, setLoteVacuna] = useState('');
  const [proximaDosis, setProximaDosis] = useState('');
  const [guardandoVacuna, setGuardandoVacuna] = useState(false);

  const cargarHistorialReal = async () => {
    setCargando(true);
    try {
      const [consultasApi, vacunasApi] = await Promise.all([
        historialService.obtenerConsultasPorMascota(mascota.id),
        historialService.obtenerVacunasPorMascota(mascota.id),
      ]);

      setConsultas(consultasApi.map(mapConsultaApiToUi));
      setVacunas(
        vacunasApi.map((v) => ({
          nombre: v.lote ? `${v.nombreVacuna} (Lote: ${v.lote})` : v.nombreVacuna,
          fecha: v.fechaAplicacion,
          estado: 'Al día' as const,
        }))
      );
    } catch (error) {
      console.error('Error al cargar historial clínico desde MySQL (8084):', error);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarHistorialReal();
  }, [mascota.id]);

  const handleGuardarConsulta = async (nuevaConsulta: ConsultaMedica) => {
    const vetActual = authService.getCurrentUser();
    const veterinarioId = vetActual?.id || 1;
    const nombreVet = vetActual?.nombre || nuevaConsulta.veterinario || 'Dr. Veterinario';

    const tratamientoTexto = (nuevaConsulta.receta || [])
      .map((r) => `${r.medicamento} | ${r.dosis} | ${r.frecuencia}`)
      .join('\n');

    try {
      const guardada = await historialService.registrarConsulta({
        mascotaId: mascota.id,
        veterinarioId,
        motivo: 'Consulta Clínica Veterinaria',
        diagnostico: nuevaConsulta.diagnostico,
        tratamiento: tratamientoTexto || 'Sin prescripción farmacológica',
        observaciones: nombreVet,
      });

      const consultaUi = mapConsultaApiToUi(guardada);
      const actualizadas = [consultaUi, ...consultas];
      setConsultas(actualizadas);
      onActualizarConsultas?.(mascota.id, actualizadas);
    } catch (error) {
      console.error('Error al guardar consulta en MySQL (8084):', error);
      alert('No se pudo guardar el diagnóstico en el microservicio de historial clínico (8084).');
    }
  };

  const handleGuardarVacuna = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombreVacuna.trim()) return;

    const vetActual = authService.getCurrentUser();
    setGuardandoVacuna(true);

    try {
      const hoy = new Date().toISOString().split('T')[0];
      const creada = await historialService.registrarVacuna({
        mascotaId: mascota.id,
        veterinarioId: vetActual?.id || 1,
        nombreVacuna: nombreVacuna.trim(),
        lote: loteVacuna.trim() || undefined,
        fechaAplicacion: hoy,
        proximaDosis: proximaDosis || null,
      });

      setVacunas((prev) => [
        {
          nombre: creada.lote ? `${creada.nombreVacuna} (Lote: ${creada.lote})` : creada.nombreVacuna,
          fecha: creada.fechaAplicacion,
          estado: 'Al día',
        },
        ...prev,
      ]);

      setNombreVacuna('');
      setLoteVacuna('');
      setProximaDosis('');
      setMostrarFormVacuna(false);
    } catch (error) {
      console.error('Error al registrar vacuna en MySQL (8084):', error);
      alert('No se pudo registrar la vacuna en MySQL.');
    } finally {
      setGuardandoVacuna(false);
    }
  };

  return (
    <div className="card shadow-sm border-0 p-4 bg-light h-100">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
        <div className="d-flex align-items-center gap-3">
          <span className="fs-1">{mascota.especie === 'Canino' ? '🐶' : '🐱'}</span>
          <div>
            <h4 className="fw-bold mb-0 text-dark">{mascota.nombre}</h4>
            <p className="text-muted small mb-0">
              {mascota.especie} • {mascota.raza} ({mascota.edad})
            </p>
          </div>
        </div>

        {esModoVeterinario && (
          <div className="d-flex gap-2">
            <Button
              variant="outline-success"
              size="sm"
              onClick={() => setMostrarFormVacuna(!mostrarFormVacuna)}
            >
              💉 + Vacuna
            </Button>
            <Button variant="outline-primary" size="sm" onClick={() => setMostrarModal(true)}>
              🩺 + Diagnóstico / Receta
            </Button>
          </div>
        )}
      </div>

      {esModoVeterinario && mostrarFormVacuna && (
        <form onSubmit={handleGuardarVacuna} className="card border-success p-3 mb-3 bg-white shadow-sm">
          <h6 className="fw-bold text-success mb-2">Registrar Nueva Vacuna en Historial</h6>
          <div className="row g-2 align-items-end">
            <div className="col-md-5">
              <label className="form-label small fw-bold mb-1">Nombre Vacuna *</label>
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Ej: Óctuple / Antirrábica"
                value={nombreVacuna}
                onChange={(e) => setNombreVacuna(e.target.value)}
                required
              />
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-bold mb-1">Lote</label>
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Ej: L-2026A"
                value={loteVacuna}
                onChange={(e) => setLoteVacuna(e.target.value)}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-bold mb-1">Próxima Dosis</label>
              <input
                type="date"
                className="form-control form-control-sm"
                value={proximaDosis}
                onChange={(e) => setProximaDosis(e.target.value)}
              />
            </div>
            <div className="col-12 text-end mt-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="me-2"
                onClick={() => setMostrarFormVacuna(false)}
              >
                Cancelar
              </Button>
              <Button type="submit" variant="success" size="sm" disabled={guardandoVacuna}>
                {guardandoVacuna ? 'Guardando...' : 'Guardar Vacuna'}
              </Button>
            </div>
          </div>
        </form>
      )}

      {cargando ? (
        <div className="text-center py-4 text-muted small">Cargando historial médico...</div>
      ) : (
        <>
          <h6 className="fw-bold text-primary mt-2 mb-2">Esquema de Vacunación:</h6>
          {vacunas.length === 0 ? (
            <p className="text-muted small mb-4">No registra vacunas aplicadas en el sistema.</p>
          ) : (
            <ul className="list-group list-group-flush rounded shadow-sm mb-4">
              {vacunas.map((vac, idx) => (
                <ElementoVacuna key={idx} vacuna={vac} />
              ))}
            </ul>
          )}

          <h6 className="fw-bold text-dark mb-2">Historial de Diagnósticos y Recetas Médicas:</h6>
          {consultas.length === 0 ? (
            <p className="text-muted small">No registra atenciones médicas previas.</p>
          ) : (
            consultas.map((cons) => <ConsultaMedicaItem key={cons.id} consulta={cons} />)
          )}
        </>
      )}

      {mostrarModal && (
        <FormularioDiagnosticoReceta
          nombreMascota={mascota.nombre}
          onGuardar={handleGuardarConsulta}
          onCerrar={() => setMostrarModal(false)}
        />
      )}
    </div>
  );
};