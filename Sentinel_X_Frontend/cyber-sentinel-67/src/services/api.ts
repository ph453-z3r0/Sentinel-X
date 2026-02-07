// Backend IP provided: 10.10.160.43
const BACKEND_HOST = "10.10.160.43";
// Use the hardcoded host for Mobile builds where environment variables might differ
const API_URL = `http://${BACKEND_HOST}:8000/api/v1`;
console.log("Using API_URL:", API_URL);

const getHeaders = () => {
    const token = localStorage.getItem('token');
    return {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
    };
};

const fetchWithAuth = async (url: string, options: RequestInit = {}) => {
    try {
        const response = await fetch(url, {
            ...options,
            headers: {
                ...getHeaders(),
                ...options.headers,
            }
        });

        if (response.status === 401) {
            // Only redirect if not already on login page
            if (!window.location.pathname.includes('/login')) {
                window.location.href = '/login';
            }
        }
        return response;
    } catch (error) {
        console.error("API Fetch Error:", error);
        throw error;
    }
};

// --- Auth ---
export const auth = {
    login: async (username: string, password: string) => {
        const params = new URLSearchParams();
        params.append('username', username);
        params.append('password', password);

        const response = await fetch(`${API_URL}/auth/token`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: params,
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({ detail: 'Login failed' }));
            throw new Error(error.detail || 'Login failed');
        }
        return response.json();
    },
    register: async (email: string, password: string) => {
        const response = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password }),
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({ detail: 'Registration failed' }));
            throw new Error(error.detail || 'Registration failed');
        }
        return response.json();
    },
    updateProfile: async (data: any) => {
        const response = await fetchWithAuth(`${API_URL}/auth/profile`, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
        if (!response.ok) throw new Error('Failed to update profile');
        return response.json();
    }
};

// --- Dashboard ---
export const fetchDashboardStats = async () => {
    try {
        const response = await fetchWithAuth(`${API_URL}/analytics/overview`);
        if (!response.ok) {
            const txt = await response.text();
            throw new Error(`Failed to fetch stats: ${response.status} ${txt}`);
        }
        return response.json();
    } catch (error) {
        console.error("Dashboard Stats Error:", error);
        throw error;
    }
};

export const fetchSystemHealth = async () => {
    try {
        const response = await fetchWithAuth(`${API_URL}/system/health`);
        if (!response.ok) throw new Error('Failed to fetch system health');
        return response.json();
    } catch (error) {
        console.error("System Health Error:", error);
        throw error;
    }
};

export const fetchRecentAlerts = async () => {
    const response = await fetchWithAuth(`${API_URL}/analytics/alerts`);
    if (!response.ok) throw new Error('Failed to fetch alerts');
    return response.json();
};

export const fetchCampaigns = async () => {
    const response = await fetchWithAuth(`${API_URL}/analytics/campaigns`);
    if (!response.ok) throw new Error('Failed to fetch campaigns');
    return response.json();
};

// --- Intelligence ---
export const fetchIOC = async (query: string) => {
    const response = await fetchWithAuth(`${API_URL}/intelligence/lookup?q=${encodeURIComponent(query)}`);
    if (!response.ok) throw new Error('Failed to lookup IOC');
    return response.json();
};

// --- Evidence ---
export const evidence = {
    fetchAll: async () => {
        const response = await fetchWithAuth(`${API_URL}/evidence/`);
        if (!response.ok) throw new Error('Failed to fetch evidence');
        return response.json();
    },

    createReport: async (data: any) => {
        const response = await fetchWithAuth(`${API_URL}/evidence/report`, {
            method: 'POST',
            body: JSON.stringify(data)
        });
        if (!response.ok) throw new Error('Failed to submit report');
        return response.json();
    },

    fetchById: async (id: string) => {
        const response = await fetchWithAuth(`${API_URL}/evidence/${id}`);
        if (!response.ok) throw new Error('Failed to fetch evidence details');
        return response.json();
    },

    fetchIncident: async (id: string) => {
        const response = await fetch(`${API_URL}/evidence/incident/${id}`);
        if (!response.ok) throw new Error('Failed to fetch incident');
        return response.json();
    },
    upload: async (formData: FormData) => {
        // Note: Content-Type is multipart/form-data, fetch handles boundary automatically
        // so we don't set Content-Type header manually here for the body, 
        // but we still need auth headers.
        const token = localStorage.getItem('token');
        const headers: Record<string, string> = token ? { 'Authorization': `Bearer ${token}` } : {};

        const response = await fetch(`${API_URL}/evidence/upload`, {
            method: 'POST',
            headers,
            body: formData
        });

        if (!response.ok) {
            const errorText = await response.text();
            let errorMessage = "Failed to upload evidence";
            try {
                const errorJson = JSON.parse(errorText);
                errorMessage = errorJson.detail || errorJson.message || errorText;
                if (Array.isArray(errorMessage)) {
                    // Handle FastAPI validation error list
                    errorMessage = errorMessage.map(e => `${e.loc.join('.')}: ${e.msg}`).join(', ');
                }
            } catch (e) {
                errorMessage = errorText || errorMessage;
            }
            throw new Error(errorMessage);
        }
        return response.json();
    },

    getDownloadUrl: (id: string) => {
        const token = localStorage.getItem('token');
        return `${API_URL}/evidence/${id}/download?token=${token}`;
    }
};

// --- Chat ---
export const chat = {
    sendMessage: async (message: string, history: Array<{ role: string, content: string }>) => {
        const response = await fetchWithAuth(`${API_URL}/chat/`, {
            method: 'POST',
            body: JSON.stringify({ message, history })
        });
        if (!response.ok) throw new Error('Failed to send message');
        return response.json();
    }
};
