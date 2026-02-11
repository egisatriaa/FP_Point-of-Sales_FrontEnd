import { useState, useEffect, useCallback } from 'react';
import api from '@/lib/api';

export function useTransactions() {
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

    // Debounce Logic for Search
    const [debouncedFilters, setDebouncedFilters] = useState(filters);

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedFilters((prev) => ({
                ...prev,
                search: filters.search,
                date_from: filters.date_from,
                date_to: filters.date_to,
                page: filters.page, // Update page immediately? No, usually new filter resets page.
                // But if only page changed, we update immediately.
            }));
        }, 500);

        return () => clearTimeout(handler);
    }, [filters.search, filters.date_from, filters.date_to, filters.page]);

    // Fetch Logic
    const fetchTransactions = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const params = {
                search: debouncedFilters.search,
                date_from: debouncedFilters.date_from,
                date_to: debouncedFilters.date_to,
                page: debouncedFilters.page,
                per_page: debouncedFilters.per_page,
            };

            // Clean undefined/empty params
            Object.keys(params).forEach((key) => {
                if (params[key] === '' || params[key] === null) {
                    delete params[key];
                }
            });

            const response = await api.get('/api/transactions/my', { params });

            // Backend Response Structure:
            // { success: true, data: [...], meta: { ... } }
            const transactionsData = response.data?.data;
            const metaData = response.data?.meta;

            if (Array.isArray(transactionsData)) {
                setTransactions(transactionsData);

                if (metaData) {
                    if (metaData) {
                        const current_page = Number(metaData.current_page || 1);
                        const per_page = Number(metaData.per_page || 10);
                        const total = Number(metaData.total || 0);
                        const last_page =
                            Number(metaData.last_page) ||
                            Math.ceil(total / per_page);

                        // Calculate manually if missing from API
                        const from =
                            metaData.from ||
                            (total === 0
                                ? 0
                                : (current_page - 1) * per_page + 1);
                        const to =
                            metaData.to ||
                            (total === 0
                                ? 0
                                : Math.min(from + per_page - 1, total));

                        setMeta({
                            current_page,
                            last_page,
                            per_page,
                            total,
                            from,
                            to,
                        });
                    }
                }
            } else {
                setTransactions([]);
            }
        } catch (err) {
            console.error('Fetch Transactions Error:', err);
            setError(
                err.response?.data?.message || 'Gagal memuat riwayat transaksi',
            );
            setTransactions([]);
        } finally {
            setLoading(false);
        }
    }, [debouncedFilters]);

    // Trigger Fetch on Debounced Filters Change
    useEffect(() => {
        fetchTransactions();
    }, [fetchTransactions]);

    // Helper to update filter
    const setFilterValue = (key, value) => {
        setFilters((prev) => ({
            ...prev,
            [key]: value,
            page: 1, // Reset to page 1 on filter change
        }));
    };

    const setPage = (page) => {
        setFilters((prev) => ({ ...prev, page }));
    };

    // Detail Fetcher (On Demand)
    const fetchTransactionDetail = async (idOrCode) => {
        try {
            const response = await api.get(`/api/transactions/my/${idOrCode}`);
            return response.data?.data; // Return the full detail object
        } catch (err) {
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
