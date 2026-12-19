import { fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const getBackendUrl = () => {
    if (
        typeof window !== "undefined" &&
        (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1")
    ) {
        return "http://localhost:5000";
    }
    return import.meta.env.VITE_BACKEND_URL || "https://bhagwan-gire-portfolio-server.vercel.app";
};

export const createAuthBaseQuery = (pathPrefix = "") =>
    fetchBaseQuery({
        baseUrl: `${getBackendUrl()}${pathPrefix}`,
        credentials: "include",
        prepareHeaders: (headers) => {
            try {
                const token =
                    localStorage.getItem("AdminToken") ||
                    JSON.parse(localStorage.getItem("Admin") || "null")?.token;
                if (token) {
                    headers.set("Authorization", `Bearer ${token}`);
                }
            } catch {
                // ignore parse errors
            }
            return headers;
        },
    });
