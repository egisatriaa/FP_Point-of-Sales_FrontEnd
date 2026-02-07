import { useState, useEffect } from 'react';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import {
    Select,
    SelectTrigger,
    SelectValue,
    SelectContent,
    SelectItem,
} from '@/components/ui/select';
import { Loader2, Upload, Info } from 'lucide-react';
import { resolveImage } from '@/lib/utils';

export default function ProductForm({
    isOpen,
    onClose,
    onSubmit,
    initialData,
    isLoading,
    categories = [],
}) {
    const [formData, setFormData] = useState({
        name: '',
        sku: '',
        category: '',
        price: '',
        stock: '',
        description: '',
        image: null,
    });
    const [imagePreview, setImagePreview] = useState(null);

    // Reset when opening/changing initialData
    useEffect(() => {
        if (isOpen) {
            if (initialData) {
                // Ensure mapping from API response (category_id) to form state
                const imgUrl = resolveImage(initialData.img_product); // Backend uses img_product

                setFormData({
                    name: initialData.product_name || '', // Backend uses product_name
                    sku: initialData.sku || '',
                    category: initialData.category_id
                        ? String(initialData.category_id)
                        : '',
                    price: initialData.price || '',
                    stock: initialData.stock || '',
                    description: initialData.description || '',
                    image: null,
                });
                setImagePreview(imgUrl || null);
            } else {
                setFormData({
                    name: '',
                    sku: '',
                    category: '',
                    price: '',
                    stock: '',
                    description: '',
                    image: null,
                });
                setImagePreview(null);
            }
        }
    }, [isOpen, initialData]); // Reduced dependencies to avoid loop during auto-prefix

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSelectChange = (value) => {
        const selectedCat = categories.find((c) => String(c.id) === value);

        setFormData((prev) => {
            const updates = { category: value };

            // Auto-SKU Logic: Only if SKU is empty or using old prefix
            if (selectedCat && selectedCat.category_name) {
                const prefix = selectedCat.category_name.toUpperCase();
                // If SKU is empty, or only contains an old prefix, update it
                if (!prev.sku || prev.sku.includes('-')) {
                    // Check if SKU already has a prefix that matches one of the categories
                    const hasExistingPrefix = categories.some(
                        (cat) =>
                            cat.category_name &&
                            prev.sku.startsWith(
                                cat.category_name.toUpperCase() + '-',
                            ),
                    );

                    if (!prev.sku || hasExistingPrefix || prev.sku === '') {
                        updates.sku = `${prefix}-`;
                    }
                }
            }

            return { ...prev, ...updates };
        });
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFormData((prev) => ({ ...prev, image: file }));
            // Create preview
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit(formData);
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[500px] max-h-[95vh] overflow-y-auto p-0 gap-0">
                <DialogHeader className="p-6 pb-2">
                    <DialogTitle className="text-xl">
                        {initialData ? 'Edit Product' : 'Add New Product'}
                    </DialogTitle>
                    <DialogDescription>
                        {initialData
                            ? 'Make changes to the product here. Formatted SKU is required for proper filtering.'
                            : 'Fill in the details to create a new product. Choosing a category will auto-prefix the SKU.'}
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="px-6 py-2 space-y-5">
                    {/* Image Upload */}
                    <div className="space-y-3">
                        <Label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">
                            Product Image
                        </Label>
                        <div className="flex items-center gap-6 p-4 border rounded-xl bg-muted/30">
                            <div className="h-24 w-24 rounded-lg border-2 border-dashed border-muted-foreground/20 overflow-hidden bg-background flex items-center justify-center relative shadow-sm">
                                {imagePreview ? (
                                    <img
                                        src={imagePreview}
                                        alt="Preview"
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <Upload className="h-10 w-10 text-muted-foreground/40" />
                                )}
                            </div>
                            <div className="flex-1 space-y-2">
                                <Input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleFileChange}
                                    className="cursor-pointer text-xs file:mr-4 file:py-1 file:px-3 file:rounded-md file:border-0 file:text-[10px] file:font-bold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90 transition-all shadow-sm"
                                />
                                <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                                    <Info className="h-3 w-3" /> Recommended:
                                    512x512px, Max 2MB.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div className="space-y-2">
                            <Label htmlFor="category">Category</Label>
                            <Select
                                value={formData.category}
                                onValueChange={handleSelectChange}
                            >
                                <SelectTrigger className="h-11">
                                    <SelectValue placeholder="Select category" />
                                </SelectTrigger>
                                <SelectContent>
                                    {categories.length > 0 ? (
                                        categories.map((cat) => (
                                            <SelectItem
                                                key={cat.id}
                                                value={String(cat.id)}
                                            >
                                                {cat.category_name}
                                            </SelectItem>
                                        ))
                                    ) : (
                                        <div className="p-2 text-xs text-muted-foreground text-center">
                                            No categories found
                                        </div>
                                    )}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="sku">SKU / Code</Label>
                            <Input
                                id="sku"
                                name="sku"
                                value={formData.sku}
                                onChange={handleChange}
                                placeholder="e.g. FOOD-001"
                                className="h-11 font-mono text-sm"
                                required
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="name">Product Name</Label>
                        <Input
                            id="name"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="Nasi Goreng Special"
                            className="h-11"
                            required
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-5">
                        <div className="space-y-2">
                            <Label htmlFor="price">Price (Rp)</Label>
                            <div className="relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted-foreground border-r pr-2">
                                    Rp
                                </span>
                                <Input
                                    id="price"
                                    name="price"
                                    type="number"
                                    value={formData.price}
                                    onChange={handleChange}
                                    placeholder="0"
                                    className="pl-12 h-11"
                                    required
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="stock">Stock</Label>
                            <Input
                                id="stock"
                                name="stock"
                                type="number"
                                value={formData.stock}
                                onChange={handleChange}
                                placeholder="0"
                                className="h-11 text-center"
                                required
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="description">
                            Description (Optional)
                        </Label>
                        <Input
                            id="description"
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            placeholder="Brief description of the product..."
                            className="h-11"
                        />
                    </div>

                    <DialogFooter className="p-6 pt-2 pb-8 flex sm:justify-end gap-3 bg-muted/10">
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={onClose}
                            disabled={isLoading}
                            className="h-11 px-6"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={isLoading}
                            className="h-11 px-8 min-w-[140px]"
                        >
                            {isLoading ? (
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            ) : initialData ? (
                                'Save Changes'
                            ) : (
                                'Create Product'
                            )}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
