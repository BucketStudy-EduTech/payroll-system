
/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useState, useContext, useEffect } from "react";

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [authState, setAuthState] = useState({
    user: null,
    token: null,
    loading: true
  });

  useEffect(() => {
    const token = localStorage.getItem("token");
    const user = localStorage.getItem("user");
    
    console.log("🔍 Auth Initialization:", { token, user });

    if (token && user) {
      try {
        setAuthState({
          user: JSON.parse(user),
          token: token,
          loading: false
        });
      } catch (error) {
        console.error("❌ Error parsing user data:", error);
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setAuthState({ user: null, token: null, loading: false });
      }
    } else {
      setAuthState({ user: null, token: null, loading: false });
    }
  }, []);

  const login = (userData, authToken) => {
    console.log("✅ Login called:", userData);
    
    const newAuthState = {
      user: userData,
      token: authToken,
      loading: false
    };
    
    setAuthState(newAuthState);
    localStorage.setItem("token", authToken);
    localStorage.setItem("user", JSON.stringify(userData));
    
    console.log("🔁 Auth State Updated:", newAuthState);
  };

  const logout = () => {
    console.log("🚪 Logout called");
    setAuthState({ user: null, token: null, loading: false });
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  };

  const isAuthenticated = !!authState.user && !!authState.token;
  const isAdmin = authState.user?.roles?.includes("ROLE_ADMIN") || authState.user?.role === "ROLE_ADMIN";

  console.log("📊 Current Auth State:", { 
    user: authState.user, 
    isAuthenticated, 
    isAdmin,
    loading: authState.loading 
  });

  return (
    <AuthContext.Provider
      value={{
        user: authState.user,
        token: authState.token,
        login,
        logout,
        isAuthenticated,
        isAdmin,
        loading: authState.loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};