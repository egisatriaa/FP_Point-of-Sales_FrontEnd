'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Edit, Trash2, Loader2, Save, X } from 'lucide-react';
import { useState } from 'react';
import { useAdminCategories } from '@/hooks/useAdminCategories';
import { Input } from '@/components/ui/input';
import { DataTable } from '@/components/ui/data-table';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
    DialogDescription,
} from '@/components/ui/dialog';

export default function AdminCategoriesPage() {
    const {
        categories,
        loading,
        createCategory,
        updateCategory,
        deleteCategory,
    } = useAdminCategories();

    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);
    const [formData, setFormData] = useState({ category_name: '' });
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleCreate = () => {
        setEditingCategory(null);
        setFormData({ category_name: '' });
        setIsDialogOpen(true);
    };

    const handleEdit = (category) => {
        setEditingCategory(category);
        setFormData({ category_name: category.category_name });
        setIsDialogOpen(true);
    };

    const handleDelete = async (id) => {
        if (confirm('Are you sure you want to delete this category?')) {
            await deleteCategory(id);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        let success = false;
        if (editingCategory) {
            success = await updateCategory(editingCategory.id, formData);
        } else {
            success = await createCategory(formData);
        }
        setIsSubmitting(false);
        if (success) {
            setIsDialogOpen(false);
        }
    };

    const columns = [
        {
            header: 'ID',
            accessorKey: 'id',
            className: 'w-[100px] font-medium',
        },
        {
            header: 'Name',
            accessorKey: 'category_name',
        },
        {
            header: 'Actions',
            className: 'text-right',
            cell: (category) => (
                <div className="flex justify-end gap-2">
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleEdit(category)}
                    >
                        <Edit className="h-4 w-4 text-blue-500" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive hover:text-destructive"
                        onClick={() => handleDelete(category.id)}
                    >
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </div>
            ),
        },
    ];

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold tracking-tight">
                    Categories
                </h2>
                <Button onClick={handleCreate}>
                    <Plus className="mr-2 h-4 w-4" /> Add Category
                </Button>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Category Management</CardTitle>
                </CardHeader>
                <CardContent>
                    <DataTable
                        columns={columns}
                        data={categories}
                        loading={loading}
                        emptyMessage="No categories found."
                    />
                </CardContent>
            </Card>

            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            {editingCategory ? 'Edit Category' : 'Add Category'}
                        </DialogTitle>
                        <DialogDescription>
                            {editingCategory
                                ? 'Update category name.'
                                : 'Create a new product category.'}
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                                Name
                            </label>
                            <Input
                                value={formData.category_name}
                                onChange={(e) =>
                                    setFormData({
                                        category_name: e.target.value,
                                    })
                                }
                                placeholder="e.g. Food"
                                required
                            />
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setIsDialogOpen(false)}
                                disabled={isSubmitting}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting && (
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                )}
                                Save
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}
