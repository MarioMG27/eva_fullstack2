import React, { useState, useEffect } from 'react';
import { EtiquetaEstado } from '../atoms/EtiquetaEstado';
import { Button } from '../atoms/Button';
import { FichaMascota, type RegistroMascota } from './FichaMascota';
import { mascotaService } from '../../services/mascotaService';
import { authService } from '../../services/authService';
import { historialService } from '../../services/historialService';

interface PacienteConDueno {
  mascota: RegistroMascota;
  duenoNombre: string;
  duenoEmail: string;
  duenoTelefono: string;
}

interface BuscadorPacientesProps {
  esModoVeterinario?: boolean;
}

export const BuscadorPacientes: React.FC<BuscadorPacientesProps> = ({
  esModoVeterinario = false,
}) => {
  const [busqueda, setBusqueda] = useState('');
  const [pacientes, setPacientes] = useState<PacienteConDueno[]>([]);
  const [cargando, setCargando] = useState(true);
  const [pacienteSeleccionado, setPacienteSeleccionado] = useState<PacienteConDueno | null>(null);

  const cargarPacientes = async () => {
    setCargando(true);
    try {
      const [mascotasApi, usuariosApi] = await Promise.all([
        mascotaService.obtenerTodas(),
        authService.getUsers().catch(() => []),
      ]);

      const mapaUsuarios = new Map<number, { nombre: string; email: string }>();
      usuariosApi.forEach((u) => {
        if (u.id) {
          mapaUsuarios.set(u.id, { nombre: u.nombre, email: u.email });
        }
      });

      const listaPacientes: PacienteConDueno[] = mascotasApi.map((m) => {
        const dueno = mapaUsuarios.get(m.usuarioId);
        return {
          mascota: {
            id: m.id!,
            nombre: m.nombre,
            especie: m.especie,
            raza: m.raza || 'Mestizo / No especificada',
            edad: m.edad ? `${m.edad} años` : 'No registrada',
            vacunas: [],
          },
          duenoNombre: dueno?.nombre || `Tutor #${m.usuarioId}`,
          duenoEmail: dueno?.email || 'Sin correo registrado',
          duenoTelefono: 'Registrado en sistema',
        };
      });

      setPacientes(listaPacientes);
    } catch (error) {
      console.error('Error al cargar pacientes desde MySQL (8082):', error);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarPacientes();
  }, []);

  const handleAbrirFicha = async (item: PacienteConDueno) => {
    try {
      const vacunasApi = await historialService.obtenerVacunasPorMascota(item.mascota.id);
      const vacunasFormateadas = vacunasApi.map((v) => ({
        nombre: v.nombreVacuna,
        fecha: v.fechaAplicacion,
        estado: 'Al día' as const,
      }));

      setPacienteSeleccionado({
        ...item,
        mascota: {
          ...item.mascota,
          vacunas: vacunasFormateadas,
        },
      });
    } catch {
      setPacienteSeleccionado(item);
    }
  };

  const pacientesFiltrados = pacientes.filter((item) => {
    const termino = busqueda.toLowerCase();
    return (
      item.mascota.nombre.toLowerCase().includes(termino) ||
      item.mascota.especie.toLowerCase().includes(termino) ||
      item.mascota.raza.toLowerCase().includes(termino) ||
      item.duenoNombre.toLowerCase().includes(termino)
    );
  });

  return (
    <div>
      <div className="row align-items-center mb-4 g-3">
        <div className="col-md-6">
          <h4 className="fw-bold mb-0">🐾 Registro General de Pacientes y Mascotas</h4>
          <p className="text-muted small mb-0">
            Búsqueda global de fichas clínicas e historial veterinario.
          </p>
        </div>
        <div className="col-md-6">
          <div className="input-group">
            <span className="input-group-text bg-white border-end-0">🔍</span>
            <input
              type="text"
              className="form-control border-start-0 ps-0"
              placeholder="Buscar por nombre de mascota, dueño, especie o raza..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
            {busqueda && (
              <button
                className="btn btn-outline-secondary"
                type="button"
                onClick={() => setBusqueda('')}
              >
                Limpiar
              </button>
            )}
          </div>
        </div>
      </div>

      {cargando ? (
        <div className="text-center py-4 text-muted">Cargando pacientes desde MySQL...</div>
      ) : (
        <div className="table-responsive mb-4">
          <table className="table table-hover align-middle border shadow-sm">
            <thead className="table-light">
              <tr>
                <th>Mascota / Paciente</th>
                <th>Especie / Raza</th>
                <th>Edad</th>
                <th>Dueño / Tutor</th>
                <th>Contacto Dueño</th>
                <th className="text-end">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {pacientesFiltrados.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-4 text-muted">
                    No se encontraron mascotas o pacientes que coincidan con la búsqueda.
                  </td>
                </tr>
              ) : (
                pacientesFiltrados.map((item) => (
                  <tr key={item.mascota.id}>
                    <td>
                      <strong className="fs-6">{item.mascota.nombre}</strong>
                    </td>
                    <td>
                      <EtiquetaEstado
                        texto={item.mascota.especie}
                        variante={item.mascota.especie === 'Canino' ? 'primary' : 'info'}
                        className="me-2"
                      />
                      <span className="small text-secondary">{item.mascota.raza}</span>
                    </td>
                    <td>{item.mascota.edad}</td>
                    <td>
                      <strong className="text-dark">{item.duenoNombre}</strong>
                    </td>
                    <td className="small text-muted">
                      <div>{item.duenoEmail}</div>
                      <div>{item.duenoTelefono}</div>
                    </td>
                    <td className="text-end">
                      <Button
                        variant="outline-primary"
                        size="sm"
                        onClick={() => handleAbrirFicha(item)}
                      >
                        📋 Ver Ficha Clínica
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {pacienteSeleccionado && (
        <div
          className="modal fade show d-block"
          tabIndex={-1}
          style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
        >
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content shadow-lg border-0">
              <div className="modal-header bg-dark text-white">
                <h5 className="modal-title fw-bold">
                  📋 Ficha Clínica: {pacienteSeleccionado.mascota.nombre} (Tutor: {pacienteSeleccionado.duenoNombre})
                </h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setPacienteSeleccionado(null)}
                ></button>
              </div>
              <div className="modal-body p-4">
                <FichaMascota
                  mascota={pacienteSeleccionado.mascota}
                  esModoVeterinario={esModoVeterinario}
                />
              </div>
              <div className="modal-footer">
                <Button variant="secondary" onClick={() => setPacienteSeleccionado(null)}>
                  Cerrar
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};