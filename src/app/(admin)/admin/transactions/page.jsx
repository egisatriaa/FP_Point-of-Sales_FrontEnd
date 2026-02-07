'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetDescription,
} from '@/components/ui/sheet';
import { Search, Eye, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/ui/data-table';
import { useAdminTransactions } from '@/hooks/useAdminTransactions';

export default function AdminTransactionsPage() {
    const {
        transactions,
        meta,
        loading,
        filters,
        setFilterValue,
        setPage,
        fetchTransactionDetail,
    } = useAdminTransactions();

    const [selectedTransaction, setSelectedTransaction] = useState(null);
    const [transactionDetail, setTransactionDetail] = useState(null);
    const [detailLoading, setDetailLoading] = useState(false);
    const [isSheetOpen, setIsSheetOpen] = useState(false);

    const handleViewDetail = async (transaction) => {
        setSelectedTransaction(transaction);
        setTransactionDetail(null);
        setIsSheetOpen(true);
        setDetailLoading(true);

        try {
            const id = transaction.transaction_id || transaction.id;
            const detail = await fetchTransactionDetail(id);
            setTransactionDetail(detail);
        } catch (err) {
            console.error('Failed to fetch detail', err);
        } finally {
            setDetailLoading(false);
        }
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(amount);
    };

    const getStatusColor = (status) => {
        switch (status?.toLowerCase()) {
            case 'completed':
            case 'success':
                return 'bg-green-100 text-green-700 border-green-200';
            case 'pending':
                return 'bg-yellow-100 text-yellow-700 border-yellow-200';
            case 'failed':
            case 'failure':
                return 'bg-red-100 text-red-700 border-red-200';
            default:
                return 'bg-gray-100 text-gray-700 border-gray-200';
        }
    };

    const columns = [
        {
            header: 'Code',
            accessorKey: 'transaction_code',
            className: 'font-mono font-medium',
        },
        {
            header: 'Date',
            accessorKey: 'transaction_date',
        },
        {
            header: 'Cashier',
            accessorKey: 'cashier',
            className: 'font-medium text-blue-600',
        },
        {
            header: 'Total',
            cell: (row) => (
                <span className="font-semibold">
                    {formatCurrency(row.total_amount)}
                </span>
            ),
        },
        {
            header: 'Status',
            cell: (row) => (
                <Badge
                    variant="outline"
                    className={`capitalize ${getStatusColor(row.status)}`}
                >
                    {row.status || 'success'}
                </Badge>
            ),
        },
        {
            header: 'Action',
            className: 'text-right',
            cell: (row) => (
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleViewDetail(row)}
                >
                    <Eye className="h-4 w-4 mr-2" /> Detail
                </Button>
            ),
        },
    ];

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">
                        Transactions
                    </h2>
                    <p className="text-muted-foreground">
                        Monitor all sales across all cashiers.
                    </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                    {/* Date Filters */}
                    <div className="flex items-center gap-2 bg-muted/50 p-1 rounded-md border">
                        <Input
                            type="date"
                            className="border-0 h-8 w-[140px] bg-transparent text-xs focus-visible:ring-0"
                            value={filters.date_from}
                            onChange={(e) =>
                                setFilterValue('date_from', e.target.value)
                            }
                        />
                        <span className="text-muted-foreground">-</span>
                        <Input
                            type="date"
                            className="border-0 h-8 w-[140px] bg-transparent text-xs focus-visible:ring-0"
                            value={filters.date_to}
                            onChange={(e) =>
                                setFilterValue('date_to', e.target.value)
                            }
                        />
                    </div>

                    <div className="relative w-full sm:w-64">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search by code..."
                            className="pl-9"
                            value={filters.search}
                            onChange={(e) =>
                                setFilterValue('search', e.target.value)
                            }
                        />
                    </div>
                </div>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Global Transaction History</CardTitle>
                </CardHeader>
                <CardContent>
                    <DataTable
                        columns={columns}
                        data={transactions}
                        loading={loading}
                        emptyMessage="No global transactions found."
                        pagination={{
                            ...meta,
                            onPageChange: setPage,
                        }}
                    />
                </CardContent>
            </Card>

            {/* DETAIL SHEET */}
            <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
                <SheetContent className="sm:max-w-md w-full p-0 flex flex-col h-full">
                    <SheetHeader className="px-6 py-4 border-b">
                        <SheetTitle>Transaction Detail</SheetTitle>
                        <SheetDescription className="font-mono text-xs">
                            CODE: {selectedTransaction?.transaction_code}
                        </SheetDescription>
                    </SheetHeader>

                    <div className="flex-1 overflow-y-auto p-6 space-y-6">
                        {detailLoading ? (
                            <div className="flex flex-col items-center justify-center py-10 space-y-4">
                                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                                <p className="text-muted-foreground text-sm">
                                    Fetching items...
                                </p>
                            </div>
                        ) : transactionDetail ? (
                            <>
                                {/* Summary Info */}
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div className="space-y-1">
                                        <p className="text-muted-foreground text-xs uppercase tracking-wider">
                                            Date
                                        </p>
                                        <p className="font-medium">
                                            {transactionDetail.transaction_date}
                                        </p>
                                    </div>
                                    <div className="space-y-1 text-right">
                                        <p className="text-muted-foreground text-xs uppercase tracking-wider">
                                            Cashier
                                        </p>
                                        <p className="font-medium text-blue-600">
                                            {transactionDetail.cashier?.name ||
                                                '-'}
                                        </p>
                                    </div>
                                </div>

                                {/* Items List */}
                                <div className="border rounded-lg overflow-hidden">
                                    <div className="bg-muted px-4 py-2 text-xs font-semibold text-muted-foreground flex justify-between">
                                        <span>PRODUCT</span>
                                        <span>TOTAL</span>
                                    </div>
                                    <div className="divide-y">
                                        {transactionDetail.items?.map(
                                            (item, idx) => (
                                                <div
                                                    key={idx}
                                                    className="p-3 text-sm flex justify-between items-start"
                                                >
                                                    <div>
                                                        <p className="font-medium">
                                                            {item.product_name}
                                                        </p>
                                                        <p className="text-muted-foreground text-xs">
                                                            {item.quantity} x{' '}
                                                            {formatCurrency(
                                                                item.price,
                                                            )}
                                                        </p>
                                                    </div>
                                                    <p className="font-medium">
                                                        {formatCurrency(
                                                            item.subtotal,
                                                        )}
                                                    </p>
                                                </div>
                                            ),
                                        )}
                                    </div>
                                </div>

                                {/* Financial Summary */}
                                <div className="space-y-3 bg-muted/30 p-4 rounded-lg border">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">
                                            Total Amount
                                        </span>
                                        <span className="font-semibold">
                                            {formatCurrency(
                                                transactionDetail.total_amount,
                                            )}
                                        </span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">
                                            Paid
                                        </span>
                                        <span>
                                            {formatCurrency(
                                                transactionDetail.payment_amount,
                                            )}
                                        </span>
                                    </div>
                                    <div className="flex justify-between text-sm text-green-600 font-medium">
                                        <span>Change</span>
                                        <span>
                                            {formatCurrency(
                                                transactionDetail.change_amount,
                                            )}
                                        </span>
                                    </div>
                                </div>
                            </>
                        ) : null}
                    </div>

                    <div className="p-4 border-t bg-muted/10">
                        <Button className="w-full" variant="outline">
                            Print Archive Receipt
                        </Button>
                    </div>
                </SheetContent>
            </Sheet>
        </div>
    );
}
