import {api} from '@/lib'

export const authService = {
    signUp: async (
        username: string,
        password: string,
        email: string,
        firstname: string,
        lastname: string,
    ) => {
        const res = await api.post(
            "/auth/register",
            {username, password, email, firstname, lastname},
            {withCredentials: true}
        );

        return res.data;
    },

    signIn: async (
        username: string,
        password: string
    ) => {
        const res = await api.post(
            "/auth/login",
            {username, password},
            {withCredentials: true}
        )
        return res.data;
    },

    signOut: async () => {
        return api.post(
            "/auth/logout",
            {withCredentials: true}
        )
    },

    fetchMe: async () => {
        const res = await api.get("/users/me", {withCredentials: true});
        return res.data.user;
    },

    refresh: async () => {
        const res = await api.post("/auth/refresh", {withCredentials: true});
        return res.data.accessToken;
    },

}