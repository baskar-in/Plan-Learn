import { AxiosError } from "axios";

import { ApiErrorResponse } from "../types";

export const getError = (error: unknown): string => {
    if (error instanceof AxiosError && error.response) {
        const data = error.response.data as ApiErrorResponse;
        return data?.message || data?.exception || "Something went wrong!";
    }
    if (error instanceof AxiosError) {
        if (error.code === 'ECONNABORTED') return "The request took too long. Please try again.";
        return "Could not reach the server. Check your connection and try again.";
    }
    return "An unexpected error occurred!";
};
