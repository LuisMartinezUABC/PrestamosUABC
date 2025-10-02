export const getImagePath = (imagePath?: string | null) => {
    // Fallback to a local default image in /public/products
    if (!imagePath) return '/products/default.jpg'

    // If it's an absolute URL (Cloudinary or any other), return as is
    if (/^https?:\/\//i.test(imagePath)) return imagePath

    // If it already looks like a public path (starts with '/') return as is
    if (imagePath.startsWith('/')) return imagePath

    // If it already has an image extension, ensure it points to /products
    if (/\.(png|jpe?g|webp|gif|svg)$/i.test(imagePath)) {
        return imagePath.startsWith('/products/') ? imagePath : `/products/${imagePath}`
    }

    // Otherwise, assume it's a base name without extension inside /public/products
    return `/products/${imagePath}.jpg`
}