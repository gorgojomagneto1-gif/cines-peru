"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { account } from "@/lib/appwrite";

export default function AuthButton({ onUserChange }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    checkSession();
  }, []);

  async function checkSession() {
    try {
      const currentUser = await account.get();
      setUser(currentUser);
      onUserChange?.(currentUser);
    } catch (error) {
      setUser(null);
      onUserChange?.(null);
    } finally {
      setLoading(false);
    }
  }

  async function handleLogin() {
    const success = `${window.location.origin}/auth/success`;
    const failure = `${window.location.origin}/auth/failure`;

    account.createOAuth2Session("google", success, failure);
  }

  async function handleLogout() {
    try {
      await account.deleteSession("current");
      setUser(null);
      onUserChange?.(null);
      setMenuOpen(false);
    } catch (error) {
      console.error("Error logging out:", error);
    }
  }

  if (loading) {
    return (
      <div className="w-8 h-8 bg-zinc-800 rounded-full animate-pulse"></div>
    );
  }

  if (user) {
    return (
      <div className="relative">
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="flex items-center gap-2 bg-zinc-800 hover:bg-zinc-700 px-3 py-2 rounded-xl transition-colors"
        >
          <div className="w-6 h-6 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-xs font-bold text-white">
            {user.name?.charAt(0) || user.email?.charAt(0) || "U"}
          </div>
          <span className="text-white text-sm hidden sm:block max-w-[100px] truncate">
            {user.name || user.email}
          </span>
        </button>

        {menuOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)}></div>
            <div className="absolute right-0 top-full mt-2 w-48 bg-zinc-800 border border-zinc-700 rounded-xl shadow-xl z-50 overflow-hidden">
              <div className="p-3 border-b border-zinc-700">
                <p className="text-white text-sm font-medium truncate">{user.name}</p>
                <p className="text-zinc-400 text-xs truncate">{user.email}</p>
              </div>
              
              <div className="p-2">
                <Link
                  href="/mis-planes"
                  onClick={() => setMenuOpen(false)}
                  className="w-full flex items-center gap-2 px-3 py-2 text-purple-400 text-sm hover:bg-zinc-700 rounded-lg transition-colors"
                >
                  <span>📅</span>
                  <span>Mis Planes</span>
                </Link>
                
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-3 py-2 text-red-400 text-sm hover:bg-zinc-700 rounded-lg transition-colors"
                >
                  <span>🚪</span>
                  <span>Cerrar sesión</span>
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <button
      onClick={handleLogin}
      className="flex items-center gap-2 bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90 px-4 py-2 rounded-xl transition-opacity"
    >
      <svg className="w-4 h-4 text-white" viewBox="0 0 24 24">
        <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
        <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
        <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
        <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
      </svg>
      <span className="text-white text-sm font-medium">Conectar</span>
    </button>
  );
}
