const API_URL = `http://${window.location.hostname}:8000/api/v1`;

const getHeaders = () => {
    const token = localStorage.getItem('token');
    return {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
    };
};

const fetchWithAuth = async (url: string, options: RequestInit = {}) => {
    const response = await fetch(url, {
        ...options,
        headers: {
            ...getHeaders(),
            ...options.headers,
        }
    });
    if (response.status === 401) {
        window.location.href = '/login';
    }
    return response;
};

export const fetchDashboardStats = async () => {
    const response = await fetchWithAuth(`${API_URL}/analytics/overview`);
    if (!response.ok) throw new Error('Failed to fetch stats');
    return response.json();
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

export const fetchIOC = async (query: string) => {
    const response = await fetchWithAuth(`${API_URL}/intelligence/lookup?q=${encodeURIComponent(query)}`);
    if (!response.ok) throw new Error('Failed to lookup IOC');
    return response.json();
};
