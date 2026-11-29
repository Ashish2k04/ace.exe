import { createContext, useState, useEffect } from "react";
import type { ReactNode } from "react";

type AuthContextType = {
  user: { email: string } | null;
  setUser: React.Dispatch<React.SetStateAction<{ email: string } | null>>;
  loading: boolean;
  setLoading: React.Dispatch<React.SetStateAction<boolean>>;
};

export const AuthContext = createContext<AuthContextType | null>(null);

export function AuthContextProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<{ email: string } | null>(() => {
    try {
      const stored = localStorage.getItem("ace_auth_user");
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem("ace_auth_user", JSON.stringify(user));
      } else {
        localStorage.removeItem("ace_auth_user");
      }
    } catch {
      // Ignore localStorage errors
    }
  }, [user]);

  return (
    <AuthContext.Provider value={{ user, setUser, loading, setLoading }}>
      {children}
    </AuthContext.Provider>
  );
}
