import { useState, useEffect, useCallback } from 'react';
import api from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

export function useAdminUsers() {
    const { toast } = useToast();

    // Data States
    const [users, setUsers] = useState([]);
    const [roles, setRoles] = useState([]);
    const [meta, setMeta] = useState({
        current_page: 1,
        last_page: 1,
        per_page: 10,
        total: 0,
    });

    // UI States
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Filter States
    const [filters, setFilters] = useState({
        search: '',
        role_id: '',
        page: 1,
        per_page: 10,
    });

    // Debounce Logic
    const [debouncedFilters, setDebouncedFilters] = useState(filters);

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedFilters(filters);
        }, 500);
        return () => clearTimeout(handler);
    }, [filters]);

    // Fetch Roles
    const fetchRoles = useCallback(async () => {
        try {
            const response = await api.get('/api/admin/roles');
            setRoles(response.data?.data || []);
        } catch (err) {
            console.error('Fetch Roles Error:', err);
        }
    }, []);

    // Fetch Users
    const fetchUsers = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const params = {
                search: debouncedFilters.search,
                role_id: debouncedFilters.role_id,
                page: debouncedFilters.page,
                per_page: debouncedFilters.per_page,
            };

            const response = await api.get('/api/admin/users', { params });
            console.log('Admin Users Response:', response.data);

            // Handle both wrapped and unwrapped data
            // Typical structure with ApiResponse trait + Resource Collection:
            // response.data = { success: true, data: { data: [...], meta: {...} } }
            const rootData = response.data?.data;

            let items = [];
            let paginationMeta = null;

            if (Array.isArray(rootData)) {
                items = rootData;
            } else if (rootData?.data && Array.isArray(rootData.data)) {
                items = rootData.data;
                paginationMeta = rootData.meta || rootData;
            } else if (
                response.data?.data &&
                Array.isArray(response.data.data)
            ) {
                // Fallback
                items = response.data.data;
            }

            setUsers(items);

            const actualMeta = paginationMeta || rootData;
            if (
                actualMeta &&
                (actualMeta.current_page || actualMeta.meta?.current_page)
            ) {
                const m = actualMeta.meta || actualMeta;
                setMeta({
                    current_page: m.current_page,
                    last_page: m.last_page,
                    per_page: m.per_page,
                    total: m.total,
                });
            }
        } catch (err) {
            console.error('Fetch Users Error:', err);
            setError(err.response?.data?.message || 'Failed to load users');
        } finally {
            setLoading(false);
        }
    }, [debouncedFilters]);

    useEffect(() => {
        fetchUsers();
        fetchRoles();
    }, [fetchUsers, fetchRoles]);

    // CRUD Operations
    const createUser = async (userData) => {
        try {
            await api.post('/api/admin/users', userData);
            toast({
                title: 'Success',
                description: 'User created successfully',
            });
            fetchUsers();
            return true;
        } catch (err) {
            toast({
                variant: 'destructive',
                title: 'Error',
                description:
                    err.response?.data?.message || 'Failed to create user',
            });
            return false;
        }
    };

    const updateUser = async (id, userData) => {
        try {
            await api.put(`/api/admin/users/${id}`, userData);
            toast({
                title: 'Success',
                description: 'User updated successfully',
            });
            fetchUsers();
            return true;
        } catch (err) {
            toast({
                variant: 'destructive',
                title: 'Error',
                description:
                    err.response?.data?.message || 'Failed to update user',
            });
            return false;
        }
    };

    const deleteUser = async (id) => {
        if (!confirm('Are you sure you want to delete this user?')) return;
        try {
            await api.delete(`/api/admin/users/${id}`);
            toast({
                title: 'Success',
                description: 'User deleted successfully',
            });
            fetchUsers();
            return true;
        } catch (err) {
            toast({
                variant: 'destructive',
                title: 'Error',
                description:
                    err.response?.data?.message || 'Failed to delete user',
            });
            return false;
        }
    };

    const toggleUserStatus = async (id) => {
        try {
            await api.patch(`/api/admin/users/${id}/toggle-status`);
            toast({ title: 'Success', description: 'User status updated' });
            fetchUsers();
            return true;
        } catch (err) {
            toast({
                variant: 'destructive',
                title: 'Error',
                description:
                    err.response?.data?.message || 'Failed to update status',
            });
            return false;
        }
    };

    const setFilterValue = (key, value) => {
        setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));
    };

    const setPage = (page) => {
        setFilters((prev) => ({ ...prev, page }));
    };

    return {
        users,
        roles,
        meta,
        loading,
        error,
        filters,
        setFilterValue,
        setPage,
        createUser,
        updateUser,
        deleteUser,
        toggleUserStatus,
        reload: fetchUsers,
    };
}
