import "./ProductCard.css";

import {
    getOptimizedImageUrl,
    getResponsiveImageSrcSet
} from "../../Utils/imageOptimization";

function ProductCard({
    image,
    name,
    price,
    loading = "lazy",
    fetchPriority = "auto"
}) {
    const optimizedImage = getOptimizedImageUrl(image, 800);

    const imageSrcSet = getResponsiveImageSrcSet(image);

    return (
        <div className="product-card">

            {image ? (
                <img
                    src={optimizedImage}
                    srcSet={imageSrcSet}
                    sizes="
                        (max-width: 600px) 50vw,
                        (max-width: 992px) 33vw,
                        25vw
                    "
                    alt={name || "Garden Wood məhsulu"}
                    className="product-card-image"
                    loading={loading}
                    fetchPriority={fetchPriority}
                    decoding="async"
                    width="800"
                    height="1067"
                />
            ) : (
                <div
                    className="product-card-image product-card-placeholder"
                    role="img"
                    aria-label="Məhsul şəkli mövcud deyil"
                />
            )}

            <div className="product-card-overlay">

                <h3>{name}</h3>

                <span>{price} ₼</span>

            </div>

        </div>
    );
}

export default ProductCard;
