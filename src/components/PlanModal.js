"use client";

import { useState } from "react";
import { crearPlan } from "@/lib/appwrite";

// Hora sugerida según género
const horasPorGenero = {
  "Terror": { hour: 21, minute: 0 },
  "Thriller": { hour: 21, minute: 0 },
  "Suspenso": { hour: 21, minute: 0 },
  "Acción": { hour: 19, minute: 30 },
  "Drama": { hour: 19, minute: 0 },
  "Comedia": { hour: 18, minute: 30 },
  "Romance": { hour: 20, minute: 0 },
  "Familiar": { hour: 17, minute: 0 },
  "Infantil": { hour: 16, minute: 0 },
  "Animación": { hour: 17, minute: 0 },
  "Fantasía": { hour: 18, minute: 0 },
  "Anime": { hour: 19, minute: 0 },
  "default": { hour: 19, minute: 0 }
};

// Generar archivo ICS para cualquier calendario
function generateICS(movie, startDate, endDate) {
  const formatICSDate = (date) => {
    return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  };
  
  const uid = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}@cinesperu`;
  
  const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Cines Peru//Movie Plan//ES
CALSCALE:GREGORIAN
METHOD:PUBLISH
BEGIN:VEVENT
UID:${uid}
DTSTAMP:${formatICSDate(new Date())}
DTSTART:${formatICSDate(startDate)}
DTEND:${formatICSDate(endDate)}
SUMMARY:🎬 Ver: ${movie.title}
DESCRIPTION:Género: ${movie.genre}\\nDuración: ${movie.duration} min\\nCine: ${movie.cine}\\n\\n🎫 Creado desde Cines Perú
LOCATION:${movie.cine} - Lima
BEGIN:VALARM
TRIGGER:-P1D
ACTION:DISPLAY
DESCRIPTION:Mañana: ${movie.title}
END:VALARM
BEGIN:VALARM
TRIGGER:-PT2H
ACTION:DISPLAY
DESCRIPTION:En 2 horas: ${movie.title}
END:VALARM
END:VEVENT
END:VCALENDAR`;

  return icsContent;
}

function downloadICS(content, filename) {
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function getHoraSugerida(genre) {
  return horasPorGenero[genre] || horasPorGenero["default"];
}

function getFechaPreset(preset) {
  const now = new Date();
  const date = new Date(now);
  
  switch (preset) {
    case "hoy":
      break;
    case "mañana":
      date.setDate(date.getDate() + 1);
      break;
    case "finde":
      const dayOfWeek = date.getDay();
      const daysUntilSaturday = dayOfWeek === 0 ? 6 : (6 - dayOfWeek);
      date.setDate(date.getDate() + daysUntilSaturday);
      break;
    case "semana":
      date.setDate(date.getDate() + 7);
      break;
    default:
      break;
  }
  
  return date;
}

export default function PlanModal({ pelicula, isOpen, onClose, user }) {
  const [preset, setPreset] = useState("finde");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  if (!isOpen || !pelicula) return null;

  const horaSugerida = getHoraSugerida(pelicula.genre);
  const fechaBase = getFechaPreset(preset);
  fechaBase.setHours(horaSugerida.hour, horaSugerida.minute, 0, 0);

  const fechaFin = new Date(fechaBase);
  fechaFin.setMinutes(fechaFin.getMinutes() + (pelicula.duration_minutes || 120) + 20); // +20 min buffer

  const formatFecha = (date) => {
    return date.toLocaleDateString("es-PE", { weekday: "long", day: "numeric", month: "long" });
  };

  const formatHora = (date) => {
    return date.toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" });
  };

  async function handleGuardarPlan() {
    if (!user) {
      setError("Inicia sesión para guardar planes");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const planData = {
        userId: user.$id,
        pelicula: pelicula.title,
        cine: pelicula.cine,
        genero: pelicula.genre || "Sin clasificar",
        duracion: pelicula.duration_minutes || 120,
        posterUrl: pelicula.poster_url || "https://placehold.co/400x600",
        fechaPlan: fechaBase.toISOString(),
        fechaFin: fechaFin.toISOString(),
        preset: preset
      };

      const response = await crearPlan(planData);

      if (response.ok) {
        setResult({ saved: true });
      } else {
        setError(response.error);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose}></div>
      
      {/* Modal */}
      <div className="relative bg-zinc-900 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-zinc-800">
        {/* Close button */}
        <button onClick={onClose} className="absolute top-4 right-4 text-zinc-500 hover:text-white transition-colors">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {result ? (
          // Success state
          <div className="text-center py-4">
            <div className="text-5xl mb-4">✅</div>
            <h3 className="text-xl font-bold text-white mb-2">¡Plan guardado!</h3>
            <p className="text-zinc-400 mb-6">Tu plan de salida fue guardado en tu cuenta</p>
            <button 
              onClick={() => { setResult(null); onClose(); }}
              className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-2.5 rounded-xl font-medium hover:opacity-90 transition-opacity"
            >
              Cerrar
            </button>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="mb-6">
              <h3 className="text-xl font-bold text-white mb-1">🗓️ Guardar plan de salida</h3>
              <p className="text-zinc-400 text-sm">{pelicula.title}</p>
            </div>

            {!user && (
              <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-3 mb-4">
                <p className="text-amber-400 text-sm">⚠️ Inicia sesión para guardar planes</p>
              </div>
            )}

            {/* Presets */}
            <div className="mb-6">
              <p className="text-zinc-400 text-sm mb-3">¿Cuándo quieres ir?</p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: "hoy", label: "Hoy", icon: "📅" },
                  { id: "mañana", label: "Mañana", icon: "🌅" },
                  { id: "finde", label: "Este finde", icon: "🎉" },
                  { id: "semana", label: "Próxima semana", icon: "📆" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => setPreset(opt.id)}
                    className={`p-3 rounded-xl text-left transition-all ${
                      preset === opt.id
                        ? "bg-gradient-to-r from-purple-500/20 to-pink-500/20 border-2 border-purple-500"
                        : "bg-zinc-800 border-2 border-transparent hover:border-zinc-700"
                    }`}
                  >
                    <span className="text-lg mr-2">{opt.icon}</span>
                    <span className={preset === opt.id ? "text-white font-medium" : "text-zinc-400"}>{opt.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Preview */}
            <div className="bg-zinc-800/50 rounded-xl p-4 mb-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center">
                  <span className="text-xl">🎬</span>
                </div>
                <div>
                  <p className="text-white font-medium capitalize">{formatFecha(fechaBase)}</p>
                  <p className="text-zinc-400 text-sm">
                    {formatHora(fechaBase)} – {formatHora(fechaFin)}
                  </p>
                </div>
              </div>
              <div className="text-xs text-zinc-500">
                Hora sugerida para {pelicula.genre} • Incluye 20 min extra
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-3 mb-4">
                <p className="text-red-400 text-sm">{error}</p>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3">
              <button
                onClick={handleGuardarPlan}
                disabled={loading || !user}
                className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white py-3 rounded-xl font-medium hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Guardando...
                  </>
                ) : (
                  <>
                    <span>📅</span>
                    Guardar Plan
                  </>
                )}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
