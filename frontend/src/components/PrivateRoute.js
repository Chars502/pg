import { useContext } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../auth/AuthContext";

export default function PrivateRoute({ children }) {
  const { autenticado } = useContext(AuthContext);

  return autenticado ? children : <Navigate to="/login" />;
}
