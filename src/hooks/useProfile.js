import { useState, useCallback, useEffect } from 'react';
import api from '@/lib/api';
import { setUser as saveUserToStorage } from '@/lib/auth';

export function useProfile() {
    const [user, setUser] = useState({
        name: '',
        email: '',
        image: null,
        avatar_url: null,
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);

    // Fetch Profile
    const fetchProfile = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await api.get('/api/user/profile');
            if (
                response.data &&
                (response.data.success || response.data.data)
            ) {
                const userData = response.data.data || response.data;
                setUser({
                    name: userData.name || '',
                    email: userData.email || '',
                    avatar_url: userData.avatar_url || null,
                    image: null, // Reset file input
                });

                // Sync with localStorage & Notify Topbar
                saveUserToStorage(userData);
                window.dispatchEvent(new Event('user-updated'));
            }
        } catch (err) {
            console.error('Fetch Profile Error:', err);
            setError('Gagal memuat profil pengguna.');
        } finally {
            setLoading(false);
        }
    }, []);

    // Initial Load
    useEffect(() => {
        fetchProfile();
    }, [fetchProfile]);

    // Update Profile (Multipart)
    const updateProfile = async (formData) => {
        setLoading(true);
        setError(null);
        setSuccess(null);

        try {
            // Ensure method spoofing if needed by backend (Laravel often prefers _method=PUT on standard requests, but route is POST /profile)
            // Route: POST /profile (Auth Controller) -> Update
            const response = await api.post('/api/profile', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            if (response.data?.success) {
                setSuccess('Profil berhasil diperbarui!');
                // Refresh data to get new avatar URL
                await fetchProfile();
            } else {
                throw new Error(
                    response.data?.message || 'Gagal memperbarui profil.',
                );
            }
        } catch (err) {
            console.error('Update Profile Error:', err);
            if (err.response?.data?.errors) {
                // Format Laravel validation errors
                const messages = Object.values(err.response.data.errors)
                    .flat()
                    .join('\n');
                setError(messages);
            } else {
                setError(
                    err.response?.data?.message ||
                        'Terjadi kesalahan saat menyimpan profil.',
                );
            }
        } finally {
            setLoading(false);
        }
    };

    // Change Password
    const changePassword = async (data) => {
        setLoading(true);
        setError(null);
        setSuccess(null);

        try {
            // Route: POST /user/change-password
            const response = await api.post('/api/user/change-password', data);

            if (
                response.data?.success ||
                response.data?.message === 'Password changed successfully'
            ) {
                setSuccess('Password berhasil diubah!');
                return true;
            } else {
                throw new Error(
                    response.data?.message || 'Gagal mengubah password.',
                );
            }
        } catch (err) {
            console.error('Change Password Error:', err);
            if (err.response?.data?.errors) {
                const messages = Object.values(err.response.data.errors)
                    .flat()
                    .join('\n');
                setError(messages);
            } else {
                setError(
                    err.response?.data?.message ||
                        'Password lama salah atau tidak valid.',
                );
            }
            return false;
        } finally {
            setLoading(false);
        }
    };

    return {
        user,
        loading,
        error,
        success,
        fetchProfile,
        updateProfile,
        changePassword,
        clearMessages: () => {
            setError(null);
            setSuccess(null);
        },
    };
}
