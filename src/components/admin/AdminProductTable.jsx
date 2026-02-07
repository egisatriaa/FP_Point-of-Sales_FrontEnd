import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { resolveImage } from '@/lib/utils';
import { Edit, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function AdminProductTable({
    products,
    loading,
    onEdit,
    onDelete,
}) {
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(amount);
    };

    const columns = [
        {
            header: 'Image',
            accessorKey: 'img_product', // Changed from image_url
            className: 'w-[80px]',
            cell: (row) => (
                <div className="h-10 w-10 rounded-md overflow-hidden bg-muted border">
                    {row.img_product ? (
                        <img
                            src={resolveImage(row.img_product)}
                            alt={row.product_name}
                            className="h-full w-full object-cover"
                        />
                    ) : (
                        <div className="h-full w-full flex items-center justify-center text-xs text-muted-foreground bg-secondary">
                            Img
                        </div>
                    )}
                </div>
            ),
        },
        {
            header: 'Name',
            accessorKey: 'product_name', // Changed from name
            className: 'font-medium',
        },
        {
            header: 'SKU',
            accessorKey: 'sku',
            className:
                'hidden md:table-cell text-muted-foreground font-mono text-xs',
        },
        {
            header: 'Category',
            accessorKey: 'category', // Still category object
            cell: (row) => (
                <Badge variant="secondary" className="capitalize">
                    {row.category?.category_name ||
                        row.category?.name ||
                        'Uncategorized'}
                </Badge>
            ),
        },
        {
            header: 'Price',
            accessorKey: 'price',
            cell: (row) => formatCurrency(row.price),
        },
        {
            header: 'Stock',
            accessorKey: 'stock',
            cell: (row) => (
                <span
                    className={
                        row.stock <= 5
                            ? 'text-red-500 font-bold'
                            : row.stock <= 10
                              ? 'text-amber-500 font-medium'
                              : 'text-green-600'
                    }
                >
                    {row.stock}
                </span>
            ),
        },
        {
            header: 'Actions',
            className: 'text-right',
            cell: (row) => (
                <div className="flex justify-end gap-2">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={(e) => {
                            e.stopPropagation();
                            onEdit(row);
                        }}
                    >
                        <Edit className="h-4 w-4 text-blue-500" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 hover:text-red-600"
                        onClick={(e) => {
                            e.stopPropagation();
                            onDelete(row.id);
                        }}
                    >
                        <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                </div>
            ),
        },
    ];

    return (
        <DataTable
            columns={columns}
            data={products}
            loading={loading}
            emptyMessage="No products found."
        />
    );
}
