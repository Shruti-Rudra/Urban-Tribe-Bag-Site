import React, { useEffect, useState } from 'react';

// Professional placeholder - local default image
const PLACEHOLDER = "/default-product.png";

const ImageFallback = ({ src, alt, className, style }) => {
    const [imgSrc, setImgSrc] = useState(src || PLACEHOLDER);
    const [loading, setLoading] = useState(true);
    const [hasError, setHasError] = useState(false);

    useEffect(() => {
        // Reset state when src prop changes
        setImgSrc(src || PLACEHOLDER);
        setLoading(true);
        setHasError(false);
    }, [src]);

    return (
        <div className={`relative overflow-hidden bg-gray-100 ${className}`} style={style}>
            {/* Skeleton Pulse shown while loading */}
            {loading && (
                <div className="absolute inset-0 z-10 animate-pulse bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 bg-[length:200%_100%]" />
            )}
            
            <img
                src={hasError ? PLACEHOLDER : imgSrc}
                alt={alt || "Product Image"}
                className={`w-full h-full object-cover transition-all duration-700 ${
                    loading ? 'scale-110 blur-sm opacity-0' : 'scale-100 blur-0 opacity-100'
                }`}
                onLoad={() => setLoading(false)}
                onError={() => {
                    // If also using the placeholder fails, just stop the loop
                    if (!hasError) {
                        setHasError(true);
                        setLoading(false);
                    }
                }}
                loading="lazy"
            />
        </div>
    );
};

export default ImageFallback;
