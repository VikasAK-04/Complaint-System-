const API_BASE_URL = 'http://localhost:8080/api';

const fromId = (id) => document.getElementById(id);

async function apiFetch(endpoint, options = {}) {
    const token = localStorage.getItem('token');
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers
    };
    
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            ...options,
            headers
        });
        
        if (response.status === 401 || response.status === 403) {
            ui.error("Session expired or unauthorized. Please login.");
            localStorage.removeItem('token');
            // Use absolute path so nested pages (e.g. /vendor/*) redirect correctly
            setTimeout(() => window.location.href = '/login.html', 1500);
            return null;
        }
        
        return response;
    } catch (error) {
        console.error("API Fetch Error:", error);
        ui.error("Network error. Please try again.");
        return null;
    }
}
