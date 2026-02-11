import { ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function DataTable({
    columns = [],
    data = [],
    loading = false,
    emptyMessage = 'No data found.',
    onRowClick,
    pagination,
}) {
    return (
        <div className="flex flex-col h-full overflow-hidden">
            <div className="flex-1 overflow-auto">
                <table className="w-full text-sm text-left">
                    <thead className="bg-muted text-muted-foreground font-medium border-b sticky top-0 z-10">
                        <tr>
                            {columns.map((col, idx) => (
                                <th
                                    key={idx}
                                    className={`px-6 py-3 ${col.className || ''}`}
                                >
                                    {col.header}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y relative">
                        {loading && data.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={columns.length}
                                    className="p-8 text-center text-muted-foreground"
                                >
                                    <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2" />
                                    Loading data...
                                </td>
                            </tr>
                        ) : data.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={columns.length}
                                    className="p-8 text-center text-muted-foreground"
                                >
                                    {emptyMessage}
                                </td>
                            </tr>
                        ) : (
                            data.map((row, rowIdx) => (
                                <tr
                                    key={row.id || rowIdx}
                                    className={`transition-colors ${
                                        onRowClick
                                            ? 'hover:bg-muted/30 cursor-pointer'
                                            : ''
                                    }`}
                                    onClick={() =>
                                        onRowClick && onRowClick(row)
                                    }
                                >
                                    {columns.map((col, colIdx) => (
                                        <td
                                            key={colIdx}
                                            className={`px-6 py-4 ${col.className || ''}`}
                                        >
                                            {col.cell
                                                ? col.cell(row)
                                                : row[col.accessorKey]}
                                        </td>
                                    ))}
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination Controls */}
            {pagination && (
                <div className="border-t p-4 flex items-center justify-between bg-muted/20">
                    <span className="text-xs text-muted-foreground">
                        Page {pagination.current_page} of {pagination.last_page}{' '}
                        | Total {pagination.total} Data
                    </span>
                    <div className="flex gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            disabled={pagination.current_page === 1}
                            onClick={() =>
                                pagination.onPageChange(
                                    pagination.current_page - 1,
                                )
                            }
                        >
                            <ChevronLeft className="h-4 w-4" />
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            disabled={
                                pagination.current_page === pagination.last_page
                            }
                            onClick={() =>
                                pagination.onPageChange(
                                    pagination.current_page + 1,
                                )
                            }
                        >
                            <ChevronRight className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}
