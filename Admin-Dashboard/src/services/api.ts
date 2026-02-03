const API_URL = `http://${window.location.hostname}:8000/api/v1`;

const getHeaders = () => {
    const token = localStorage.getItem('token');
    return {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
    };
};

export const fetchSystemHealth = async () => {
    const response = await fetch(`${API_URL}/system/health`, {
        headers: getHeaders()
    });
    if (response.status === 401) {
        window.location.href = '/login';
        throw new Error('Unauthorized');
    }
    if (!response.ok) throw new Error('Failed to fetch system health');
    return response.json();
};

export const fetchDashboardCases = async () => {
    // Placeholder for future backend integration
    // const response = await fetch(`${API_URL}/intelligence/cases`, { headers: getHeaders() });
    // return response.json();
    return [];
}
