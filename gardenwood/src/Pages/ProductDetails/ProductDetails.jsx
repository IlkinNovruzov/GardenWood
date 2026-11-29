import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import "./ProductDetails.css";
import ProductCard from "../../Components/ProductCard/ProductCard";
import UniversalCarousel from "../../Components/UniversalCarousel/UniversalCarousel";
import { FiSliders, FiArrowUpRight } from "react-icons/fi";
import SEO from "../../Components/SEO/Seo";
import {
    getOptimizedImageUrl,
    getResponsiveImageSrcSet
} from "../../Utils/imageOptimization";
import {
    apiRequest,
    getApiErrorMessage
} from "../../Utils/api";

function ProductDetailsPage() {
    const { id } = useParams();
    const [relatedProducts, setRelatedProducts] = useState([]);
    const [product, setProduct] = useState(null);
    const [selectedImage, setSelectedImage] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const controller = new AbortController();

        const fetchProduct = async () => {
            try {
                setLoading(true);
                setError(null);
                setProduct(null);
                setSelectedImage(null);

                const data = await apiRequest(
                    `/api/admin/product/${id}`,
                    {
                        signal: controller.signal
                    }
                );

                setProduct(data);
                setSelectedImage(data.images?.[0] || null);

            } catch (err) {
                if (err.name !== "AbortError") {
                    setError(getApiErrorMessage(err));
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchProduct();

        return () => controller.abort();

    }, [id]);


    useEffect(() => {
        if (!product?.categoryId) {
            setRelatedProducts([]);
            return;
        }

        const controller = new AbortController();

        const fetchRelatedProducts = async () => {
            try {
                const data = await apiRequest(
                    `/api/admin/product/listt?categoryId=${encodeURIComponent(product.categoryId)}`,
                    {
                        signal: controller.signal
                    }
                );

                const filteredProducts = Array.isArray(data)
                    ? data.filter(item => item.id !== Number(id))
                    : [];

                setRelatedProducts(filteredProducts);

            } catch (error) {
                if (error.name !== "AbortError") {
                    console.error(
                        "Related products loading failed:",
                        getApiErrorMessage(error)
                    );
                }
            }
        };

        fetchRelatedProducts();

        return () => controller.abort();

    }, [product?.categoryId, id]);


    if (loading) {
        return (
            <div className="product-details-state">
                <div className="loading-spinner"></div>
                <p>Loading product...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="product-details-state">
                <h2>Something went wrong</h2>
                <p>{error}</p>
            </div>
        );
    }

    if (!product) {
        return (
            <div className="product-details-state">
                <h2>Product not found</h2>
            </div>
        );
    }

    return (
        <>
            <SEO
                title={`${product.name} | Garden Wood`}
                description={
                    product.description
                        ? product.description.substring(0, 160)
                        : `${product.name} – Garden Wood premium bağ mebeli kolleksiyası.`
                }
                image={product.images?.[0]?.imageUrl}
                type="website"
            />
            <section className="product-details-page">

                <div className="product-details-container">

                    {/* LEFT: IMAGE GALLERY */}

                    <div className="product-gallery">

                        <div className="main-product-image">

                            {selectedImage ? (
                                <img
                                    src={getOptimizedImageUrl(
                                        selectedImage.imageUrl,
                                        1200
                                    )}
                                    srcSet={getResponsiveImageSrcSet(
                                        selectedImage.imageUrl,
                                        [480, 800, 1200, 1600]
                                    )}
                                    sizes="(max-width: 700px) 100vw, 55vw"
                                    alt={product.name}
                                    loading="eager"
                                    fetchPriority="high"
                                    decoding="async"
                                    width="1200"
                                    height="1200"
                                />
                            ) : (
                                <div className="no-product-image">
                                    No image available
                                </div>
                            )}

                        </div>

                        {product.images?.length > 0 && (
                            <div className="product-thumbnails">

                                {product.images.map((image) => (

                                    <button
                                        type="button"
                                        key={image.id}
                                        className={`thumbnail-item ${selectedImage?.id === image.id
                                            ? "active"
                                            : ""
                                            }`}
                                        onClick={() => setSelectedImage(image)}
                                        aria-label={`View image of ${product.name}`}
                                    >
                                        <img
                                            src={getOptimizedImageUrl(image.imageUrl, 160)}
                                            alt={`${product.name} - məhsul şəkli`}
                                            loading="lazy"
                                            decoding="async"
                                            width="160"
                                            height="160"
                                        />
                                    </button>

                                ))}

                            </div>
                        )}

                    </div>


                    {/* RIGHT: PRODUCT INFORMATION */}

                    <div className="product-information">
                        <h1>{product.name}</h1>

                        {product.description && (
                            <p className="product-description">
                                {product.description}
                            </p>
                        )}

                        <div className="product-price">
                            <span>{product.price} AZN</span>
                        </div>
                        {/* <Link
                        to={`/furniture-designer/${product.id}`}
                        className="furniture-designer-btn"
                    >
                        <span className="designer-btn-icon">
                            <FiSliders />
                        </span>

                        <span className="designer-btn-content">
                            <strong>Design Your Furniture</strong>
                            <small>Customize colors, materials and more</small>
                        </span>

                        <FiArrowUpRight className="designer-btn-arrow" />
                    </Link> */}
                        <div className="product-info-divider"></div>

                        <div className="product-info-footer">
                            <span>Premium Outdoor Furniture</span>
                            <span>Garden Wood</span>
                        </div>

                    </div>

                </div>
                {/* RELATED PRODUCTS */}

                {relatedProducts.length > 0 && (
                    <div className="related-products-section">

                        <div className="related-products-heading">
                            <div>
                                <span>DISCOVER MORE</span>
                                <h2>Related Products</h2>
                            </div>
                        </div>
                        <UniversalCarousel
                            autoPlay={true}
                            scrollAmount={300}
                            className="related-carousel"
                        >
                            {relatedProducts.map((item) => (
                                <div className="related-product-item" key={item.id}>
                                    <Link to={`/products/${item.id}`}
                                        className="product-link"
                                        key={item.id}
                                    >
                                        <ProductCard
                                            image={item.images?.[0]?.imageUrl ?? ""}
                                            name={item.name}
                                            price={item.price}
                                        />
                                    </Link>
                                </div>
                            ))}
                        </UniversalCarousel>


                    </div>
                )}
            </section>
        </>
    );
}
export default ProductDetailsPage;
//  {relatedProducts.map((item) => (

//                             <Link
//                                 to={`/products/${item.id}`}
//                                 className="related-product-card"
//                                 key={item.id}
//                             >

//                                 <div className="related-product-image">
//                                     <img
//                                         src={item.images?.[0]?.imageUrl}
//                                         alt={item.name}
//                                         loading="lazy"
//                                     />
//                                 </div>

//                                 <div className="related-product-info">
//                                     <h3>{item.name}</h3>
//                                     <p>{item.price} AZN</p>
//                                 </div>

//                             </Link>

//                         ))}

