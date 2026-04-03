import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useLogin, useRegister } from "@workspace/api-client-react";

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const loginMutation = useLogin();
  const registerMutation = useRegister();

  useEffect(() => {
    const storedToken = localStorage.getItem("c_learn_token");
    const storedUser = localStorage.getItem("c_learn_user");
    if (storedToken && storedUser) {
      try {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      } catch {
        localStorage.removeItem("c_learn_token");
        localStorage.removeItem("c_learn_user");
      }
    }
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const result = await loginMutation.mutateAsync({ data: { email, password } });
    const { token: newToken, user: newUser } = result as { token: string; user: User };
    localStorage.setItem("c_learn_token", newToken);
    localStorage.setItem("c_learn_user", JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
    queryClient.clear();
  }, [loginMutation, queryClient]);

  const register = useCallback(async (name: string, email: string, password: string) => {
    const result = await registerMutation.mutateAsync({ data: { name, email, password } });
    const { token: newToken, user: newUser } = result as { token: string; user: User };
    localStorage.setItem("c_learn_token", newToken);
    localStorage.setItem("c_learn_user", JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
    queryClient.clear();
  }, [registerMutation, queryClient]);

  const logout = useCallback(() => {
    localStorage.removeItem("c_learn_token");
    localStorage.removeItem("c_learn_user");
    setToken(null);
    setUser(null);
    queryClient.clear();
  }, [queryClient]);

  return (
    <AuthContext.Provider value={{
      user,
      token,
      isAuthenticated: !!token && !!user,
      isAdmin: user?.role === "admin",
      login,
      register,
      logout,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
