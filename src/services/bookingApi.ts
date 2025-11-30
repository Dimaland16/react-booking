// src/services/bookingApi.ts
import axios, { type AxiosRequestConfig } from 'axios';
import authApi from './authApi';

interface RetryAxiosRequestConfig extends AxiosRequestConfig {
    _retry?: boolean;
}

interface FailedQueuePromise {
    resolve: (value?: unknown) => void; 
    reject: (error?: unknown) => void;
}

let isRefreshing = false;
let failedQueue: FailedQueuePromise[] = [];

const processQueue = (error: unknown | null) => {
    failedQueue.forEach(prom => {
        if (error) {
            prom.reject(error);
        } else {
            prom.resolve();
        }
    });
    failedQueue = [];
};

const bookingApi = axios.create({
    baseURL: 'http://localhost:8080',
    withCredentials: true,
});

bookingApi.interceptors.response.use(
    (response) => response,
    async (error: unknown) => {
        
        if (!axios.isAxiosError(error)) {
            return Promise.reject(error);
        }

        const originalRequest: RetryAxiosRequestConfig | undefined = error.config;

        if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
            if (isRefreshing) {
                return new Promise(function(resolve, reject) {
                    failedQueue.push({ resolve, reject });
                }).then(() => bookingApi(originalRequest));
            }

            originalRequest._retry = true;
            isRefreshing = true;

            try {
                await authApi.post('/api/auth/refresh');
                processQueue(null);
                return bookingApi(originalRequest);
            } catch (refreshError: unknown) {
                processQueue(refreshError);
                window.location.href = '/login';
                return Promise.reject(refreshError);
            } finally {
                isRefreshing = false;
            }
        }
        
        return Promise.reject(error);
    }
);

export default bookingApi;