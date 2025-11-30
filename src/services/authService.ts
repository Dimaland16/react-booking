// src/services/authService.ts
import api from './authApi'; 

interface LoginPayload {
    email: string;
    password: string;
}

export interface RegisterPayload {
    firstName: string;
    lastName: string;
    middleName: string;
    phoneNumber: string;
    email: string;
    dateOfBirth: string;
    passportNumber: string;
    password: string;
}

export const login = async (credentials: LoginPayload) => {
    await api.post('/api/auth/login', credentials);
};

export const register = async (payload: RegisterPayload) => {
    await api.post('/api/auth/register', payload);
};

export const logout = async () => {
    await api.post('/api/auth/logout');
};