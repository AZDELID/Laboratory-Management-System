import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import type { UserRole, SessionUser } from '../data/mockData';

const SESSION_KEY = 'currentUser';

/**
 * Recupera la sesión del usuario y redirige al login si el rol no coincide.
 * Devuelve null mientras la sesión aún no se ha verificado.
 */
export function useAuthGuard(requiredRole: UserRole): SessionUser | null {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState<SessionUser | null>(null);

  useEffect(() => {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) {
      navigate('/');
      return;
    }

    let user: SessionUser;
    try {
      user = JSON.parse(raw) as SessionUser;
    } catch {
      localStorage.removeItem(SESSION_KEY);
      navigate('/');
      return;
    }

    if (user.role !== requiredRole) {
      navigate('/');
      return;
    }

    setCurrentUser(user);
  }, [navigate, requiredRole]);

  return currentUser;
}

export function logout(navigateFn: (path: string) => void): void {
  localStorage.removeItem(SESSION_KEY);
  navigateFn('/');
}
