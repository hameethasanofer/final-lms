import React, { createContext, useContext, useState, useEffect } from 'react';

export const AuthContext = createContext(null);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const checkUser = async () => {
            const token = localStorage.getItem('token');
            const role = localStorage.getItem('role');

            if (token && role) {
                try {
                    const res = await fetch('/api/auth/me', {
                        headers: {
                            'Authorization': `Bearer ${token}`
                        }
                    });

                    if (res.ok) {
                        const userData = await res.json();
                        setUser({ token, role, ...userData });
                    } else {
                        // Token invalid
                        localStorage.removeItem('token');
                        localStorage.removeItem('role');
                        localStorage.removeItem('email');
                        setUser(null);
                    }
                } catch (err) {
                    console.error("Failed to fetch user", err);
                    // Fallback to local data if network error options? 
                    // For now, keep user logged in but maybe specific data missing is better than logout
                    const email = localStorage.getItem('email');
                    setUser({ token, role, email });
                }
            }
            setLoading(false);
        };
        checkUser();
    }, []);

    const login = async (email, password) => {
        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Login failed');
            }

            const { token, role, user } = data;

            localStorage.setItem('token', token);
            localStorage.setItem('role', role);
            localStorage.setItem('email', user.email);

            setUser({ token, role, email: user.email });
            return { role };
        } catch (error) {
            console.error('Login Error:', error);
            throw error;
        }
    };

    const register = async (userData) => {
        try {
            const response = await fetch('/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(userData),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Registration failed');
            }
            // Registration successful
        } catch (error) {
            console.error('Registration Error:', error);
            throw error;
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        setUser(null);
    };

    const value = {
        user,
        login,
        register,
        logout,
        loading
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
};
