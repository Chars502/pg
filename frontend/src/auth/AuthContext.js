import { createContext, useState, useEffect } from "react";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [usuario, setUsuario] = useState(null);
  const [token, setToken] = useState(null);
  const [autenticado, setAutenticado] = useState(false);

  // ✅ Cargar usuario y token desde localStorage al iniciar la app
  useEffect(() => {
    const usuarioGuardado = localStorage.getItem("usuario");
    const tokenGuardado = localStorage.getItem("token");

    if (usuarioGuardado && tokenGuardado) {
      setUsuario(JSON.parse(usuarioGuardado));
      setToken(tokenGuardado);
      setAutenticado(true);
      console.log("✅ Usuario cargado en App.js:", JSON.parse(usuarioGuardado));
    } else {
      console.log("❌ No hay usuario en localStorage");
    }
  }, []);

  // ✅ Guardar en localStorage al iniciar sesión
  const login = (usuarioData, token) => {
    localStorage.setItem("token", token);
    localStorage.setItem("usuario", JSON.stringify(usuarioData));
    setUsuario(usuarioData);
    setToken(token);
    setAutenticado(true);
    console.log("✅ Usuario que se va a guardar:", usuarioData);
  };

  // ✅ Cerrar sesión y limpiar todo
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    setUsuario(null);
    setToken(null);
    setAutenticado(false);
  };

  return (
    <AuthContext.Provider
      value={{
        usuario,
        token,
        autenticado,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
