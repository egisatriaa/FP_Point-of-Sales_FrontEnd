import { useState, useEffect } from 'react';
import { getUser, removeToken } from '@/lib/auth';

export function useCurrentUser() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true); // Default to true

    useEffect(() => {
        // Load user from localStorage on mount
        const loadUser = () => {
            const storedUser = getUser();
            if (storedUser) {
                setUser(storedUser);
            }
            setLoading(false); // Set loading to false after check
        };

        loadUser();

        // Listen for updates from ProfileView
        window.addEventListener('user-updated', loadUser);
        return () => window.removeEventListener('user-updated', loadUser);
    }, []);

    const logout = () => {
        removeToken();
        if (typeof window !== 'undefined') {
            window.location.href = '/login';
        }
    };

    return { user, loading, logout };
}
