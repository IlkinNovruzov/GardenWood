
const CLOUDINARY_MARKER = "/image/upload/";

const DEFAULT_WIDTHS = [320, 480, 640, 800, 1200];

/**
 * Cloudinary URL-lərini optimallaşdırır.
 * Digər URL-ləri olduğu kimi saxlayır.
 */
export function getOptimizedImageUrl(
    imageUrl,
    width = 800
) {
    if (!imageUrl || typeof imageUrl !== "string") {
        return imageUrl || "";
    }

    try {
        const url = new URL(imageUrl);

        const isCloudinary =
            url.hostname === "res.cloudinary.com" &&
            url.pathname.includes(CLOUDINARY_MARKER);

        if (!isCloudinary) {
            return imageUrl;
        }

        const transformation =
            `f_auto,q_auto:good,c_limit,w_${width}`;

        url.pathname = url.pathname.replace(
            CLOUDINARY_MARKER,
            `${CLOUDINARY_MARKER}${transformation}/`
        );

        return url.toString();

    } catch {
        return imageUrl;
    }
}

/**
 * Responsive srcSet yaradır.
 */
export function getResponsiveImageSrcSet(
    imageUrl,
    widths = DEFAULT_WIDTHS
) {
    if (!imageUrl || typeof imageUrl !== "string") {
        return undefined;
    }

    try {
        const url = new URL(imageUrl);

        if (
            url.hostname !== "res.cloudinary.com" ||
            !url.pathname.includes(CLOUDINARY_MARKER)
        ) {
            return undefined;
        }

        return widths
            .map(width =>
                `${getOptimizedImageUrl(imageUrl, width)} ${width}w`
            )
            .join(", ");

    } catch {
        return undefined;
    }
}
