import { useState, useEffect, useCallback, useRef } from 'react';
import api from '@/lib/api';

export function useDashboard() {
    // --- STATE MANAGEMENT ---
    // 1. Stats State
    const [stats, setStats] = useState({
        data: null,
        loading: true,
        error: null,
    });

    // 2. Chart State
    const [chart, setChart] = useState({
        data: [],
        loading: true,
        error: null,
    });
    // Chart Cache (Ref to persist across renders without triggering re-render)
    const chartCache = useRef({});
    // Filter State
    const [chartRange, setChartRange] = useState('7d');

    // 3. Recent Sales State
    const [recentSales, setRecentSales] = useState({
        data: [],
        loading: true,
        error: null,
    });

    // Abort Controller Ref for Race Condition Protection
    const abortControllerRef = useRef(null);

    // --- FETCH FUNCTIONS ---

    // A. Fetch Stats (Independent)
    const fetchStats = useCallback(async () => {
        setStats((prev) => ({ ...prev, loading: true, error: null }));
        try {
            const response = await api.get('/api/cashier/dashboard/stats');
            if (response.data?.success && response.data?.data) {
                setStats({
                    data: response.data.data,
                    loading: false,
                    error: null,
                });
            } else {
                throw new Error('Invalid data format');
            }
        } catch (err) {
            console.error('Fetch Stats Error:', err);
            handleError(err, setStats);
        }
    }, []);

    // B. Fetch Recent Sales (Independent)
    const fetchRecentSales = useCallback(async () => {
        setRecentSales((prev) => ({ ...prev, loading: true, error: null }));
        try {
            const response = await api.get(
                '/api/cashier/dashboard/recent-sales',
            );
            if (response.data?.success && Array.isArray(response.data?.data)) {
                setRecentSales({
                    data: response.data.data,
                    loading: false,
                    error: null,
                });
            } else {
                setRecentSales({ data: [], loading: false, error: null }); // Safe fallback
            }
        } catch (err) {
            console.error('Fetch Recent Sales Error:', err);
            handleError(err, setRecentSales);
        }
    }, []);

    // C. Fetch Chart (Dependent on Range + Cache + Race Guard)
    const fetchChart = useCallback(async (range) => {
        // 1. Check Cache first
        if (chartCache.current[range]) {
            setChart({
                data: chartCache.current[range],
                loading: false,
                error: null,
            });
            return;
        }

        // 2. Cancel previous request if exists
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
        }

        // 3. Create new controller
        const controller = new AbortController();
        abortControllerRef.current = controller;

        setChart((prev) => ({ ...prev, loading: true, error: null }));

        try {
            // Add minimum loading time to prevent flicker
            const [response] = await Promise.all([
                api.get('/api/cashier/dashboard/chart', {
                    params: { range },
                    signal: controller.signal,
                }),
                new Promise((resolve) => setTimeout(resolve, 500)), // Min 500ms loading
            ]);

            // Handle success
            const data = response.data;
            const validData = Array.isArray(data)
                ? data
                : Array.isArray(data?.data)
                  ? data.data
                  : [];

            // 4. Update State & Cache
            chartCache.current[range] = validData; // Store in cache
            setChart({
                data: validData,
                loading: false,
                error: null,
            });
        } catch (err) {
            // Check for cancellation
            if (err.name === 'Canceled' || err.code === 'ERR_CANCELED') {
                // Ignore errors from cancelled requests
                return;
            }
            console.error('Fetch Chart Error:', err);
            setChart((prev) => ({
                ...prev,
                loading: false,
                error: 'Gagal memuat grafik',
            }));
        }
    }, []);

    // --- HELPER: Unified Error Handler ---
    const handleError = (error, stateSetter) => {
        // Check for 401 Unauthorized
        if (error.response?.status === 401) {
            // Let the global interceptor handle redirect, or do it here
            window.location.href = '/login'; // Force redirect
            return;
        }

        stateSetter((prev) => ({
            ...prev,
            loading: false,
            error: error.message || 'Terjadi kesalahan',
        }));
    };

    // --- EFFECTS ---

    // Initial Load (Stats & Recent Sales)
    useEffect(() => {
        fetchStats();
        fetchRecentSales();
    }, [fetchStats, fetchRecentSales]);

    // Chart Load (When range changes)
    useEffect(() => {
        fetchChart(chartRange);
    }, [chartRange, fetchChart]);

    return {
        stats,
        chart,
        recentSales,
        chartRange,
        setChartRange,
        refreshStats: fetchStats,
        refreshRecent: fetchRecentSales,
        refreshChart: () => {
            // Clear cache for current range to force refetch
            delete chartCache.current[chartRange];
            fetchChart(chartRange);
        },
    };
}
