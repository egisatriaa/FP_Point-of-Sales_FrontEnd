import { useState, useEffect, useCallback, useRef } from 'react';
import api from '@/lib/api';

export function useAdminDashboard() {
    // --- STATE MANAGEMENT ---
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Data States
    const [stats, setStats] = useState(null);
    const [chartData, setChartData] = useState([]);
    const [recentSales, setRecentSales] = useState([]);
    const [topProducts, setTopProducts] = useState([]);
    const [topCashiers, setTopCashiers] = useState([]);
    const [performanceData, setPerformanceData] = useState([]);

    // Filter State
    const [period, setPeriod] = useState('month'); // day, week, month, year

    // Cache to prevent redundant fetches
    const cache = useRef({});

    // --- FETCH FUNCTIONS ---

    const fetchAllData = useCallback(
        async (forceRefresh = false) => {
            const cacheKey = period;

            if (!forceRefresh && cache.current[cacheKey]) {
                const cached = cache.current[cacheKey];
                setStats(cached.stats);
                setChartData(cached.chart);
                setRecentSales(cached.recent);
                setTopProducts(cached.products);
                setTopCashiers(cached.cashiers);
                setPerformanceData(cached.performance || []);
                setLoading(false);
                return;
            }

            setLoading(true);
            setError(null);

            try {
                const params = { period };

                // Fetch consolidated overview data
                const response = await api.get(
                    '/api/admin/dashboard/overview',
                    { params },
                );
                const overview = response.data?.data;

                if (!overview) throw new Error('Data overview tidak ditemukan');

                // Extract data from consolidated response
                const newStats = overview.stats;
                const newChart = Array.isArray(overview.chart)
                    ? overview.chart
                    : [];
                const newRecent = overview.recent_sales || [];
                const newProducts = overview.top_products || [];
                const newCashiers = overview.top_cashiers || [];
                const newPerformance = overview.performance || {
                    data: [],
                    grouping: 'day',
                };

                // Update States
                setStats(newStats);
                setChartData(newChart);
                setRecentSales(newRecent);
                setTopProducts(newProducts);
                setTopCashiers(newCashiers);
                setPerformanceData(newPerformance);

                // Update Cache
                cache.current[cacheKey] = {
                    stats: newStats,
                    chart: newChart,
                    recent: newRecent,
                    products: newProducts,
                    cashiers: newCashiers,
                    performance: newPerformance,
                };
            } catch (err) {
                console.error('Final Dashboard Fetch Error:', err);
                setError(
                    err.response?.data?.message ||
                        'Failed to load dashboard data',
                );
            } finally {
                setLoading(false);
            }
        },
        [period],
    );

    // --- EFFECTS ---

    useEffect(() => {
        fetchAllData();
    }, [fetchAllData]);

    const refresh = () => fetchAllData(true);

    return {
        loading,
        error,
        stats,
        chartData,
        recentSales,
        topProducts,
        topCashiers,
        performanceData,
        period,
        setPeriod,
        refresh,
    };
}
