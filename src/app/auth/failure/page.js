"use client";

import Link from "next/link";

export default function AuthFailure() {
  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
      <div className="text-center">
        <div className="text-6xl mb-4">❌</div>
        <h1 className="text-2xl font-bold text-white mb-2">Error de conexión</h1>
        <p className="text-zinc-400 mb-6">No se pudo conectar con Google Calendar</p>
        <Link 
          href="/peliculas"
          className="inline-block bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-3 rounded-xl font-medium hover:opacity-90 transition-opacity"
        >
          Volver a la cartelera
        </Link>
      </div>
    </div>
  );
}
