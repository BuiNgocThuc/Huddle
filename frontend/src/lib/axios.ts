import axios from 'axios'
import {useAuthStore} from "@/stores";

const api = axios.create({
    baseURL: import.meta.env.MODE === "development"
        ? import.meta.env.BASE_URL : "/api",
    withCredentials: true
})

// gắn access token vào req header
api.interceptors.request.use((config) => {
    const { accessToken } = useAuthStore.getState();

    if (accessToken) {
        config.headers.Authorization = `Bearer ${accessToken}`;
    }

    return config;
});


export default api;