import axios from "axios";

// Central place for the API base URL. Change here only if it ever moves.
export const BASE_URL = "https://route-posts.routemisr.com";

const axiosClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    Accept: "application/json",
  },
});

// Attach the auth token (if any) to every outgoing request.
axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("pulse_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Normalize error messages so every screen can show something useful,
// whether the backend sends `message`, `errors: []`, or nothing at all.
axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const res = error?.response;
    const backendMessage = res?.data?.message;
    const backendErrors = res?.data?.errors;
    const friendly =
      (Array.isArray(backendErrors) && backendErrors.join(" — ")) ||
      backendMessage ||
      (error.code === "ERR_NETWORK"
        ? "مافيش اتصال بالسيرفر دلوقتي، حاول تاني كمان شوية."
        : "حصل خطأ غير متوقع، حاول تاني.");

    if (res?.status === 401) {
      localStorage.removeItem("pulse_token");
      localStorage.removeItem("pulse_user");
      // Let AuthContext know immediately so the UI (and route guards)
      // reflect the logged-out state instead of silently failing requests.
      window.dispatchEvent(new Event("pulse:unauthorized"));
    }

    return Promise.reject({
      status: res?.status,
      message: friendly,
      raw: error,
    });
  }
);

export default axiosClient;
