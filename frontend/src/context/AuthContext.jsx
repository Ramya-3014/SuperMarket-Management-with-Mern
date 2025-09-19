// frontend/src/context/AuthContext.jsx  (important parts)
import React, { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const name = localStorage.getItem("name");
    const role = localStorage.getItem("role");
    return name ? { name, role } : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem("token") || null);

  const login = ({ token: t, name, role, user: userObj }) => {
    if (t) {
      localStorage.setItem("token", t);
      setToken(t);
    }
    if (name) localStorage.setItem("name", name);
    if (role) localStorage.setItem("role", role);
    setUser({ name: name || userObj?.name, role: role || userObj?.role, ...userObj });
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("name");
    localStorage.removeItem("role");
    setToken(null);
    setUser(null);
    window.location.href = "/login";
  };

  useEffect(() => {
    // optional: you can verify token here on mount
  }, []);

  return <AuthContext.Provider value={{ user, token, login, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
export default AuthContext;
