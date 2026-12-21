import { fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const PUBLIC_AUTH_PATHS = [
    "/login-admin",
    "/voice-login-admin",
    "/register-admin",
    "/forgot-password",
    "/reset-password",
    "/voice-secret-sentence",
];

let lastAuthExpiredEventAt = 0;

export const getBackendUrl = () => {
    if (
        typeof window !== "undefined" &&
        (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1")
    ) {
        return "http://localhost:5000";
    }
    return import.meta.env.VITE_BACKEND_URL || "https://bhagwan-gire-portfolio-server.vercel.app";
};

export const createAuthBaseQuery = (pathPrefix = "") => {
    const rawBaseQuery = fetchBaseQuery({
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

    return async (args, api, extraOptions) => {
        const result = await rawBaseQuery(args, api, extraOptions);
        if (result?.error?.status === 401 && typeof window !== "undefined") {
            const url = typeof args === "string" ? args : args?.url || "";
            const isPublicAuth = PUBLIC_AUTH_PATHS.some((p) => url.includes(p));
            const msg = result?.error?.data?.message || "";
            const isTokenError =
                msg === "No Auth Token Found" || msg === "Invalid Token";

            if (!isPublicAuth && isTokenError) {
                const hadSession = Boolean(
                    localStorage.getItem("Admin") || localStorage.getItem("AdminToken")
                );
                if (hadSession) {
                    localStorage.removeItem("Admin");
                    localStorage.removeItem("AdminToken");
                    const now = Date.now();
                    if (now - lastAuthExpiredEventAt > 3000) {
                        lastAuthExpiredEventAt = now;
                        window.dispatchEvent(new CustomEvent("admin-auth-expired"));
                    }
                }
            }
        }
        return result;
    };
};
