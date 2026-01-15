import axios from 'axios';
import { performLogout, isTokenValid } from '../utils/authUtils';

let isLoggingOut = false;

const handleAuthError = (error) => {
    if (isLoggingOut) return;

    const isAuthEndpoint = error.config?.url?.includes('/auth/');

    if (!isAuthEndpoint) {
        console.warn('Session expired. Logging out...');
        isLoggingOut = true;

        setTimeout(() => {
            performLogout();
            isLoggingOut = false;
        }, 100);
    }
};

axios.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            handleAuthError(error);
        }
        return Promise.reject(error);
    }
);

axios.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('authToken');

        const isAuthEndpoint = config.url?.includes('/auth/');

        if (token && !isAuthEndpoint) {
            if (!isTokenValid(token)) {
                console.warn('Token expired before request. Logging out...');
                performLogout();
                return Promise.reject(new Error('Token expired'));
            }
        }

        return config;
    },
    (error) => Promise.reject(error)
);

export default axios;
