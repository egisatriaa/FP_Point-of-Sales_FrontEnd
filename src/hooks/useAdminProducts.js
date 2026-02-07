import { useState, useCallback, useEffect } from 'react';
import api from '@/lib/api';
import { toast } from '@/hooks/use-toast'; // Assuming use-toast content from shadcn

export function useAdminProducts() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Fetch Products
    const fetchProducts = useCallback(async (filters = {}) => {
        setLoading(true);
        setError(null);
        try {
            const params = {};
            if (filters.category && filters.category !== 'all') {
                params.category = filters.category;
            }
            if (filters.search) {
                params.search = filters.search;
            }

            const response = await api.get('/api/admin/products', { params });
            if (response.data?.success) {
                setProducts(response.data?.data || []);
            } else {
                setProducts([]);
            }
        } catch (err) {
            console.error('Fetch Products Error:', err);
            setError('Failed to load products');
            toast({
                variant: 'destructive',
                title: 'Error',
                description: 'Failed to load products.',
            });
        } finally {
            setLoading(false);
        }
    }, []);

    // Create Product
    const createProduct = async (formData) => {
        try {
            // Convert to FormData for file upload
            const data = new FormData();

            // Validate & Append
            if (!formData.name) throw new Error('Product name is required');
            data.append('product_name', formData.name); // Backend expects product_name

            if (formData.sku) data.append('sku', formData.sku);

            // Numeric Safeguards
            const price = Number(formData.price);
            if (isNaN(price)) throw new Error('Price must be a number');
            data.append('price', price);

            const stock = Number(formData.stock);
            if (isNaN(stock)) throw new Error('Stock must be a number');
            data.append('stock', stock);

            if (formData.category)
                data.append('category_id', formData.category);

            if (formData.description)
                data.append('description', formData.description);

            if (formData.image instanceof File) {
                data.append('image', formData.image);
            }

            const response = await api.post('/api/admin/products', data, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            if (response.data?.success) {
                toast({
                    title: 'Success',
                    description: 'Product created successfully.',
                });
                fetchProducts(); // Refresh list
                return true;
            }
            return false;
        } catch (err) {
            // Silencing 422 validation noise in console
            if (err.response?.status === 422) {
                console.warn(
                    'Validation Error (422):',
                    err.response.data.errors,
                );
            } else {
                console.error('Create Product Error:', err);
            }

            // Extract First Validation Message accurately
            let msg = 'Failed to create product.';
            if (err.response?.data?.errors) {
                const errors = err.response.data.errors;
                const firstField = Object.keys(errors)[0];
                if (firstField && Array.isArray(errors[firstField])) {
                    msg = errors[firstField][0];
                }
            } else if (err.response?.data?.message) {
                msg = err.response.data.message;
            } else if (err.message) {
                msg = err.message;
            }

            toast({
                variant: 'destructive',
                title: 'Validation Error',
                description: msg,
            });
            return false;
        }
    };

    // Update Product
    const updateProduct = async (id, formData) => {
        try {
            const data = new FormData();
            // MANDATORY SAFEGUARD 1: _method=PUT
            data.append('_method', 'PUT');

            if (formData.name) data.append('product_name', formData.name);
            if (formData.sku) data.append('sku', formData.sku);

            // Numeric Safeguards
            if (formData.price !== undefined && formData.price !== '') {
                const price = Number(formData.price);
                if (isNaN(price)) throw new Error('Price must be a number');
                data.append('price', price);
            }

            if (formData.stock !== undefined && formData.stock !== '') {
                const stock = Number(formData.stock);
                if (isNaN(stock)) throw new Error('Stock must be a number');
                data.append('stock', stock);
            }

            if (formData.category)
                data.append('category_id', formData.category);
            if (formData.description)
                data.append('description', formData.description);

            // Only append image if it's a new file
            if (formData.image instanceof File) {
                data.append('image', formData.image);
            }

            // POST to /id with _method=PUT
            const response = await api.post(`/api/admin/products/${id}`, data, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            if (response.data?.success) {
                toast({
                    title: 'Success',
                    description: 'Product updated successfully.',
                });
                fetchProducts();
                return true;
            }
            return false;
        } catch (err) {
            // Silencing 422 validation noise in console
            if (err.response?.status === 422) {
                console.warn(
                    'Validation Error (422):',
                    err.response.data.errors,
                );
            } else {
                console.error('Update Product Error:', err);
            }

            // Extract First Validation Message accurately
            let msg = 'Failed to update product.';
            if (err.response?.data?.errors) {
                const errors = err.response.data.errors;
                const firstField = Object.keys(errors)[0];
                if (firstField && Array.isArray(errors[firstField])) {
                    msg = errors[firstField][0];
                }
            } else if (err.response?.data?.message) {
                msg = err.response.data.message;
            } else if (err.message) {
                msg = err.message;
            }

            toast({
                variant: 'destructive',
                title: 'Validation Error',
                description: msg,
            });
            return false;
        }
    };

    // Delete Product
    const deleteProduct = async (id) => {
        try {
            const response = await api.delete(`/api/admin/products/${id}`);
            if (response.data?.success) {
                toast({
                    title: 'Success',
                    description: 'Product deleted successfully.',
                });
                fetchProducts();
                return true;
            }
            return false;
        } catch (err) {
            console.error('Delete Product Error:', err);
            toast({
                variant: 'destructive',
                title: 'Error',
                description:
                    err.response?.data?.message || 'Failed to delete product.',
            });
            return false;
        }
    };

    useEffect(() => {
        fetchProducts();
    }, [fetchProducts]);

    return {
        products,
        loading,
        error,
        fetchProducts,
        createProduct,
        updateProduct,
        deleteProduct,
    };
}
