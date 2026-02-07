import { useState, useCallback, useEffect } from 'react';
import api from '@/lib/api';
import { toast } from '@/hooks/use-toast';

export function useAdminCategories() {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchCategories = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await api.get('/api/admin/categories');
            if (response.data?.success) {
                setCategories(response.data?.data || []);
            } else {
                setCategories([]);
            }
        } catch (err) {
            console.error('Fetch Categories Error:', err);
            setError('Failed to load categories');
            // Toast is optional here, maybe just log it to avoid spam on load
        } finally {
            setLoading(false);
        }
    }, []);

    const createCategory = async (data) => {
        try {
            const response = await api.post('/api/admin/categories', data);
            if (response.data?.success) {
                toast({
                    title: 'Success',
                    description: 'Category created successfully.',
                });
                fetchCategories();
                return true;
            }
            return false;
        } catch (err) {
            const msg =
                err.response?.data?.message || 'Failed to create category.';
            // Handle Laravel 422 structure if possible, though usually it's in errors object
            // Simple fallback for now, extensive 422 handling is in products
            toast({
                variant: 'destructive',
                title: 'Error',
                description: msg,
            });
            return false;
        }
    };

    const updateCategory = async (id, data) => {
        try {
            const response = await api.put(`/api/admin/categories/${id}`, data);
            if (response.data?.success) {
                toast({
                    title: 'Success',
                    description: 'Category updated successfully.',
                });
                fetchCategories();
                return true;
            }
            return false;
        } catch (err) {
            const msg =
                err.response?.data?.message || 'Failed to update category.';
            toast({
                variant: 'destructive',
                title: 'Error',
                description: msg,
            });
            return false;
        }
    };

    const deleteCategory = async (id) => {
        try {
            const response = await api.delete(`/api/admin/categories/${id}`);
            if (response.data?.success) {
                toast({
                    title: 'Success',
                    description: 'Category deleted successfully.',
                });
                fetchCategories();
                return true;
            }
            return false;
        } catch (err) {
            const msg =
                err.response?.data?.message || 'Failed to delete category.';
            toast({
                variant: 'destructive',
                title: 'Error',
                description: msg,
            });
            return false;
        }
    };

    useEffect(() => {
        fetchCategories();
    }, [fetchCategories]);

    return {
        categories,
        loading,
        error,
        fetchCategories,
        createCategory,
        updateCategory,
        deleteCategory,
    };
}
