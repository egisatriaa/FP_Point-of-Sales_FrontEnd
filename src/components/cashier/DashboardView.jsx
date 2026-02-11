import React from 'react';
import { Area, AreaChart, CartesianGrid, XAxis } from 'recharts';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    ChartContainer,
    ChartLegend,
    ChartLegendContent,
    ChartTooltip,
    ChartTooltipContent,
} from '@/components/ui/chart';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    DollarSign,
    CreditCard,
    Users,
    Activity,
    ShoppingBag,
    Loader2,
    RefreshCw,
} from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { useDashboard } from '@/hooks/useDashboard';

// --- SUB-COMPONENTS ---

const StatsCard = ({
    title,
    value,
    description,
    icon: Icon,
    loading,
    error,
}) => {
    return (
        <Card className="border-t-4 border-t-primary shadow-sm relative overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                    {title}
                </CardTitle>
                <Icon className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
                {loading ? (
                    <div className="space-y-2">
                        <Skeleton className="h-8 w-24" />
                        <Skeleton className="h-4 w-32" />
                    </div>
                ) : error ? (
                    <p className="text-xs text-red-500">Gagal memuat data</p>
                ) : (
                    <>
                        <div className="text-2xl font-bold tabular-nums text-foreground truncate">
                            {value}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            {description}
                        </p>
                    </>
                )}
            </CardContent>
        </Card>
    );
};

const chartConfig = {
    visitors: {
        label: 'Total',
    },
    total_sales: {
        label: 'Sales: \u00A0\u00A0',
        color: 'var(--chart-1)',
    },
};

const ChartAreaInteractive = ({
    data,
    loading,
    error,
    range,
    onRangeChange,
    onRetry,
}) => {
    // Determine title based on range
    const rangeLabels = {
        '7d': 'Last 7 Days',
        '30d': 'Last 30 Days',
        '90d': 'Last 3 Months',
    };

    return (
        <Card className="col-span-4 lg:col-span-3 relative">
            <CardHeader className="flex items-center gap-2 space-y-0 border-b py-5 sm:flex-row">
                <div className="grid flex-1 gap-1">
                    <CardTitle>Sales Chart</CardTitle>
                    <CardDescription>
                        Revenue trend for {rangeLabels[range]}
                    </CardDescription>
                </div>
                <Select value={range} onValueChange={onRangeChange}>
                    <SelectTrigger
                        className="w-[160px] rounded-lg sm:ml-auto"
                        aria-label="Select a value"
                        disabled={loading && data.length === 0} // Disable only if initial load
                    >
                        <SelectValue placeholder="Select range" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl">
                        <SelectItem value="7d">Last 7 days</SelectItem>
                        <SelectItem value="30d">Last 30 days</SelectItem>
                        <SelectItem value="90d">Last 3 months</SelectItem>
                    </SelectContent>
                </Select>
            </CardHeader>
            <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6 relative min-h-[250px] flex items-center justify-center">
                {/* Error State */}
                {error && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/80 z-10 p-4 text-center">
                        <p className="text-sm text-red-500 mb-2">{error}</p>
                        <Button variant="outline" size="sm" onClick={onRetry}>
                            <RefreshCw className="w-4 h-4 mr-2" /> Try Again
                        </Button>
                    </div>
                )}

                {/* Loading Overlay (if data exists but refreshing) */}
                {loading && data.length > 0 && (
                    <div className="absolute top-2 right-2 z-10">
                        <Loader2 className="h-4 w-4 animate-spin text-primary" />
                    </div>
                )}

                {/* Initial Loading Skeleton */}
                {loading && data.length === 0 && !error ? (
                    <div className="w-full h-[250px] flex items-end justify-between gap-2">
                        {Array.from({ length: 7 }).map((_, i) => (
                            <Skeleton
                                key={i}
                                className={`w-full h-[${20 + i * 10}%] rounded-t-lg`}
                            />
                        ))}
                    </div>
                ) : data.length === 0 && !loading && !error ? (
                    <div className="text-center text-muted-foreground text-sm">
                        No chart data available for this range.
                    </div>
                ) : (
                    <ChartContainer
                        config={chartConfig}
                        className="aspect-auto h-[250px] w-full"
                    >
                        <AreaChart data={data}>
                            <defs>
                                <linearGradient
                                    id="fillSales"
                                    x1="0"
                                    y1="0"
                                    x2="0"
                                    y2="1"
                                >
                                    <stop
                                        offset="5%"
                                        stopColor="var(--color-total_sales)"
                                        stopOpacity={0.8}
                                    />
                                    <stop
                                        offset="95%"
                                        stopColor="var(--color-total_sales)"
                                        stopOpacity={0.1}
                                    />
                                </linearGradient>
                            </defs>
                            <CartesianGrid vertical={false} />
                            <XAxis
                                dataKey="date"
                                tickLine={false}
                                axisLine={false}
                                tickMargin={8}
                                minTickGap={32}
                                tickFormatter={(value) => {
                                    const date = new Date(value);
                                    return date.toLocaleDateString('en-US', {
                                        month: 'short',
                                        day: 'numeric',
                                    });
                                }}
                            />
                            <ChartTooltip
                                cursor={false}
                                content={
                                    <ChartTooltipContent
                                        labelFormatter={(value) => {
                                            return new Date(
                                                value,
                                            ).toLocaleDateString('en-US', {
                                                month: 'short',
                                                day: 'numeric',
                                            });
                                        }}
                                        indicator="dot"
                                    />
                                }
                            />
                            <Area
                                dataKey="total_sales"
                                type="natural"
                                fill="url(#fillSales)"
                                stroke="var(--color-total_sales)"
                                stackId="a"
                            />
                            <ChartLegend content={<ChartLegendContent />} />
                        </AreaChart>
                    </ChartContainer>
                )}
            </CardContent>
        </Card>
    );
};

const RecentSales = ({ data, loading, error, onRetry }) => {
    return (
        <Card className="col-span-4 lg:col-span-1 flex flex-col h-full">
            <CardHeader className="shrink-0">
                <CardTitle>Recent Sales</CardTitle>
                <CardDescription>
                    Latest transactions from cashier
                </CardDescription>
            </CardHeader>
            <CardContent className="flex-1 overflow-auto min-h-[300px]">
                {loading && data.length === 0 ? (
                    <div className="space-y-4">
                        {[1, 2, 3, 4, 5].map((i) => (
                            <div key={i} className="flex items-center gap-4">
                                <Skeleton className="h-9 w-9 rounded-full" />
                                <div className="space-y-2 flex-1">
                                    <Skeleton className="h-4 w-24" />
                                    <Skeleton className="h-3 w-32" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : error ? (
                    <div className="h-full flex flex-col items-center justify-center text-center p-4">
                        <AlertTitle className="text-red-500 mb-2">
                            Error Loading
                        </AlertTitle>
                        <Button variant="outline" size="sm" onClick={onRetry}>
                            <RefreshCw className="w-4 h-4 mr-2" /> Retry
                        </Button>
                    </div>
                ) : data.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
                        No recent sales found.
                    </div>
                ) : (
                    <div className="space-y-8 lg:text-xs">
                        {data.map((sale, i) => {
                            // Safe initals
                            const name = sale.cashier_name || 'User';
                            const initials = name
                                .split(' ')
                                .map((n) => n[0])
                                .join('')
                                .toUpperCase()
                                .substring(0, 2);

                            // Format Currency
                            const amount = new Intl.NumberFormat('id-ID', {
                                style: 'currency',
                                currency: 'IDR',
                                minimumFractionDigits: 0,
                            }).format(sale.amount || 0);

                            return (
                                <div key={i} className="flex items-center">
                                    <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary mr-4">
                                        {initials}
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-sm font-medium leading-none">
                                            {sale.transaction_code}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {sale.cashier_name} • {sale.time}
                                        </p>
                                    </div>
                                    <div className="ml-auto font-medium tabular-nums text-foreground">
                                        {amount}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </CardContent>
        </Card>
    );
};

// --- MAIN COMPONENT ---

export default function DashboardView() {
    const {
        stats,
        chart,
        recentSales,
        chartRange,
        setChartRange,
        refreshStats,
        refreshRecent,
        refreshChart,
    } = useDashboard();

    // Helper formatter
    const formatCurrency = (val) =>
        new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(val || 0);

    return (
        <div className="h-full p-6 overflow-y-auto bg-muted/40 space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
                <div className="text-sm text-muted-foreground">
                    Cashier Overview
                </div>
            </div>

            {/* STATS CARDS */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <StatsCard
                    title="Total Revenue"
                    value={formatCurrency(stats.data?.total_revenue)}
                    description="Total pendapatan periode ini"
                    icon={DollarSign}
                    loading={stats.loading}
                    error={stats.error}
                />
                <StatsCard
                    title="Total Transaksi"
                    value={stats.data?.total_transactions || 0}
                    description="Transaksi berhasil"
                    icon={CreditCard}
                    loading={stats.loading}
                    error={stats.error}
                />
                <StatsCard
                    title="Produk Terjual"
                    value={stats.data?.products_sold || 0}
                    description="Total items checkout"
                    icon={ShoppingBag}
                    loading={stats.loading}
                    error={stats.error}
                />
                {/* Active Sales Removed per plan as backend doesn't support it clearly yet */}
            </div>

            {/* CHARTS & RECENT SALES */}
            <div className="grid gap-4 grid-cols-1 lg:grid-cols-4">
                <ChartAreaInteractive
                    data={chart.data}
                    loading={chart.loading}
                    error={chart.error}
                    range={chartRange}
                    onRangeChange={setChartRange}
                    onRetry={() => refreshChart()}
                />
                <RecentSales
                    data={recentSales.data}
                    loading={recentSales.loading}
                    error={recentSales.error}
                    onRetry={() => refreshRecent()}
                />
            </div>
        </div>
    );
}
