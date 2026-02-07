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

                // Fetch all required data in parallel
                // Note: We use the existing endpoints as requested (FE-only merge)
                const [
                    statsRes,
                    chartRes,
                    recentRes,
                    productsRes,
                    cashiersRes,
                    performanceRes,
                ] = await Promise.all([
                    api.get('/api/admin/dashboard/stats', { params }),
                    api.get('/api/admin/dashboard/chart', { params }),
                    api.get('/api/admin/dashboard/recent-sales'), // Recent sales usually independent of filter but can be filtered if backend supports
                    api.get('/api/admin/reports/top-products', { params }),
                    api.get('/api/admin/reports/top-cashiers', { params }),
                    api.get('/api/admin/dashboard/performance', { params }),
                ]);

                const newStats = statsRes.data?.data;
                const newChart = Array.isArray(chartRes.data?.data)
                    ? chartRes.data.data
                    : Array.isArray(chartRes.data)
                      ? chartRes.data
                      : [];
                const newRecent = recentRes.data?.data || [];
                const newProducts = productsRes.data?.data || [];
                const newCashiers = cashiersRes.data?.data || [];
                const newPerformance = performanceRes.data?.data || [];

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
