import axios, { AxiosInstance } from "axios";

import { API_BASE_URL } from "@/app/lib/constants/config";

const getBaseURL = () => API_BASE_URL;

const axiosInstance: AxiosInstance = axios.create({
  baseURL: getBaseURL(),
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

// axiosInstance.interceptors.response.use(
//   (response) => {
//     return response;
//   },
//   async (error) => {
//     const originalRequest = error.config;

//     if (error.response?.status === 401 && !originalRequest._retry) {
//       originalRequest._retry = true;

//       try {
//         await axiosInstance.post("/auth/refresh-token");

//         return axios(originalRequest);
//       } catch (refreshError) {
//         console.error("Failed to refresh token", refreshError);
//         return Promise.reject(refreshError);
//       }
//     }

//     return Promise.reject(error);
//   }
// );

export default axiosInstance;
