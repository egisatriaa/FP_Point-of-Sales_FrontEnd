'use client';

import React from 'react';
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    CardDescription,
} from '@/components/ui/card';
import { useAdminDashboard } from '@/hooks/useAdminDashboard';
import {
    Loader2,
    DollarSign,
    ShoppingBag,
    Users,
    Activity,
    RefreshCcw,
    Calendar,
    TrendingUp,
    Award,
    ChevronRight,
    Package,
} from 'lucide-react';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from 'recharts';
import {
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
    ChartLegend,
    ChartLegendContent,
} from '@/components/ui/chart';

export default function AdminDashboardPage() {
    const {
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
    } = useAdminDashboard();

    const formatCurrency = (val) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(val || 0);
    };

    const CHART_COLORS = [
        'var(--chart-1)',
        'var(--chart-2)',
        'var(--chart-3)',
        'var(--chart-4)',
        'var(--chart-5)',
    ];

    // Extract all unique cashier names across the entire performance dataset
    const cashierKeys = Array.from(
        new Set(
            (performanceData?.data || []).flatMap((entry) =>
                Object.keys(entry).filter((key) => key !== 'date'),
            ),
        ),
    );

    // Generate dynamic chart config for Shadcn
    const chartConfig = React.useMemo(() => {
        const config = {
            total: {
                label: 'Total Sales',
                color: 'var(--primary)',
            },
        };
        cashierKeys.forEach((name, index) => {
            config[name] = {
                label: name,
                color: `hsl(var(--chart-${(index % 5) + 1}))`,
            };
        });
        return config;
    }, [cashierKeys]);

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
                <p className="text-red-500 font-medium whitespace-pre-wrap text-center max-w-md">
                    Error loading dashboard: {error}
                </p>
                <Button onClick={refresh} variant="outline">
                    <RefreshCcw className="mr-2 h-4 w-4" /> Try Again
                </Button>
            </div>
        );
    }

    const StatCard = ({ title, value, icon: Icon, loading, subtitle }) => (
        <Card className="hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{title}</CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin text-primary" />
                ) : (
                    <>
                        <div className="text-2xl font-bold">{value}</div>
                        {subtitle && (
                            <p className="text-xs text-muted-foreground mt-1">
                                {subtitle}
                            </p>
                        )}
                    </>
                )}
            </CardContent>
        </Card>
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">
                        Dashboard Overview
                    </h2>
                    <p className="text-muted-foreground text-sm">
                        Comprehensive summary of your cafe business performance.
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <Select
                        value={period}
                        onValueChange={setPeriod}
                        disabled={loading}
                    >
                        <SelectTrigger className="w-[160px] bg-white">
                            <Calendar className="mr-2 h-4 w-4 text-muted-foreground" />
                            <SelectValue placeholder="Period" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="day">Today</SelectItem>
                            <SelectItem value="week">This Week</SelectItem>
                            <SelectItem value="month">This Month</SelectItem>
                            <SelectItem value="year">This Year</SelectItem>
                        </SelectContent>
                    </Select>
                    <Button
                        variant="outline"
                        size="icon"
                        onClick={refresh}
                        disabled={loading}
                    >
                        <RefreshCcw
                            className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`}
                        />
                    </Button>
                </div>
            </div>

            {/* Stats Summary Grid */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <StatCard
                    title="Total Revenue"
                    value={formatCurrency(stats?.total_revenue)}
                    icon={DollarSign}
                    loading={loading}
                    subtitle="Gross sales in this period"
                />
                <StatCard
                    title="Transactions"
                    value={stats?.total_transactions || 0}
                    icon={ShoppingBag}
                    loading={loading}
                    subtitle="Orders completed"
                />
                <StatCard
                    title="Items Sold"
                    value={stats?.products_sold || 0}
                    icon={Activity}
                    loading={loading}
                    subtitle="Total pieces sold"
                />
                <StatCard
                    title="Avg. Transaction"
                    value={formatCurrency(stats?.average_transaction)}
                    icon={Users}
                    loading={loading}
                    subtitle="Value per receipt"
                />
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
                {/* Revenue Chart Section */}
                <Card className="lg:col-span-4 shadow-sm border-none bg-white">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <div>
                            <CardTitle className="text-lg">
                                Revenue Overview
                            </CardTitle>
                            <CardDescription>
                                Daily sales progress for current period
                            </CardDescription>
                        </div>
                    </CardHeader>
                    <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
                        {loading ? (
                            <div className="h-[350px] flex items-center justify-center">
                                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                            </div>
                        ) : performanceData.data?.length > 0 ? (
                            <ChartContainer
                                config={chartConfig}
                                className="aspect-auto h-[350px] w-full"
                            >
                                <AreaChart
                                    data={performanceData.data}
                                    margin={{
                                        left: 12,
                                        right: 12,
                                        top: 10,
                                    }}
                                >
                                    <defs>
                                        {cashierKeys.map((cashier) => {
                                            const safeId = cashier.replace(
                                                /\s+/g,
                                                '-',
                                            );
                                            return (
                                                <linearGradient
                                                    key={`fill-${safeId}`}
                                                    id={`fill-${safeId}`}
                                                    x1="0"
                                                    y1="0"
                                                    x2="0"
                                                    y2="1"
                                                >
                                                    <stop
                                                        offset="5%"
                                                        stopColor={
                                                            chartConfig[cashier]
                                                                .color
                                                        }
                                                        stopOpacity={0.4}
                                                    />
                                                    <stop
                                                        offset="95%"
                                                        stopColor={
                                                            chartConfig[cashier]
                                                                .color
                                                        }
                                                        stopOpacity={0}
                                                    />
                                                </linearGradient>
                                            );
                                        })}
                                    </defs>
                                    <CartesianGrid
                                        vertical={false}
                                        strokeDasharray="3 3"
                                        stroke="rgba(0,0,0,0.05)"
                                    />
                                    <XAxis
                                        dataKey="date"
                                        tickLine={false}
                                        axisLine={false}
                                        tickMargin={12}
                                        minTickGap={32}
                                        fontSize={11}
                                        tickFormatter={(value) => {
                                            if (
                                                performanceData.grouping ===
                                                'week'
                                            )
                                                return value;
                                            if (
                                                performanceData.grouping ===
                                                'month'
                                            ) {
                                                const [year, month] =
                                                    value.split('-');
                                                const date = new Date(
                                                    year,
                                                    month - 1,
                                                );
                                                return date.toLocaleDateString(
                                                    'id-ID',
                                                    {
                                                        month: 'short',
                                                        year: '2-digit',
                                                    },
                                                );
                                            }
                                            const date = new Date(value);
                                            return date.toLocaleDateString(
                                                'id-ID',
                                                {
                                                    month: 'short',
                                                    day: 'numeric',
                                                },
                                            );
                                        }}
                                    />
                                    <YAxis hide />
                                    <ChartTooltip
                                        cursor={{
                                            stroke: 'rgba(0,0,0,0.1)',
                                            strokeWidth: 1,
                                        }}
                                        content={
                                            <ChartTooltipContent
                                                labelFormatter={(value) => {
                                                    if (
                                                        performanceData.grouping ===
                                                        'week'
                                                    )
                                                        return `Minggu ke-${value.split('-W')[1]}, ${value.split('-W')[0]}`;
                                                    if (
                                                        performanceData.grouping ===
                                                        'month'
                                                    ) {
                                                        const [year, month] =
                                                            value.split('-');
                                                        return new Date(
                                                            year,
                                                            month - 1,
                                                        ).toLocaleDateString(
                                                            'id-ID',
                                                            {
                                                                month: 'long',
                                                                year: 'numeric',
                                                            },
                                                        );
                                                    }
                                                    return new Date(
                                                        value,
                                                    ).toLocaleDateString(
                                                        'id-ID',
                                                        {
                                                            weekday: 'long',
                                                            day: 'numeric',
                                                            month: 'long',
                                                            year: 'numeric',
                                                        },
                                                    );
                                                }}
                                                formatter={(value, name) => (
                                                    <div className="flex items-center justify-between w-full gap-8">
                                                        <div className="flex items-center gap-2">
                                                            <div
                                                                className="h-2 w-2 rounded-full"
                                                                style={{
                                                                    backgroundColor:
                                                                        chartConfig[
                                                                            name
                                                                        ]
                                                                            ?.color,
                                                                }}
                                                            />
                                                            <span className="text-zinc-500">
                                                                {
                                                                    chartConfig[
                                                                        name
                                                                    ]?.label
                                                                }
                                                            </span>
                                                        </div>
                                                        <span className="font-bold tabular-nums">
                                                            {formatCurrency(
                                                                value,
                                                            )}
                                                        </span>
                                                    </div>
                                                )}
                                                indicator="dot"
                                            />
                                        }
                                    />
                                    {cashierKeys.map((cashier) => (
                                        <Area
                                            key={cashier}
                                            dataKey={cashier}
                                            type="monotone"
                                            fill={`url(#fill-${cashier.replace(/\s+/g, '-')})`}
                                            fillOpacity={1}
                                            stroke={chartConfig[cashier].color}
                                            strokeWidth={2}
                                            activeDot={{ r: 4, strokeWidth: 0 }}
                                            connectNulls
                                        />
                                    ))}
                                    <ChartLegend
                                        content={<ChartLegendContent />}
                                        verticalAlign="top"
                                    />
                                </AreaChart>
                            </ChartContainer>
                        ) : (
                            <div className="h-[350px] flex items-center justify-center text-muted-foreground border-2 border-dashed rounded-lg">
                                No trend data available for this range
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Recent Sales Section */}
                <Card className="lg:col-span-3 shadow-sm border-none bg-white">
                    <CardHeader>
                        <CardTitle className="text-lg">Recent Sales</CardTitle>
                        <CardDescription>
                            Last 5 completed transactions
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {loading ? (
                            <div className="flex justify-center p-8">
                                <Loader2 className="h-6 w-6 animate-spin text-primary" />
                            </div>
                        ) : recentSales.length === 0 ? (
                            <div className="text-center text-muted-foreground p-8 bg-zinc-50 rounded-lg border border-dashed">
                                No recent sales found
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {recentSales.slice(0, 5).map((sale) => (
                                    <div
                                        key={sale.id}
                                        className="flex items-center justify-between p-3 rounded-lg hover:bg-zinc-50 transition-colors border border-transparent hover:border-zinc-200"
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700">
                                                <ShoppingBag className="h-5 w-5" />
                                            </div>
                                            <div className="flex flex-col">
                                                <p className="text-sm font-bold">
                                                    #{sale.transaction_code}
                                                </p>
                                                <p className="text-[10px] text-muted-foreground">
                                                    {new Date(
                                                        sale.created_at,
                                                    ).toLocaleString('id-ID', {
                                                        day: 'numeric',
                                                        month: 'short',
                                                        hour: '2-digit',
                                                        minute: '2-digit',
                                                    })}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-sm font-bold text-primary">
                                                {formatCurrency(
                                                    sale.total_price,
                                                )}
                                            </p>
                                            <p className="text-[10px] text-zinc-400 capitalize">
                                                {sale.cashier_name}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Rankings Section - Merged from Reports */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
                {/* Top Selling Products */}
                <Card className="lg:col-span-4 shadow-sm border-none bg-white">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <TrendingUp className="h-5 w-5 text-emerald-500" />
                            Best Selling Products
                        </CardTitle>
                        <CardDescription>
                            Items with highest sales volume in this period
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {loading ? (
                            <div className="h-[300px] flex items-center justify-center">
                                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                            </div>
                        ) : topProducts.length === 0 ? (
                            <div className="h-[300px] flex items-center justify-center text-muted-foreground border-2 border-dashed rounded-lg">
                                No performance data for this period
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {topProducts.slice(0, 10).map((item, idx) => (
                                    <div
                                        key={item.product_id}
                                        className="flex items-center justify-between p-3 rounded-lg hover:bg-zinc-50 transition-colors border border-zinc-100"
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className="flex h-8 w-8 items-center justify-center rounded bg-zinc-100 text-zinc-900 text-xs font-black">
                                                {idx + 1}
                                            </div>
                                            <div>
                                                <p className="text-sm font-semibold truncate max-w-[150px] lg:max-w-[200px]">
                                                    {item.product_name}
                                                </p>
                                                <div className="flex items-center gap-2 mt-0.5">
                                                    <Badge
                                                        variant="outline"
                                                        className="text-[9px] px-1.5 py-0 h-4 font-medium opacity-70"
                                                    >
                                                        ID: #{item.product_id}
                                                    </Badge>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-6">
                                            <div className="text-right">
                                                <p className="text-xs font-medium text-muted-foreground">
                                                    Qty
                                                </p>
                                                <p className="text-sm font-bold">
                                                    {item.total_quantity}
                                                </p>
                                            </div>
                                            <div className="text-right w-[100px]">
                                                <p className="text-xs font-medium text-muted-foreground">
                                                    Revenue
                                                </p>
                                                <p className="text-sm font-bold text-emerald-600">
                                                    {formatCurrency(
                                                        item.total_revenue,
                                                    )}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Staff Performance */}
                <Card className="lg:col-span-3 shadow-sm border-none bg-white">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <Award className="h-5 w-5 text-amber-500" />
                            Top Performers
                        </CardTitle>
                        <CardDescription>
                            Staff ranking by transaction count
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {loading ? (
                            <div className="h-[300px] flex items-center justify-center">
                                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                            </div>
                        ) : topCashiers.length === 0 ? (
                            <div className="h-[300px] flex items-center justify-center text-muted-foreground border-2 border-dashed rounded-lg">
                                No activity recorded
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {topCashiers.map((cashier, idx) => (
                                    <div
                                        key={cashier.user_id}
                                        className="flex items-center gap-4 p-3 rounded-xl bg-zinc-50 border border-zinc-100"
                                    >
                                        <div className="relative">
                                            <div
                                                className={`flex h-10 w-10 items-center justify-center rounded-full font-bold text-white text-xs ${
                                                    idx === 0
                                                        ? 'bg-amber-400'
                                                        : idx === 1
                                                          ? 'bg-zinc-400'
                                                          : idx === 2
                                                            ? 'bg-amber-700/80'
                                                            : 'bg-zinc-200 text-zinc-500'
                                                }`}
                                            >
                                                {idx + 1}
                                            </div>
                                            {idx === 0 && (
                                                <div className="absolute -top-1 -right-1 bg-white rounded-full p-0.5 shadow-sm">
                                                    <Award className="h-3 w-3 text-amber-500 fill-amber-500" />
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-black truncate">
                                                {cashier.cashier_name}
                                            </p>
                                            <div className="flex items-center gap-3 mt-1">
                                                <div className="flex flex-col">
                                                    <span className="text-[9px] uppercase tracking-tighter text-zinc-400 font-bold">
                                                        Orders
                                                    </span>
                                                    <span className="text-xs font-black">
                                                        {
                                                            cashier.total_transactions
                                                        }
                                                    </span>
                                                </div>
                                                <div className="flex h-4 w-px bg-zinc-200" />
                                                <div className="flex flex-col">
                                                    <span className="text-[9px] uppercase tracking-tighter text-zinc-400 font-bold">
                                                        Sales
                                                    </span>
                                                    <span className="text-xs font-black text-primary">
                                                        {formatCurrency(
                                                            cashier.total_sales,
                                                        )}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        <ChevronRight className="h-4 w-4 text-zinc-300" />
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
