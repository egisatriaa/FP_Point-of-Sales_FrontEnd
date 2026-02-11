import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
    return twMerge(clsx(inputs));
}

export function resolveImage(path) {
    if (!path) return null;
    if (path.startsWith('http')) return path;

    // Base Domain for Images (Not /api)
    const baseImageUrl = 'https://pos.distreaming.my.id';

    let finalPath = path;

    // If path is just a filename (e.g. "image.png"), assume it's in uploads/products/
    // This handles the new backend logic where we only store the filename
    if (!path.includes('/')) {
        finalPath = `uploads/products/${path}`;
    }

    // Ensure no double slashes at start
    if (finalPath.startsWith('/')) {
        finalPath = finalPath.substring(1);
    }

    return `${baseImageUrl}/${finalPath}`;
}
