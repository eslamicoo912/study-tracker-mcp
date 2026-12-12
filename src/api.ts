const BASE_URL = process.env.STUDY_JOURNAL_URL || "http://localhost:3000";

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
    const response = await fetch(`${BASE_URL}/${path}`, {
        ...init,
        headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    })

    const text = await response.text()
    const data = text ? JSON.parse(text) : null;

    if (!response.ok) {
        const msg = data?.error ?? `Request failed (${response.status})`;
        throw new Error(msg);
    }

    return data as T;
} 