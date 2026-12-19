import { createSlice } from "@reduxjs/toolkit";
import { authApi } from "../api/authApi";

const safeJsonParse = (key) => {
    try {
        return JSON.parse(localStorage.getItem(key) || "null");
    } catch {
        return null;
    }
};

const authSlice = createSlice({
    name: "authSlice",
    initialState: {
        admin: safeJsonParse("Admin"),
        layout: safeJsonParse("Layout"),
    },
    reducers: {
        logoutAdmin: (state) => {
            localStorage.removeItem("Admin");
            localStorage.removeItem("AdminToken");
            try { sessionStorage.removeItem("adm_welcome_intro"); } catch { /* ignore */ }
            state.admin = null;
        },
        changeLayout: (state, { payload }) => {
            state.layout = payload;
            localStorage.setItem("Layout", JSON.stringify(payload));
        },
        updateAdminLocal: (state, { payload }) => {
            state.admin = { ...(state.admin || {}), ...payload };
            localStorage.setItem("Admin", JSON.stringify(state.admin));
        },
    },
    extraReducers: (builder) =>
        builder
            .addMatcher(authApi.endpoints.AdminLogin.matchFulfilled, (state, { payload }) => {
                state.admin = payload;
                try { sessionStorage.setItem("adm_welcome_intro", "1"); } catch { /* ignore */ }
            })
            .addMatcher(authApi.endpoints.VoiceLoginAdmin.matchFulfilled, (state, { payload }) => {
                if (payload?.success) {
                    state.admin = payload.data;
                    try { sessionStorage.setItem("adm_welcome_intro", "1"); } catch { /* ignore */ }
                }
            })
            .addMatcher(authApi.endpoints.UpdateProfile.matchFulfilled, (state, { payload }) => {
                if (payload?.data) {
                    state.admin = { ...(state.admin || {}), ...payload.data };
                }
            })
            .addMatcher(authApi.endpoints.AdminLogout.matchFulfilled, (state) => {
                localStorage.removeItem("Admin");
                localStorage.removeItem("AdminToken");
                try { sessionStorage.removeItem("adm_welcome_intro"); } catch { /* ignore */ }
                state.admin = null;
            }),
});

export const { logoutAdmin, changeLayout, updateAdminLocal } = authSlice.actions;
export default authSlice.reducer;
