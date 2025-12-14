"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { account, obtenerPlanes, eliminarPlan } from "@/lib/appwrite";

export default function MisPlanesPage() {
  const [user, setUser] = useState(null);
  const [planes, setPlanes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    checkUserAndLoadPlanes();
  }, []);

  async function checkUserAndLoadPlanes() {
    try {
      const currentUser = await account.get();
      setUser(currentUser);
      
      const response = await obtenerPlanes(currentUser.$id);
      if (response.ok) {
        setPlanes(response.data);
      }
    } catch (error) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }

  async function handleEliminar(planId) {
    setDeleting(planId);
    const response = await eliminarPlan(planId);
    if (response.ok) {
      setPlanes(planes.filter(p => p.$id !== planId));
    }
    setDeleting(null);
  }

  const formatFecha = (fechaISO) => {
    const date = new Date(fechaISO);
    return date.toLocaleDateString("es-PE", { 
      weekday: "long", 
      day: "numeric", 
      month: "long",
      year: "numeric"
    });
  };

  const formatHora = (fechaISO) => {
    const date = new Date(fechaISO);
    return date.toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" });
  };

  const isPasado = (fechaISO) => {
    return new Date(fechaISO) < new Date();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="text-6xl mb-4">🔒</div>
          <h1 className="text-2xl font-bold text-white mb-2">Inicia sesión</h1>
          <p className="text-zinc-400 mb-6">Necesitas iniciar sesión para ver tus planes</p>
          <Link 
            href="/peliculas"
            className="inline-block bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-3 rounded-xl font-medium hover:opacity-90"
          >
            Ir a la cartelera
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-zinc-950/80 backdrop-blur-xl border-b border-zinc-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/peliculas" className="flex items-center gap-3 group">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/25">
                <span className="text-xl">🎬</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">Mis Planes</h1>
                <p className="text-[10px] text-zinc-500 -mt-0.5">Tus salidas al cine</p>
              </div>
            </Link>
            
            <Link 
              href="/peliculas"
              className="text-zinc-400 hover:text-white text-sm flex items-center gap-2 transition-colors"
            >
              <span>←</span>
              <span>Volver a cartelera</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-white mb-2">
            Hola, {user.name?.split(" ")[0] || "cinéfilo"} 👋
          </h2>
          <p className="text-zinc-400">
            {planes.length > 0 
              ? `Tienes ${planes.length} plan${planes.length > 1 ? "es" : ""} guardado${planes.length > 1 ? "s" : ""}`
              : "Aún no tienes planes guardados"
            }
          </p>
        </div>

        {planes.length > 0 ? (
          <div className="grid gap-4">
            {planes.map((plan) => (
              <div 
                key={plan.$id}
                className={`bg-zinc-900 border rounded-2xl p-4 sm:p-6 flex flex-col sm:flex-row gap-4 transition-all ${
                  isPasado(plan.fechaPlan) 
                    ? "border-zinc-800 opacity-60" 
                    : "border-zinc-800 hover:border-purple-500/50"
                }`}
              >
                {/* Poster */}
                <div className="w-full sm:w-24 h-36 sm:h-36 flex-shrink-0 rounded-xl overflow-hidden bg-zinc-800">
                  <img 
                    src={plan.posterUrl || "https://placehold.co/400x600/1a1a2e/ffffff?text=🎬"} 
                    alt={plan.pelicula}
                    className="w-full h-full object-cover"
                    onError={(e) => e.target.src = "https://placehold.co/400x600/1a1a2e/ffffff?text=🎬"}
                  />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="text-lg font-bold text-white truncate">{plan.pelicula}</h3>
                    {isPasado(plan.fechaPlan) && (
                      <span className="flex-shrink-0 bg-zinc-700 text-zinc-300 px-2 py-0.5 rounded text-xs">
                        Pasado
                      </span>
                    )}
                  </div>
                  
                  <div className="space-y-1 mb-4">
                    <p className="text-purple-400 font-medium capitalize">
                      📅 {formatFecha(plan.fechaPlan)}
                    </p>
                    <p className="text-zinc-400 text-sm">
                      🕐 {formatHora(plan.fechaPlan)} – {formatHora(plan.fechaFin)}
                    </p>
                    <p className="text-zinc-500 text-sm">
                      📍 {plan.cine} • {plan.genero}
                    </p>
                  </div>

                  <button
                    onClick={() => handleEliminar(plan.$id)}
                    disabled={deleting === plan.$id}
                    className="text-red-400 hover:text-red-300 text-sm flex items-center gap-1.5 transition-colors disabled:opacity-50"
                  >
                    {deleting === plan.$id ? (
                      <div className="w-4 h-4 border-2 border-red-400 border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                      <span>🗑️</span>
                    )}
                    <span>Eliminar plan</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">📅</div>
            <h3 className="text-xl font-semibold text-white mb-2">Sin planes aún</h3>
            <p className="text-zinc-500 mb-6">Explora la cartelera y guarda tus próximas salidas al cine</p>
            <Link 
              href="/peliculas"
              className="inline-block bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-3 rounded-xl font-medium hover:opacity-90"
            >
              Ver cartelera
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
