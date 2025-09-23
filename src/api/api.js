import axios from "axios";

export const api = axios.create({
    baseURL: process.env.React_APP_BASE_URL,
    timeout:1000
})