import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

api.interceptors.request.use((config) => {
    const tokens = localStorage.getItem('auth_tokens');
    if (tokens) {
        const { accessToken } = JSON.parse(tokens);
        config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
});

api.interceptors.response.use(
    (res) => res,
    async (error) => {
        const original = error.config;
        if (error.response?.status === 401 && !original._retry) {
            original._retry = true;
            try {
                const tokens = JSON.parse(localStorage.getItem('auth_tokens') || '{}');
                const { data } = await axios.post('/api/auth/refresh', { refreshToken: tokens.refreshToken });
                const newTokens = { ...tokens, accessToken: data.data.accessToken };
                localStorage.setItem('auth_tokens', JSON.stringify(newTokens));
                original.headers.Authorization = `Bearer ${data.data.accessToken}`;
                return api(original);
            } catch {
                localStorage.removeItem('auth_tokens');
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

export default api;
