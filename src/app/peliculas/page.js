"use client";

import { useState } from "react";
import Link from "next/link";
import AuthButton from "@/components/AuthButton";
import PlanModal from "@/components/PlanModal";

import cineplanetData from "../../../datos cines/cineplanet_complete.json";
import cinemarkData from "../../../datos cines/movies_cinemark_ultra.json";
import cinepolisData from "../../../datos cines/cinepolis_complete.json";

// Mapeo de películas a posters alternativos
const tmdbPosters = {
    "avatar: fuego y cenizas": "https://static.cinepolis.com/img/peliculas/51664/1/1/51664.jpg",
  "chao": "https://cdn.somoskudasai.com/image/da8d662cb67c2da6d0bac89fe555b61c/765x1080/chao-tsr-tate-rgb.jpg",
  "el descenso": "https://m.media-amazon.com/images/M/MV5BMjA5NzQ1NTgwNV5BMl5BanBnXkFtZTcwNjUxMzUzMw@@._V1_FMjpg_UX1000_.jpg",
  "megadeth: behind the mask": "https://m.media-amazon.com/images/M/MV5BNmU4MzUxODQtZWM0MC00MWM5LWFmYjctN2Y3ZThlNDcxYWUzXkEyXkFqcGc@._V1_.jpg",
  "millenium actress": "https://m.media-amazon.com/images/M/MV5BZjcwZDFlMTgtN2Q1Ny00MTgxLTk5OGItNTllMDg3MjE0NjZlXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg",
  "moon mi amigo el panda": "https://m.media-amazon.com/images/M/MV5BYzdjYzliMjAtNTIxMC00YTZhLTk2M2MtZjEwMWIwYWY0YTQzXkEyXkFqcGc@._V1_.jpg",
  "sirat: trance en el desierto": "https://m.media-amazon.com/images/M/MV5BN2FlZGY5NGQtYjI4MC00MzgzLWFmMWMtMjhlNmZjYWRlOWIxXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg",
  "hamnet": "https://m.media-amazon.com/images/M/MV5BMDQ5ZmY0OWYtOTYzZi00Mzg5LWE3N2EtMjYwZTAzZmJhYjkyXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg",
  "hoppers: operación castor": "https://m.media-amazon.com/images/M/MV5BZTI4YzAxNjUtM2ZhZS00MmFkLWI1YTYtZGViNWM5MzA1NDQxXkEyXkFqcGc@._V1_.jpg",
  "hoppers": "https://m.media-amazon.com/images/M/MV5BZTI4YzAxNjUtM2ZhZS00MmFkLWI1YTYtZGViNWM5MzA1NDQxXkEyXkFqcGc@._V1_.jpg",
  "la empleada": "https://m.media-amazon.com/images/M/MV5BYjBlYjUxMjItOTA3NS00ZDdjLThkMjktODg5OWZiZDMyODA4XkEyXkFqcGc@._V1_.jpg",
  "mortal kombat 2": "https://media-cache.cinematerial.com/p/500x/qmeggh5p/mortal-kombat-ii-movie-poster.jpg",
  "monarcas el gran viaje": "https://sacnkprodpecms.blob.core.windows.net/content/posters/HO00008442.jpg"
};

function getPosterUrl(title, originalUrl, cine) {
  // Normalizar título para búsqueda
  const key = title.toLowerCase().replace(/\[.*\]/g, '').trim();
  
  // Buscar coincidencia exacta o parcial en el mapeo
  for (const [name, url] of Object.entries(tmdbPosters)) {
    if (key === name || key.includes(name) || name.includes(key)) {
      return url;
    }
  }
  
  // Si no hay mapeo, usar la URL original
  return originalUrl;
}

function normalizarGenero(genre) {
  if (!genre) return "Sin clasificar";
  const g = genre.toLowerCase().trim();
  const map = {
    "acción": "Acción", "accion": "Acción",
    "animación": "Animación", "animacion": "Animación",
    "drama": "Drama", "comedia": "Comedia",
    "terror": "Terror", "romance": "Romance",
    "fantasía": "Fantasía", "fantasia": "Fantasía",
    "infantil": "Infantil", "familiar": "Familiar",
    "anime": "Anime", "thriller": "Thriller",
    "suspenso": "Suspenso", "documental": "Documental",
    "musical": "Musical", "concierto": "Concierto",
    "ficción": "Ciencia Ficción", "ficcion": "Ciencia Ficción",
    "sin clasificar": "Sin clasificar"
  };
  return map[g] || genre.charAt(0).toUpperCase() + genre.slice(1).toLowerCase();
}

function normalizarPeliculas() {
  const peliculas = [];
  
  cineplanetData.movies.forEach(m => {
    peliculas.push({
      id: m.id, title: m.title, synopsis: m.synopsis, genre: normalizarGenero(m.genre),
      duration_minutes: m.duration_minutes, rating: m.rating,
      poster_url: getPosterUrl(m.title, m.poster_url, "Cineplanet"),
      trailer_url: m.trailer_url, formats: m.formats || [], languages: m.languages || [],
      is_new_release: m.is_new_release, is_pre_sale: m.is_pre_sale,
      cinemas_showing: m.cinemas_showing, cine: "Cineplanet"
    });
  });
  
  cinemarkData.movies.forEach(m => {
    peliculas.push({
      id: m.id, title: m.title, synopsis: null, genre: normalizarGenero(null),
      duration_minutes: parseInt(m.duration?.replace(/\D/g, '')) || 0, rating: m.originalRating,
      poster_url: m.src, trailer_url: null, formats: m.formats?.map(f => f.name) || [],
      languages: m.languages?.map(l => l.name) || [], is_new_release: m.premiere,
      is_pre_sale: m.status === "PRESALE", cinemas_showing: 0, cine: "Cinemark"
    });
  });
  
  cinepolisData.movies.forEach(m => {
    peliculas.push({
      id: m.movie_id || m.slug, title: m.title, synopsis: null, genre: normalizarGenero(m.genre),
      duration_minutes: m.duration_minutes || 0, rating: m.rating, poster_url: m.poster_url,
      trailer_url: null, formats: [], languages: [], is_new_release: false,
      is_pre_sale: m.is_presale || false, cinemas_showing: m.cinemas_count || 0, cine: "Cinepolis"
    });
  });
  
  return peliculas;
}

const peliculasData = normalizarPeliculas();

const cineColors = {
  Cineplanet: { badge: "bg-red-500", text: "text-red-400", btn: "from-red-600 to-red-800" },
  Cinemark: { badge: "bg-blue-500", text: "text-blue-400", btn: "from-blue-600 to-blue-800" },
  Cinepolis: { badge: "bg-amber-500", text: "text-amber-400", btn: "from-amber-500 to-amber-700" }
};

function MovieCard({ pelicula, onPlanClick, user }) {
  const [imgError, setImgError] = useState(false);
  const colors = cineColors[pelicula.cine] || cineColors.Cineplanet;

  return (
    <div className="group relative rounded-2xl overflow-hidden bg-gradient-to-b from-zinc-800 to-zinc-900 shadow-xl hover:shadow-2xl hover:shadow-purple-500/20 transition-all duration-500 hover:-translate-y-2">
      <div className="relative aspect-[2/3] overflow-hidden">
        <img
          src={imgError ? "https://placehold.co/400x600/1a1a2e/ffffff?text=🎬" : pelicula.poster_url}
          alt={pelicula.title}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          onError={() => setImgError(true)}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />
        
        <div className={`absolute top-3 left-3 ${colors.badge} px-3 py-1 rounded-full text-xs font-bold text-white shadow-lg`}>
          {pelicula.cine}
        </div>
        
        <div className="absolute top-3 right-3 bg-black/80 backdrop-blur-sm px-2.5 py-1 rounded-lg text-xs font-bold text-white border border-white/20">
          {pelicula.rating}
        </div>

        <div className="absolute top-12 left-3 flex flex-col gap-1.5">
          {pelicula.is_new_release && (
            <span className="bg-emerald-500 px-2.5 py-1 rounded-full text-[10px] font-bold text-white shadow-lg animate-pulse">
              ESTRENO
            </span>
          )}
          {pelicula.is_pre_sale && (
            <span className="bg-violet-500 px-2.5 py-1 rounded-full text-[10px] font-bold text-white shadow-lg">
              PREVENTA
            </span>
          )}
        </div>

        {pelicula.trailer_url && (
          <a href={pelicula.trailer_url} target="_blank" rel="noopener noreferrer"
            className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">
            <div className="w-16 h-16 bg-white/90 rounded-full flex items-center justify-center shadow-2xl transform scale-75 group-hover:scale-100 transition-transform duration-300">
              <div className="w-0 h-0 border-l-[20px] border-l-zinc-900 border-y-[12px] border-y-transparent ml-1"></div>
            </div>
          </a>
        )}

        <div className="absolute bottom-0 left-0 right-0 p-4">
          <h3 className="text-white font-bold text-lg leading-tight line-clamp-2 drop-shadow-lg">{pelicula.title}</h3>
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            <span className={`${colors.text} text-xs font-medium bg-white/10 backdrop-blur-sm px-2 py-0.5 rounded-full`}>{pelicula.genre}</span>
            {pelicula.duration_minutes > 0 && (
              <span className="text-zinc-300 text-xs bg-white/10 backdrop-blur-sm px-2 py-0.5 rounded-full">{pelicula.duration_minutes} min</span>
            )}
          </div>
        </div>
      </div>

      <div className="p-4 pt-3">
        {pelicula.formats.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {pelicula.formats.slice(0, 4).map((format) => (
              <span key={format} className="bg-zinc-700/50 text-zinc-300 px-2 py-0.5 rounded text-[10px] font-medium uppercase tracking-wide">{format}</span>
            ))}
          </div>
        )}
        {pelicula.synopsis && <p className="text-zinc-400 text-xs line-clamp-2 leading-relaxed">{pelicula.synopsis}</p>}
        
        {/* Botón guardar plan */}
        <button
          onClick={() => onPlanClick(pelicula)}
          className={`w-full mt-3 py-2 rounded-lg text-xs font-medium transition-all flex items-center justify-center gap-1.5 ${
            user
              ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:opacity-90"
              : "bg-zinc-700/50 text-zinc-400 hover:bg-zinc-700"
          }`}
        >
          <span>📅</span>
          <span>Guardar plan</span>
        </button>

        {pelicula.cinemas_showing > 0 && (
          <div className="mt-3 pt-3 border-t border-zinc-700/50 flex items-center gap-1.5">
            <span className="text-zinc-500 text-xs">Disponible en</span>
            <span className="text-zinc-300 text-xs font-semibold">{pelicula.cinemas_showing} cines</span>
          </div>
        )}
      </div>
    </div>
  );
}

export default function PeliculasPage() {
  const [peliculas] = useState(peliculasData);
  const [filtroGenero, setFiltroGenero] = useState("todos");
  const [filtroCine, setFiltroCine] = useState("todos");
  const [busqueda, setBusqueda] = useState("");
  const [user, setUser] = useState(null);
  const [planModal, setPlanModal] = useState({ isOpen: false, pelicula: null });

  const generos = [...new Set(peliculas.map(p => p.genre))].sort();
  const cines = [...new Set(peliculas.map(p => p.cine))];

  const peliculasFiltradas = peliculas.filter(pelicula => {
    if (filtroGenero !== "todos" && pelicula.genre !== filtroGenero) return false;
    if (filtroCine !== "todos" && pelicula.cine !== filtroCine) return false;
    if (busqueda && !pelicula.title.toLowerCase().includes(busqueda.toLowerCase())) return false;
    return true;
  });

  const stats = { total: peliculas.length, estrenos: peliculas.filter(p => p.is_new_release).length, preventas: peliculas.filter(p => p.is_pre_sale).length };

  return (
    <div className="min-h-screen bg-zinc-950">
      <header className="sticky top-0 z-50 bg-zinc-950/80 backdrop-blur-xl border-b border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/25">
                <span className="text-xl">🎬</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">Cines Perú</h1>
                <p className="text-[10px] text-zinc-500 -mt-0.5">Todas las películas en un solo lugar</p>
              </div>
            </Link>
            <div className="hidden sm:flex items-center gap-4 text-xs">
              <div className="text-center"><div className="text-white font-bold text-lg">{stats.total}</div><div className="text-zinc-500">Películas</div></div>
              <div className="w-px h-8 bg-zinc-800"></div>
              <div className="text-center"><div className="text-emerald-400 font-bold text-lg">{stats.estrenos}</div><div className="text-zinc-500">Estrenos</div></div>
              <div className="w-px h-8 bg-zinc-800"></div>
              <div className="text-center"><div className="text-violet-400 font-bold text-lg">{stats.preventas}</div><div className="text-zinc-500">Preventas</div></div>
              <div className="w-px h-8 bg-zinc-800"></div>
              <AuthButton onUserChange={setUser} />
            </div>
            <div className="sm:hidden">
              <AuthButton onUserChange={setUser} />
            </div>
          </div>
        </div>
      </header>

      <div className="relative overflow-hidden bg-gradient-to-b from-purple-900/20 to-zinc-950 py-12 sm:py-16">
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-5xl font-black text-white mb-4">
            Cartelera de <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-red-400 bg-clip-text text-transparent">Cines</span>
          </h2>
          <p className="text-zinc-400 max-w-2xl mx-auto">Encuentra todas las películas de Cineplanet, Cinemark y Cinepolis en un solo lugar</p>
        </div>
      </div>

      <div className="sticky top-16 z-40 bg-zinc-950/95 backdrop-blur-xl border-b border-zinc-800 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <input type="text" placeholder="Buscar película..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-4 pr-4 py-2.5 text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all" />
            </div>
            <select value={filtroGenero} onChange={(e) => setFiltroGenero(e.target.value)}
              className="bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 cursor-pointer min-w-[160px]">
              <option value="todos">Todos los géneros</option>
              {generos.map(g => <option key={g} value={g}>{g}</option>)}
            </select>
            <div className="flex gap-2 flex-wrap">
              <button onClick={() => setFiltroCine("todos")}
                className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${filtroCine === "todos" ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg" : "bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800"}`}>
                Todos
              </button>
              {cines.map(c => (
                <button key={c} onClick={() => setFiltroCine(c)}
                  className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${filtroCine === c ? `bg-gradient-to-r ${cineColors[c].btn} text-white shadow-lg` : "bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800"}`}>
                  {c}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <p className="text-zinc-400">Mostrando <span className="text-white font-semibold">{peliculasFiltradas.length}</span> películas</p>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        {peliculasFiltradas.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6">
            {peliculasFiltradas.map(pelicula => (
              <MovieCard 
                key={pelicula.id + pelicula.cine} 
                pelicula={pelicula} 
                user={user}
                onPlanClick={(p) => setPlanModal({ isOpen: true, pelicula: p })}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🎬</div>
            <h3 className="text-xl font-semibold text-white mb-2">No se encontraron películas</h3>
            <p className="text-zinc-500">Intenta con otros filtros</p>
          </div>
        )}
      </main>

      {/* Modal para guardar plan */}
      <PlanModal
        isOpen={planModal.isOpen}
        pelicula={planModal.pelicula}
        user={user}
        onClose={() => setPlanModal({ isOpen: false, pelicula: null })}
      />

      <footer className="border-t border-zinc-800 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-zinc-500 text-sm">Cines Perú © 2025 — Datos de Cineplanet, Cinemark y Cinepolis</p>
        </div>
      </footer>
    </div>
  );
}
