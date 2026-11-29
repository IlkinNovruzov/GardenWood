import { useEffect } from "react";

function SEO({
    title,
    description,
    image,
    type = "website",
    robots = "index, follow",
    canonicalUrl
}) {
    useEffect(() => {

        // Page title
        document.title = title;

        // Meta tag helper
        const setMeta = (attribute, name, content) => {

            let element = document.head.querySelector(
                `meta[${attribute}="${name}"]`
            );

            if (!content) {
                element?.remove();
                return;
            }

            if (!element) {
                element = document.createElement("meta");
                element.setAttribute(attribute, name);
                document.head.appendChild(element);
            }

            element.setAttribute("content", content);
        };

        // Canonical helper
        const setCanonical = (url) => {

            let element = document.querySelector(
                'link[rel="canonical"]'
            );

            if (!url) {
                element?.remove();
                return;
            }

            if (!element) {
                element = document.createElement("link");
                element.rel = "canonical";
                document.head.appendChild(element);
            }

            element.href = url;
        };

        // Normalize image URL
        const imageUrl = image
            ? new URL(image, window.location.origin).href
            : null;

        // Standard SEO
        setMeta("name", "description", description);
        setMeta("name", "robots", robots);

        // Open Graph
        setMeta("property", "og:type", type);
        setMeta("property", "og:site_name", "Garden Wood");
        setMeta("property", "og:title", title);
        setMeta("property", "og:description", description);
        setMeta("property", "og:url", window.location.href);
        setMeta("property", "og:locale", "az_AZ");
        setMeta("property", "og:image", imageUrl);

        // Twitter
        setMeta(
            "name",
            "twitter:card",
            imageUrl ? "summary_large_image" : "summary"
        );

        setMeta("name", "twitter:title", title);
        setMeta("name", "twitter:description", description);
        setMeta("name", "twitter:image", imageUrl);

        // Canonical
        setCanonical(canonicalUrl);

    }, [
        title,
        description,
        image,
        type,
        robots,
        canonicalUrl
    ]);

    return null;
}

export default SEO;
