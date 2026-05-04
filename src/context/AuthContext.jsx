import React, { createContext, useState, useEffect } from 'react';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Check local storage for mock token
    const storedUser = localStorage.getItem('islamic_spotify_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const login = (email, password) => {
    // Mock login logic
    const mockUser = { id: 1, email, name: email.split('@')[0] };
    setUser(mockUser);
    localStorage.setItem('islamic_spotify_user', JSON.stringify(mockUser));
    return true;
  };

  const signup = (name, email, password) => {
    // Mock signup logic
    const mockUser = { id: Date.now(), email, name };
    setUser(mockUser);
    localStorage.setItem('islamic_spotify_user', JSON.stringify(mockUser));
    return true;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('islamic_spotify_user');
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
