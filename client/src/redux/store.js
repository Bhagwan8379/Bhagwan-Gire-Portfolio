import { configureStore } from "@reduxjs/toolkit";
import { setupListeners } from "@reduxjs/toolkit/query";
import { authApi } from "./api/authApi";
import authSlice from "./slice/authSlice";
import { contactApi } from "./api/contactApi";
import { educationApi } from "./api/educationApi";
import { projectApi } from "./api/projectsApi";
import { adminExtendedApi } from "./api/adminExtendedApi";

const reduxStore = configureStore({
    reducer: {
        [authApi.reducerPath]: authApi.reducer,
        [contactApi.reducerPath]: contactApi.reducer,
        [projectApi.reducerPath]: projectApi.reducer,
        [educationApi.reducerPath]: educationApi.reducer,
        [adminExtendedApi.reducerPath]: adminExtendedApi.reducer,
        auth: authSlice,
    },
    middleware: (def) => [
        ...def(),
        authApi.middleware,
        contactApi.middleware,
        projectApi.middleware,
        educationApi.middleware,
        adminExtendedApi.middleware,
    ],
});

setupListeners(reduxStore.dispatch);

export default reduxStore;
