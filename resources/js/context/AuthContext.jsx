import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('vb_token'));
    const [loading, setLoading] = useState(true);

    // Configure Axios base URL to hit the API endpoints
    axios.defaults.baseURL = '/api';

    useEffect(() => {
        if (token) {
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            fetchProfile();
        } else {
            delete axios.defaults.headers.common['Authorization'];
            setUser(null);
            setLoading(false);
        }
    }, [token]);

    const fetchProfile = async () => {
        try {
            const res = await axios.get('/auth/profile');
            setUser(res.data);
        } catch (err) {
            console.error('Profile fetch failed:', err);
            logout();
        } finally {
            setLoading(false);
        }
    };

    const login = async (email, password) => {
        const res = await axios.post('/auth/login', { email, password });
        const { token: newToken, user: newUser } = res.data;
        localStorage.setItem('vb_token', newToken);
        setToken(newToken);
        setUser(newUser);
        return newUser;
    };

    const signup = async (formData) => {
        const res = await axios.post('/auth/signup', formData);
        const { token: newToken, user: newUser } = res.data;
        localStorage.setItem('vb_token', newToken);
        setToken(newToken);
        setUser(newUser);
        return newUser;
    };

    const logout = async () => {
        try {
            if (token) {
                await axios.post('/auth/logout');
            }
        } catch (err) {
            console.error('Logout request failed:', err);
        } finally {
            localStorage.removeItem('vb_token');
            setToken(null);
            setUser(null);
            delete axios.defaults.headers.common['Authorization'];
            setLoading(false);
        }
    };

    return (
        <AuthContext.Provider value={{ user, token, loading, login, signup, logout, fetchProfile }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
