import axios from "axios";

export const BASE_URL = "http://localhost:7002";
export const createServer = axios.create({
    baseURL:BASE_URL,
});