import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { resolveImage } from '@/lib/utils';

export default function ProductGrid({
    products = [],
    loading = false,
    onAddToCart,
}) {
    // ... (keep existing loading check)

    if (loading) {
        return (
            <div className="p-6">
                <div className="h-7 w-48 mb-4">
                    <Skeleton className="h-full w-full" />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-6 gap-6">
                    {[...Array(8)].map((_, i) => (
                        <Card key={i} className="p-4 space-y-3">
                            <Skeleton className="h-24 w-full rounded" />
                            <Skeleton className="h-4 w-3/4" />
                            <Skeleton className="h-4 w-1/2" />
                        </Card>
                    ))}
                </div>
            </div>
        );
    }

    if (!products.length) {
        return (
            <div className="p-6 flex flex-col items-center justify-center h-64 text-muted-foreground">
                <p>No products found.</p>
            </div>
        );
    }

    return (
        <div className="p-6">
            <h2 className="text-lg font-semibold mb-4 capitalize">
                Menu Items
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6 ">
                {products.map((p) => {
                    const isOutOfStock = p.stock <= 0 || p.is_out_of_stock;
                    const imageUrl = resolveImage(p.img_product);

                    return (
                        <Card
                            key={p.id}
                            onClick={() => {
                                if (!isOutOfStock && onAddToCart) {
                                    onAddToCart(p);
                                }
                            }}
                            className={`p-4 transition ${
                                isOutOfStock
                                    ? 'opacity-90 cursor-not-allowed bg-neutral-100'
                                    : 'cursor-pointer hover:shadow-md hover:ring-2 hover:ring-primary hover:bg-neutral-50 active:scale-95'
                            }`}
                        >
                            {/* Image Handler */}
                            <div className="h-24 bg-secondary rounded mb-3 overflow-hidden relative">
                                {imageUrl ? (
                                    <img
                                        src={imageUrl}
                                        alt={p.name}
                                        className="object-cover w-full h-full"
                                    />
                                ) : (
                                    <div className="w-full h-full bg-neutral-200 flex items-center justify-center text-xs text-neutral-400">
                                        No Image
                                    </div>
                                )}
                            </div>
                            <p className="font-medium truncate" title={p.name}>
                                {p.name}
                            </p>
                            <div className="flex items-center justify-between mt-1">
                                <p className="text-sm text-neutral-600">
                                    Rp{' '}
                                    {parseInt(p.price).toLocaleString('id-ID')}
                                </p>

                                {/* Stock Indicator */}
                                {isOutOfStock ? (
                                    <span className="text-xs font-bold text-red-500 bg-red-60 px-2 py-0.5 rounded-full border border-red-100">
                                        Habis
                                    </span>
                                ) : (
                                    <span
                                        className={`text-xs px-2 py-0.5 rounded-full border ${
                                            p.is_low_stock || p.stock < 10
                                                ? 'text-amber-600 bg-amber-50 border-amber-100'
                                                : 'text-emerald-600 bg-emerald-50 border-emerald-100'
                                        }`}
                                    >
                                        Stok: {p.stock}
                                    </span>
                                )}
                            </div>
                        </Card>
                    );
                })}
            </div>
        </div>
    );
}
