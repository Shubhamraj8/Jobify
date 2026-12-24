"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api, useFetch, USER } from "@/lib/api";
import { Application, User } from "@/lib/types";

interface Auth {
  user: User | null;
  loading: boolean;
  applications?: Application[];
  signIn: (token: string) => Promise<void>;
  signOut: () => void;
  refresh: () => Promise<void>;
  reloadApplications: () => void;
}

const AuthContext = createContext<Auth | null>(null);

export const useAuth = () => useContext(AuthContext)!;

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  // the user id keeps one person's applications from showing for the next person who signs in
  const { data: applications, reload: reloadApplications } = useFetch<Application[]>(
    user?.role === "jobseeker" ? `${USER}/application/all?user=${user.user_id}` : null
  );

  const refresh = useCallback(async () => {
    setUser(await api<User>(`${USER}/me`));
  }, []);

  useEffect(() => {
    // a failed load just shows the signed-out view, the token is kept so a reload can recover
    const load = localStorage.getItem("token") ? refresh().catch(() => {}) : Promise.resolve();
    load.finally(() => setLoading(false));
  }, [refresh]);

  const signIn = async (token: string) => {
    localStorage.setItem("token", token);
    await refresh();
  };

  const signOut = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, applications, signIn, signOut, refresh, reloadApplications }}>
      {children}
    </AuthContext.Provider>
  );
}
