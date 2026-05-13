import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:8000/api',
    withCredentials: true,
    headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
    }
});

// Ajouter le token à chaque requête si disponible
api.interceptors.request.use(config => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export const login = (data) => api.post('/login', data);
export const logout = () => api.post('/logout');
export const getMe = () => api.get('/user');

export const getDashboardData = () => api.get('/resp-dr/dashboard');
export const getFormations = (params) => api.get('/resp-dr/formations', { params });
export const getUsersAdmin = (params) => api.get('/admin/users', { params });
export const getUserDetails = (id) => api.get(`/admin/users/${id}`);
export const storeUser = (data) => api.post('/admin/users/store', data);
export const updateUser = (id, data) => api.put(`/admin/users/${id}`, data);
export const deleteUser = (id) => api.delete(`/admin/users/${id}`);
export const getCreationOptions = () => api.get('/admin/users/creation-options');
export const getAdminFilters = () => api.get('/admin/users/filters');
export const getAdminProfile = () => api.get('/admin/profile');
export const changeAdminPassword = (data) => api.post('/admin/profile/change-password', data);
export const getFormationDetails = (id) => api.get(`/resp-dr/formations/${id}`);
export const getAbsences = (id, params) => api.get(`/resp-dr/formations/${id}/absences`, { params });
export const getThemeDetails = (formationId, themeId) => api.get(`/resp-dr/formations/${formationId}/themes/${themeId}`);
export const getCdcs = () => api.get('/resp-dr/cdcs');
export const getProfile = () => api.get('/resp-dr/profile');
export const changePassword = (data) => api.post('/resp-dr/profile/change-password', data);

export default api;
