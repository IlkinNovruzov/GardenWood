
const API_BASE_URL = () => {
    const baseUrl = window.BASE_URL;

    if (!baseUrl) {
        throw new ApiError({
            message: "API ünvanı təyin edilməyib.",
            code: "API_CONFIG_ERROR"
        });
    }

    return baseUrl.replace(/\/+$/, "");
};


// ==========================================
// API ERROR CLASS
// ==========================================

export class ApiError extends Error {
    constructor({
        message,
        status = null,
        code = "API_ERROR",
        details = null,
        url = null
    }) {
        super(message);

        this.name = "ApiError";
        this.status = status;
        this.code = code;
        this.details = details;
        this.url = url;
    }
}


// ==========================================
// ERROR MESSAGES
// ==========================================

const getStatusMessage = (status) => {
    switch (status) {
        case 400:
            return "Göndərilən məlumatlar düzgün deyil.";

        case 401:
            return "Sessiya bitib və ya giriş məlumatları yanlışdır.";

        case 403:
            return "Bu əməliyyatı yerinə yetirmək üçün icazəniz yoxdur.";

        case 404:
            return "Axtarılan məlumat tapılmadı.";

        case 408:
            return "Sorğunun vaxtı bitdi. Yenidən cəhd edin.";

        case 409:
            return "Bu əməliyyat məlumatlar arasında ziddiyyət yaradır.";

        case 422:
            return "Göndərilən məlumatlar qəbul edilmədi.";

        case 429:
            return "Çox sayda sorğu göndərildi. Bir az sonra yenidən cəhd edin.";

        case 500:
            return "Serverdə daxili xəta baş verdi.";

        case 502:
        case 503:
        case 504:
            return "Server hazırda əlçatan deyil. Bir az sonra yenidən cəhd edin.";

        default:
            return status >= 500
                ? "Serverdə xəta baş verdi."
                : "Sorğu yerinə yetirilə bilmədi.";
    }
};


// ==========================================
// RESPONSE PARSER
// ==========================================

async function parseResponse(response) {
    if (response.status === 204) {
        return null;
    }

    const text = await response.text();

    if (!text) {
        return null;
    }

    const contentType = response.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
        try {
            return JSON.parse(text);
        } catch {
            throw new ApiError({
                message: "Serverdən düzgün olmayan məlumat formatı alındı.",
                status: response.status,
                code: "INVALID_RESPONSE"
            });
        }
    }

    return text;
}


// ==========================================
// BACKEND ERROR MESSAGE
// ==========================================

function getBackendMessage(data) {
    if (typeof data === "string" && data.trim()) {
        return data;
    }

    if (!data || typeof data !== "object") {
        return null;
    }

    return (
        data.message ||
        data.detail ||
        data.title ||
        data.error ||
        null
    );
}


// ==========================================
// CENTRALIZED API REQUEST
// ==========================================

export async function apiRequest(endpoint, options = {}) {
    const {
        admin = false,
        headers: customHeaders = {},
        signal,
        body,
        ...fetchOptions
    } = options;

    const baseUrl = API_BASE_URL();

    const url = /^https?:\/\//i.test(endpoint)
        ? endpoint
        : `${baseUrl}/${endpoint.replace(/^\/+/, "")}`;

    const method = (fetchOptions.method || "GET").toUpperCase();

    const headers = new Headers(customHeaders);

    headers.set("Accept", "application/json");

    // Admin API Key
    if (admin) {
        const apiKey = localStorage.getItem("adminKey");

        if (apiKey) {
            headers.set("X-API-KEY", apiKey);
        }
    }

    let requestBody = body;

    // JSON body
    if (
        body !== undefined &&
        body !== null &&
        typeof body === "object" &&
        !(body instanceof FormData) &&
        !(body instanceof Blob) &&
        !(body instanceof URLSearchParams)
    ) {
        headers.set("Content-Type", "application/json");
        requestBody = JSON.stringify(body);
    }

    // FormData üçün Content-Type avtomatik təyin edilir.
    if (body instanceof FormData) {
        headers.delete("Content-Type");
    }

    try {
        const response = await fetch(url, {
            ...fetchOptions,
            method,
            headers,
            body: requestBody,
            signal
        });

        const data = await parseResponse(response);

        if (!response.ok) {
            const backendMessage = getBackendMessage(data);

            const error = new ApiError({
                message: backendMessage || getStatusMessage(response.status),
                status: response.status,
                code: `HTTP_${response.status}`,
                details: data,
                url
            });

            // Console logging
            console.error("[GardenWood API]", {
                method,
                url,
                status: response.status,
                code: error.code,
                message: error.message,
                details: data
            });

            throw error;
        }

        return data;

    } catch (error) {

        // Request cancellation
        if (
            error.name === "AbortError" ||
            signal?.aborted
        ) {
            throw error;
        }

        // Already handled API errors
        if (error instanceof ApiError) {
            throw error;
        }

        // Network / connection errors
        if (error instanceof TypeError) {
            const networkError = new ApiError({
                message: "Serverə qoşulmaq mümkün olmadı. İnternet bağlantınızı yoxlayın.",
                code: "NETWORK_ERROR",
                details: error.message,
                url
            });

            console.error("[GardenWood API]", {
                method,
                url,
                code: networkError.code,
                message: networkError.message,
                details: error.message
            });

            throw networkError;
        }

        // Unexpected errors
        const unexpectedError = new ApiError({
            message: "Gözlənilməz xəta baş verdi.",
            code: "UNEXPECTED_ERROR",
            details: error.message,
            url
        });

        console.error("[GardenWood API]", unexpectedError);

        throw unexpectedError;
    }
}


// ==========================================
// ERROR HELPERS
// ==========================================

export function getApiErrorMessage(error) {
    if (error instanceof ApiError) {
        return error.message;
    }

    if (error?.name === "AbortError") {
        return null;
    }

    return "Gözlənilməz xəta baş verdi. Yenidən cəhd edin.";
}


export function isApiError(error) {
    return error instanceof ApiError;
}
