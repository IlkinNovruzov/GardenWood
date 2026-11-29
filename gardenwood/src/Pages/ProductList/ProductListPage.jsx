import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import ProductCard from "../../Components/ProductCard/ProductCard";
import "./ProductList.css";
import SEO from "../../Components/SEO/Seo";
import {
    apiRequest,
    getApiErrorMessage
} from "../../Utils/api";

function ProductListPage() {
    const [searchParams] = useSearchParams();

    const search = searchParams.get('search') ?? '';
    const categoryId = searchParams.get('categoryId') ?? '';

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);


useEffect(() => {
    const controller = new AbortController();

    const fetchProducts = async () => {
        try {
            setLoading(true);
            setError(null);

            const params = new URLSearchParams();

            if (search.trim()) {
                params.append("search", search.trim());
            }

            if (categoryId) {
                params.append("categoryId", categoryId);
            }

            const query = params.toString();

            const data = await apiRequest(
                `/api/admin/product/listt${query ? `?${query}` : ""}`,
                {
                    signal: controller.signal
                }
            );

            setProducts(Array.isArray(data) ? data : []);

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

    fetchProducts();

    return () => controller.abort();

}, [search, categoryId]);


    if (loading) {
        return <div className="product-list">Loading products...</div>;
    }

    if (error) { 
        return <div className="product-list">{error}</div>;
    }

    return (
        <>
         <SEO
            title={
                search
                    ? `${search} | Garden Wood`
                    : "Bağ Mebelləri və Kolleksiyalar | Garden Wood"
            }
            description="Garden Wood premium bağ mebelləri kolleksiyası. Müasir bağ divanları, masa dəstləri və açıq hava mebellərini kəşf edin."
            robots={
                search || categoryId
                    ? "noindex, follow"
                    : "index, follow"
            }
        />
        <div className="product-grid">

            {products.length === 0 ? (
                <p className="no-products">No products found.</p>
            ) : (
                products.map(product => (
                    <Link
                        to={`/products/${product.id}`}
                        className="product-link"
                        key={product.id}
                    >
                        <ProductCard
                            image={product.images?.[0]?.imageUrl ?? ""}
                            name={product.name}
                            price={product.price}
                        />
                    </Link>
                ))
            )}

        </div>
        </>
    );
}

export default ProductListPage;
