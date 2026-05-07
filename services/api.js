import axios from "axios";

const baseURL =
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:5000";

const api = axios.create({
    baseURL
});

api.interceptors.request.use((config) => {

    if (typeof window !== "undefined") {

        try {
            const raw = localStorage.getItem("auth-storage");
            if (raw) {
                const parsed = JSON.parse(raw);
                const token = parsed?.state?.token;
                if (token) {
                    config.headers.Authorization = `Bearer ${token}`;
                }
            }
        } catch {
            // ignore parsing errors
        }
    }

    return config;
});

api.interceptors.response.use(
    (response) => response,
    (error) => {

        if (
            typeof window !== "undefined" &&
            error?.response?.status === 401
        ) {
            localStorage.removeItem("auth-storage");
        }
        return Promise.reject(error);
    }
);

export default api;
