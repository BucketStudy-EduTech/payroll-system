// contexts/AuthContext.jsx
import React, { createContext, useState, useContext, useEffect } from 'react';

// JWT decoding utility
const decodeJWT = (token) => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error('Error decoding JWT:', error);
    return null;
  }
};

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');

    if (token && savedUser) {
      try {
        const userData = JSON.parse(savedUser);
        const decodedToken = decodeJWT(token);
        
        if (decodedToken) {
          setUser(userData);
          setIsAuthenticated(true);
          
          // Extract role from token
          const userRole = extractRoleFromToken(decodedToken);
          setIsAdmin(userRole === 'ADMIN');
        }
      } catch (error) {
        console.error('Error restoring auth state:', error);
        logout();
      }
    }
    setLoading(false);
  }, []);

  // Function to extract role from token
  const extractRoleFromToken = (decodedToken) => {
    console.log('🔍 Decoded Token for role extraction:', decodedToken);
    
    // Check different possible locations for role
    if (decodedToken.roles) {
      // Handle comma-separated roles: "ROLE_ADMIN,ROLE_USER" or "ADMIN,EMPLOYEE"
      const roles = decodedToken.roles.split(',');
      const adminRole = roles.find(role => 
        role.includes('ADMIN') || role === 'ADMIN' || role === 'ROLE_ADMIN'
      );
      return adminRole ? 'ADMIN' : 'EMPLOYEE';
    }
    
    if (decodedToken.role) {
      return decodedToken.role;
    }
    
    if (decodedToken.authorities) {
      const authorities = Array.isArray(decodedToken.authorities) 
        ? decodedToken.authorities 
        : [decodedToken.authorities];
      const adminAuthority = authorities.find(auth => 
        auth.includes('ADMIN') || auth === 'ADMIN' || auth === 'ROLE_ADMIN'
      );
      return adminAuthority ? 'ADMIN' : 'EMPLOYEE';
    }
    
    // Default to EMPLOYEE if no role found
    return 'EMPLOYEE';
  };

  const login = (userData, token) => {
    const decodedToken = decodeJWT(token);
    console.log('🔐 Decoded JWT Token:', decodedToken);
    
    const userRole = extractRoleFromToken(decodedToken);
    
    const userWithRole = {
      ...userData,
      role: userRole,
      // Store the full decoded token for debugging
      _decodedToken: decodedToken
    };

    setUser(userWithRole);
    setIsAuthenticated(true);
    setIsAdmin(userRole === 'ADMIN');
    
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userWithRole));
    
    console.log('✅ Login successful. User role:', userRole, 'Is Admin:', userRole === 'ADMIN');
  };

  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
    setIsAdmin(false);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  const value = {
    user,
    isAuthenticated,
    isAdmin,
    loading,
    login,
    logout
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};