import axios from 'axios';

// "инстанс" axios для сервиса АУТЕНТИФИКАЦИИ
const authApi = axios.create({
    baseURL: 'http://localhost:8081',
    withCredentials: true 
});

authApi.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export default authApi;