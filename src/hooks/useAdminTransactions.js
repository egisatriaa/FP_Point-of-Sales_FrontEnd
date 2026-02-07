import { useState, useEffect, useCallback } from 'react';
import api from '@/lib/api';

export function useAdminTransactions() {
    // Data States
    const [transactions, setTransactions] = useState([]);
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
        date_from: '',
        date_to: '',
        page: 1,
        per_page: 10,
    });

    // Debounce Logic for Search/Filters
    const [debouncedFilters, setDebouncedFilters] = useState(filters);

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedFilters(filters);
        }, 500);

        return () => clearTimeout(handler);
    }, [filters]);

    // Fetch Logic
    const fetchTransactions = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const params = {
                search: debouncedFilters.search,
                start_date: debouncedFilters.date_from,
                end_date: debouncedFilters.date_to,
                page: debouncedFilters.page,
                per_page: debouncedFilters.per_page,
            };

            // Clean undefined/empty params
            Object.keys(params).forEach((key) => {
                if (params[key] === '' || params[key] === null) {
                    delete params[key];
                }
            });

            const response = await api.get('/api/admin/transactions', {
                params,
            });

            const transactionsData = response.data?.data;
            const metaData = response.data?.meta;

            if (Array.isArray(transactionsData)) {
                setTransactions(transactionsData);
            } else if (
                response.data?.success &&
                Array.isArray(response.data.data?.data)
            ) {
                // Handle Laravel pagination nested data if structure is different
                setTransactions(response.data.data.data);
            } else {
                setTransactions([]);
            }

            // Handle Pagination Meta from Laravel
            const actualMeta = metaData || response.data?.data;
            if (actualMeta && actualMeta.current_page) {
                setMeta({
                    current_page: Number(actualMeta.current_page || 1),
                    last_page: Number(actualMeta.last_page || 1),
                    per_page: Number(actualMeta.per_page || 10),
                    total: Number(actualMeta.total || 0),
                });
            }
        } catch (err) {
            console.error('Fetch Admin Transactions Error:', err);
            setError(
                err.response?.data?.message ||
                    'Failed to load global transactions',
            );
        } finally {
            setLoading(false);
        }
    }, [debouncedFilters]);

    // Trigger Fetch
    useEffect(() => {
        fetchTransactions();
    }, [fetchTransactions]);

    // Helper to update filter
    const setFilterValue = (key, value) => {
        setFilters((prev) => ({
            ...prev,
            [key]: value,
            page: 1, // Reset to page 1 on filter/search
        }));
    };

    const setPage = (page) => {
        setFilters((prev) => ({ ...prev, page }));
    };

    // Detail Fetcher
    const fetchTransactionDetail = async (id) => {
        try {
            const response = await api.get(`/api/admin/transactions/${id}`);
            return response.data?.data;
        } catch (err) {
            console.error('Fetch Transaction Detail Error:', err);
            throw err;
        }
    };

    return {
        transactions,
        meta,
        loading,
        error,
        filters,
        setFilterValue,
        setPage,
        reload: fetchTransactions,
        fetchTransactionDetail,
    };
}
