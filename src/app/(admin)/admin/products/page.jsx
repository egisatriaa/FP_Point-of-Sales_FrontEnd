'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Search } from 'lucide-react';
import { useState, useEffect, useCallback } from 'react';
import AdminProductTable from '@/components/admin/AdminProductTable';
import ProductForm from '@/components/admin/ProductForm';
import { useAdminCategories } from '@/hooks/useAdminCategories';
import { useAdminProducts } from '@/hooks/useAdminProducts';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function AdminProductsPage() {
    const {
        products,
        loading: productsLoading,
        createProduct,
        updateProduct,
        deleteProduct,
        fetchProducts,
    } = useAdminProducts();
    const { categories, fetchCategories } = useAdminCategories();

    const [activeCategory, setActiveCategory] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Initial load
    useEffect(() => {
        fetchCategories();
    }, [fetchCategories]);

    // Handle initial fetch and filter changes
    useEffect(() => {
        fetchProducts({
            category: activeCategory,
            search: searchQuery,
        });
    }, [activeCategory, searchQuery, fetchProducts]);

    const handleCreate = () => {
        setEditingProduct(null);
        setIsFormOpen(true);
    };

    const handleEdit = (product) => {
        setEditingProduct(product);
        setIsFormOpen(true);
    };

    const handleDelete = async (id) => {
        if (confirm('Are you sure you want to delete this product?')) {
            await deleteProduct(id);
        }
    };

    const handleFormSubmit = async (formData) => {
        setIsSubmitting(true);
        try {
            let success = false;
            if (editingProduct) {
                success = await updateProduct(editingProduct.id, formData);
            } else {
                success = await createProduct(formData);
            }

            if (success) {
                setIsFormOpen(false);
                setEditingProduct(null);
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold tracking-tight">Products</h2>
                <Button onClick={handleCreate}>
                    <Plus className="mr-2 h-4 w-4" /> Add Product
                </Button>
            </div>

            <Card>
                <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <CardTitle>Product Management</CardTitle>
                    <div className="flex flex-col sm:flex-row w-full sm:w-auto gap-4">
                        <div className="relative w-full sm:w-64">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search by name or SKU..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-9"
                            />
                        </div>
                        <Tabs
                            value={activeCategory}
                            onValueChange={setActiveCategory}
                        >
                            <TabsList className="bg-muted/50">
                                <TabsTrigger value="all">All</TabsTrigger>
                                {categories.map((cat) => (
                                    <TabsTrigger
                                        key={cat.id}
                                        value={cat.category_name.toLowerCase()}
                                        className="capitalize"
                                    >
                                        {cat.category_name}
                                    </TabsTrigger>
                                ))}
                            </TabsList>
                        </Tabs>
                    </div>
                </CardHeader>
                <CardContent>
                    <AdminProductTable
                        products={products}
                        loading={productsLoading}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                    />
                </CardContent>
            </Card>

            <ProductForm
                isOpen={isFormOpen}
                onClose={() => setIsFormOpen(false)}
                onSubmit={handleFormSubmit}
                initialData={editingProduct}
                isLoading={isSubmitting}
                categories={categories}
            />
        </div>
    );
}
