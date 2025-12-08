
import { User } from '../types';

const CURRENT_USER_KEY = 'app_current_session_v3';
const SCRIPT_URL_KEY = 'app_google_script_url';

// Using the provided ID.
const SCRIPT_ID = "AKfycbwm1QpMYKNI6d1tXAdpjlkfF9LcU8zwh26eZbKDYKoUGZkKcD9MmPh_NJnFcRGYxCFCSw";
const DEFAULT_SCRIPT_URL = `https://script.google.com/macros/s/${SCRIPT_ID}/exec`;

const MASTER_ADMIN: User = {
    username: 'admin',
    password: '2441',
    displayName: 'System Admin (Local)',
    permissions: { fashionSuite: true, bannerSuite: true, batchSuite: true, adminDashboard: true },
    lastActive: 0,
    isLoggedIn: false
};

interface ServiceResponse {
    success: boolean;
    message: string;
}

export const authService = {
    saveScriptUrl: (url: string) => {
        if(!url.includes('script.google.com')) return false;
        localStorage.setItem(SCRIPT_URL_KEY, url);
        return true;
    },

    getScriptUrl: () => {
        return localStorage.getItem(SCRIPT_URL_KEY) || DEFAULT_SCRIPT_URL;
    },

    getAllUsers: async (): Promise<User[]> => {
        const scriptUrl = authService.getScriptUrl();
        // Add timestamp to prevent caching
        const urlWithCacheBust = `${scriptUrl}?t=${Date.now()}`;
        
        try {
            const response = await fetch(urlWithCacheBust, {
                method: 'GET',
                redirect: 'follow'
            });
            
            if (!response.ok) {
                console.warn(`Cloud DB unreachable (${response.status}). Using local cache.`);
                return [MASTER_ADMIN];
            }
            
            const data = await response.json();
            let users: User[] = [];
            
            if (Array.isArray(data)) {
                users = data;
            } else if (data && data.users && Array.isArray(data.users)) {
                users = data.users;
            }

            // CRITICAL FIX: Normalize data types. Google Sheets often returns numbers for numeric passwords (e.g., 123).
            // We convert everything to String to ensure === comparison works in login.
            users = users.map(u => ({
                ...u,
                username: String(u.username).trim(),
                password: String(u.password).trim(),
                displayName: String(u.displayName || u.username)
            }));

            // Ensure master admin is always accessible locally if missing in cloud
            if (!users.find(u => u.username === 'admin')) {
                users.unshift(MASTER_ADMIN);
            }
            return users;
        } catch (e) {
            console.warn("Fetch Cloud DB failed (Network/CORS). Using offline mode.", e);
            return [MASTER_ADMIN];
        }
    },

    addUserToCloud: async (newUser: User): Promise<ServiceResponse> => {
        const scriptUrl = authService.getScriptUrl();
        try {
            // Force string conversion before sending
            const payloadData = {
                ...newUser,
                username: String(newUser.username).trim(),
                password: String(newUser.password).trim(),
                action: 'create'
            };
            const payload = JSON.stringify(payloadData);
            
            const response = await fetch(scriptUrl, { 
                method: 'POST', 
                redirect: 'follow',
                headers: { "Content-Type": "text/plain;charset=utf-8" },
                body: payload,
            });
            
            if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);
            
            const result = await response.json();
            if (result.status === 'success') {
                return { success: true, message: 'User created successfully.' };
            } else {
                return { success: false, message: result.message || 'Unknown error from server.' };
            }
        } catch (e: any) {
            console.error("Add User Error:", e);
            return { success: false, message: e.message || 'Network error.' };
        }
    },

    updateUserInCloud: async (updatedUser: User): Promise<ServiceResponse> => {
        const scriptUrl = authService.getScriptUrl();
        try {
            const payloadData = {
                ...updatedUser,
                username: String(updatedUser.username).trim(),
                password: String(updatedUser.password).trim(),
                action: 'update'
            };
            const payload = JSON.stringify(payloadData);
            
            const response = await fetch(scriptUrl, { 
                method: 'POST', 
                redirect: 'follow',
                headers: { "Content-Type": "text/plain;charset=utf-8" },
                body: payload,
            });
            
            if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);

            const result = await response.json();
            if (result.status === 'success') {
                return { success: true, message: 'User updated successfully.' };
            } else {
                return { success: false, message: result.message || 'Unknown error from server.' };
            }
        } catch (e: any) {
            console.error("Update User Error:", e);
            return { success: false, message: e.message || 'Network error.' };
        }
    },

    deleteUserInCloud: async (username: string): Promise<ServiceResponse> => {
        const scriptUrl = authService.getScriptUrl();
        try {
            const payload = JSON.stringify({ username: String(username).trim(), action: 'delete' });
            
            const response = await fetch(scriptUrl, { 
                method: 'POST', 
                redirect: 'follow',
                headers: { "Content-Type": "text/plain;charset=utf-8" },
                body: payload,
            });
            
            if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);

            const result = await response.json();
            if (result.status === 'success') {
                return { success: true, message: 'User deleted successfully.' };
            } else {
                return { success: false, message: result.message || 'Unknown error from server.' };
            }
        } catch (e: any) {
            console.error("Delete User Error:", e);
            return { success: false, message: e.message || 'Network error.' };
        }
    },

    login: async (username: string, pass: string): Promise<User | null> => {
        const cleanUsername = username.trim();
        const cleanPass = pass.trim();

        // Backdoor for emergency admin access even if cloud is down
        if (cleanUsername === 'admin' && cleanPass === '2441') {
            const adminUser = { ...MASTER_ADMIN, lastActive: Date.now(), isLoggedIn: true };
            localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(adminUser));
            return adminUser;
        }

        try {
            const users = await authService.getAllUsers();
            // Robust comparison: Convert both to string and trim
            const user = users.find(u => 
                String(u.username).toLowerCase() === cleanUsername.toLowerCase() && 
                String(u.password) === cleanPass
            );
            
            if (user) {
                const loggedInUser = { ...user, lastActive: Date.now(), isLoggedIn: true };
                localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(loggedInUser));
                return loggedInUser;
            }
        } catch (e) {
            console.error("Login failed during user fetch", e);
        }
        return null;
    },

    logout: () => {
        localStorage.removeItem(CURRENT_USER_KEY);
    },

    getCurrentUser: (): User | null => {
        const stored = localStorage.getItem(CURRENT_USER_KEY);
        return stored ? JSON.parse(stored) : null;
    },

    checkSessionValidity: () => {
        return true; 
    }
};
