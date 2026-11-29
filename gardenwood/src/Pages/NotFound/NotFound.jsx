
import React from "react";
import { Link } from "react-router-dom";
import { FiHome, FiArrowLeft } from "react-icons/fi";
import SEO from "../../Components/SEO/Seo";
import "./NotFound.css";

function NotFound() {
    return (
        <>
            <SEO
                title="404 – Səhifə tapılmadı | Garden Wood"
                description="Axtardığınız səhifə mövcud deyil."
                robots="noindex, nofollow"
            />

            <main className="not-found-page">

                <div className="not-found-container">

                    <div className="not-found-content">

                        <span className="not-found-brand">
                            GARDEN WOOD
                        </span>

                        <div className="not-found-number">
                            404
                        </div>

                        <span className="not-found-line"></span>

                        <h1>
                            Səhifə tapılmadı
                        </h1>

                        <p>
                            Təəssüf ki, axtardığınız səhifəni tapa bilmədik.
                            Səhifə silinmiş, ünvanı dəyişdirilmiş və ya
                            müvəqqəti olaraq əlçatmaz ola bilər.
                        </p>

                        <div className="not-found-actions">

                            <Link
                                to="/"
                                className="not-found-home-btn"
                            >
                                <FiHome />
                                Ana səhifəyə qayıt
                            </Link>

                            <button
                                type="button"
                                className="not-found-back-btn"
                                onClick={() => window.history.back()}
                            >
                                <FiArrowLeft />
                                Əvvəlki səhifə
                            </button>

                        </div>

                    </div>

                    <div className="not-found-decoration">
                        <div className="decoration-circle circle-one"></div>
                        <div className="decoration-circle circle-two"></div>

                        <span className="decoration-text">
                            GARDEN WOOD
                        </span>
                    </div>

                </div>

            </main>
        </>
    );
}

export default NotFound;
