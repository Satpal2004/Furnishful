import { useEffect, useState } from "react";
import { Plus, Trash2, ArrowLeft, Save } from "lucide-react";
import { useNavigate } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL;

import { getCategories } from "../../services/api";

const emptyProduct = {
    name: "",
    description: "",
    price: "",
    category: "",
    material: "",
    stock: "",
    colors: [""],
    dimensions: {
        width: "",
        height: "",
        depth: "",
    },
    featured: false,
    images: [""],
};

const AdminaddProducts = () => {
    const navigate = useNavigate();

    const [products, setProducts] = useState([{ ...emptyProduct }]);
    const [categories, setCategories] = useState([]);

    const [loading, setLoading] = useState(false);
    const [categoryLoading, setCategoryLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");


    // ============================================
    // FETCH CATEGORIES
    // ============================================

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const categoryData = await getCategories();

                // console.log("Categories API response:", categoryData);

                setCategories(categoryData.categories || []);
            } catch (err) {
                console.error("Category fetch error:", err);
                setError(err.message);
            } finally {
                setCategoryLoading(false);
            }
        };

        fetchCategories();
    }, []);

    // ============================================
    // PRODUCT FIELD CHANGE
    // ============================================

    const handleProductChange = (index, field, value) => {
        setProducts((prev) =>
            prev.map((product, i) =>
                i === index
                    ? {
                        ...product,
                        [field]: value,
                    }
                    : product
            )
        );
    };

    // ============================================
    // IMAGE FIELD CHANGE
    // ============================================

    const handleImageChange = (productIndex, imageIndex, value) => {
        setProducts((prev) =>
            prev.map((product, i) => {
                if (i !== productIndex) return product;

                const updatedImages = [...product.images];

                updatedImages[imageIndex] = value;

                return {
                    ...product,
                    images: updatedImages,
                };
            })
        );
    };

    // ============================================
    // ADD IMAGE FIELD
    // ============================================

    const addImageField = (productIndex) => {
        setProducts((prev) =>
            prev.map((product, i) =>
                i === productIndex
                    ? {
                        ...product,
                        images: [...product.images, ""],
                    }
                    : product
            )
        );
    };

    // ============================================
    // REMOVE IMAGE FIELD
    // ============================================

    const removeImageField = (productIndex, imageIndex) => {
        setProducts((prev) =>
            prev.map((product, i) => {
                if (i !== productIndex) return product;

                const updatedImages = product.images.filter(
                    (_, index) => index !== imageIndex
                );

                return {
                    ...product,
                    images: updatedImages.length ? updatedImages : [""],
                };
            })
        );
    };

    // ============================================
    // ADD ANOTHER PRODUCT
    // ============================================

    const addProduct = () => {
        setProducts((prev) => [...prev, { ...emptyProduct }]);
    };

    // ============================================
    // REMOVE PRODUCT
    // ============================================

    const removeProduct = (index) => {
        if (products.length === 1) return;

        setProducts((prev) => prev.filter((_, i) => i !== index));
    };

    // ============================================
    // VALIDATION
    // ============================================

    const validateProducts = () => {
        for (let i = 0; i < products.length; i++) {
            const product = products[i];

            if (!product.name.trim()) {
                return `Product ${i + 1}: product name is required.`;
            }

            if (!product.price || Number(product.price) <= 0) {
                return `Product ${i + 1}: enter a valid price.`;
            }

            if (!product.category) {
                return `Product ${i + 1}: select a category.`;
            }

            if (!product.material.trim()) {
                return `Product ${i + 1}: material is required.`;
            }

            if (product.stock === "" || Number(product.stock) < 0) {
                return `Product ${i + 1}: enter a valid quantity.`;
            }

            const validImages = product.images.filter(
                (image) => image.trim() !== ""
            );

            if (validImages.length === 0) {
                return `Product ${i + 1}: add at least one image path.`;
            }
        }

        return null;
    };



    // ============================================
    // SLUG GENERATION
    // ============================================

    const generateSlug = (name) => {
        return name
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9\s-]/g, "")
            .replace(/\s+/g, "-")
            .replace(/-+/g, "-");
    };

    // ============================================
    // SUBMIT ALL PRODUCTS
    // ============================================

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        const validationError = validateProducts();

        if (validationError) {
            setError(validationError);
            return;
        }

        setLoading(true);

        try {
            const payload = products.map((product) => ({
                ...product,
                slug: generateSlug(product.name),                
                price: Number(product.price),
                stock: Number(product.stock),
                images: product.images.filter(
                    (image) => image.trim() !== ""
                ),
            }));

            const response = await fetch(
                `${API_URL}/products/bulk`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        products: payload,
                    }),
                }
            );

            const data = await response.json();

            console.log("Product API response:", data);

            if (!response.ok) {
                throw new Error(
                    data.message ||
                    data.error ||
                    `Failed to add products (${response.status})`
                );
            }

            setSuccess(
                `${payload.length} product${payload.length > 1 ? "s" : ""
                } added successfully.`
            );

            setProducts([{ ...emptyProduct }]);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#f0ddbc] text-[#411900]">

            {/* HEADER */}
            <header className="border-b border-[#411900]/15">
                <div className="max-w-7xl mx-auto px-5 md:px-8 py-6 flex items-center justify-between gap-4">

                    <div className="flex items-center gap-4">
                        <button
                            type="button"
                            onClick={() => navigate("/admin")}
                            className="w-10 h-10 border border-[#411900]/20 flex items-center justify-center hover:bg-[#411900] hover:text-[#f0ddbc] transition-colors"
                        >
                            <ArrowLeft size={17} strokeWidth={1.3} />
                        </button>

                        <div>
                            <p className="text-[9px] uppercase tracking-[0.25em] opacity-40">
                                Admin / Products
                            </p>

                            <h1 className="text-2xl md:text-3xl font-light mt-1">
                                Add products
                            </h1>
                        </div>
                    </div>

                    <div className="text-xs opacity-50">
                        {products.length} product
                        {products.length > 1 ? "s" : ""}
                    </div>

                </div>
            </header>

            {/* CONTENT */}
            <main className="max-w-7xl mx-auto px-5 md:px-8 py-8">

                {error && (
                    <div className="mb-6 border border-red-900/20 bg-red-900/5 px-5 py-4 text-sm text-red-900">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="mb-6 border border-green-900/20 bg-green-900/5 px-5 py-4 text-sm text-green-900">
                        {success}
                    </div>
                )}

                <form onSubmit={handleSubmit}>

                    <div className="space-y-8">

                        {products.map((product, productIndex) => (

                            <section
                                key={productIndex}
                                className="border border-[#411900]/15 bg-[#f0ddbc]/40"
                            >

                                {/* PRODUCT HEADER */}

                                <div className="p-5 md:p-7 border-b border-[#411900]/10 flex items-center justify-between">

                                    <div>
                                        <p className="text-[9px] uppercase tracking-[0.2em] opacity-40">
                                            Product {productIndex + 1}
                                        </p>

                                        <h2 className="text-xl font-light mt-1">
                                            {product.name || "New product"}
                                        </h2>
                                    </div>

                                    {products.length > 1 && (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                removeProduct(productIndex)
                                            }
                                            className="text-red-900/70 hover:text-red-900 flex items-center gap-2 text-xs"
                                        >
                                            <Trash2 size={15} />
                                            Remove
                                        </button>
                                    )}

                                </div>

                                {/* PRODUCT FORM */}

                                <div className="p-5 md:p-7 grid md:grid-cols-2 gap-6">

                                    {/* NAME */}

                                    <div className="md:col-span-2">
                                        <label className="block text-[10px] uppercase tracking-[0.15em] opacity-50 mb-2">
                                            Product name *
                                        </label>

                                        <input
                                            type="text"
                                            id="name"
                                            name="name"
                                            value={product.name}
                                            onChange={(e) =>
                                                handleProductChange(
                                                    productIndex,
                                                    "name",
                                                    e.target.value
                                                )
                                            }
                                            placeholder="Oak Lounge Chair"
                                            className="w-full bg-transparent border-b border-[#411900]/25 py-3 outline-none"
                                        />
                                    </div>

                                    {/* DESCRIPTION */}

                                    <div className="md:col-span-2">
                                        <label className="block text-[10px] uppercase tracking-[0.15em] opacity-50 mb-2">
                                            Description
                                        </label>

                                        <textarea
                                            rows="4"
                                            value={product.description}
                                            onChange={(e) =>
                                                handleProductChange(
                                                    productIndex,
                                                    "description",
                                                    e.target.value
                                                )
                                            }
                                            placeholder="Describe the furniture..."
                                            className="w-full bg-transparent border border-[#411900]/20 p-3 outline-none resize-none"
                                        />
                                    </div>

                                    {/* PRICE */}

                                    <div>
                                        <label className="block text-[10px] uppercase tracking-[0.15em] opacity-50 mb-2">
                                            Price *
                                        </label>

                                        <input
                                            type="number"
                                            id="price"
                                            name="price"
                                            min="0"
                                            value={product.price}
                                            onChange={(e) =>
                                                handleProductChange(
                                                    productIndex,
                                                    "price",
                                                    e.target.value
                                                )
                                            }
                                            placeholder="24999"
                                            className="w-full bg-transparent border-b border-[#411900]/25 py-3 outline-none"
                                        />
                                    </div>

                                    {/* STOCK */}

                                    <div>
                                        <label className="block text-[10px] uppercase tracking-[0.15em] opacity-50 mb-2">
                                            Quantity / Stock *
                                        </label>

                                        <input
                                            type="number"
                                            name="stock"
                                            id="stock"
                                            min="0"
                                            value={product.stock}
                                            onChange={(e) =>
                                                handleProductChange(
                                                    productIndex,
                                                    "stock",
                                                    e.target.value
                                                )
                                            }
                                            placeholder="20"
                                            className="w-full bg-transparent border-b border-[#411900]/25 py-3 outline-none"
                                        />
                                    </div>

                                    {/* CATEGORY */}

                                    <div>
                                        <label className="block text-[10px] uppercase tracking-[0.15em] opacity-50 mb-2">
                                            Category *
                                        </label>

                                        <select
                                            value={product.category}
                                            onChange={(e) =>
                                                handleProductChange(
                                                    productIndex,
                                                    "category",
                                                    e.target.value
                                                )
                                            }
                                            className="w-full bg-transparent border-b border-[#411900]/25 py-3 outline-none"
                                            disabled={categoryLoading}
                                        >
                                            <option value="">
                                                Select category
                                            </option>

                                            {categories.map((category) => (
                                                <option
                                                    key={category._id}
                                                    value={category._id}
                                                >
                                                    {category.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    {/* MATERIAL */}

                                    <div>
                                        <label className="block text-[10px] uppercase tracking-[0.15em] opacity-50 mb-2">
                                            Material *
                                        </label>

                                        <input
                                            type="text"
                                            id="material"
                                            name="material"
                                            value={product.material}
                                            onChange={(e) =>
                                                handleProductChange(
                                                    productIndex,
                                                    "material",
                                                    e.target.value
                                                )
                                            }
                                            placeholder="Solid Oak Wood"
                                            className="w-full bg-transparent border-b border-[#411900]/25 py-3 outline-none"
                                        />
                                    </div>

                                    {/* COLOR */}

                                    <div>
                                        <label className="block text-[10px] uppercase tracking-[0.15em] opacity-50 mb-2">
                                            Color
                                        </label>

                                        <input
                                            type="text"
                                            id="color"
                                            name="color"
                                            value={product.color}
                                            onChange={(e) =>
                                                handleProductChange(
                                                    productIndex,
                                                    "color",
                                                    e.target.value
                                                )
                                            }
                                            placeholder="Natural Oak"
                                            className="w-full bg-transparent border-b border-[#411900]/25 py-3 outline-none"
                                        />
                                    </div>

                                    {/* DIMENSIONS */}

                                    <div>
                                        <label className="block text-[10px] uppercase tracking-[0.15em] opacity-50 mb-2">
                                            Dimensions
                                        </label>

                                        <input
                                            type="text"
                                            name="dimensions"
                                            id="dimensions"
                                            value={product.dimensions}
                                            onChange={(e) =>
                                                handleProductChange(
                                                    productIndex,
                                                    "dimensions",
                                                    e.target.value
                                                )
                                            }
                                            placeholder="80 × 75 × 85 cm"
                                            className="w-full bg-transparent border-b border-[#411900]/25 py-3 outline-none"
                                        />
                                    </div>

                                    {/* FEATURED */}

                                    <div className="md:col-span-2">
                                        <label className="flex items-center gap-3 cursor-pointer text-sm">
                                            <input
                                                type="checkbox"
                                                id="featured"
                                                name="featured"
                                                checked={product.featured}
                                                onChange={(e) =>
                                                    handleProductChange(
                                                        productIndex,
                                                        "featured",
                                                        e.target.checked
                                                    )
                                                }
                                            />

                                            <span>
                                                Mark as featured product
                                            </span>
                                        </label>
                                    </div>

                                    {/* IMAGES */}

                                    <div className="md:col-span-2">

                                        <div className="flex items-center justify-between mb-3">
                                            <label className="text-[10px] uppercase tracking-[0.15em] opacity-50">
                                                Product images *
                                            </label>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    addImageField(productIndex)
                                                }
                                                className="text-xs underline"
                                            >
                                                + Add image
                                            </button>
                                        </div>

                                        <div className="space-y-3">

                                            {product.images.map(
                                                (image, imageIndex) => (
                                                    <div
                                                        key={imageIndex}
                                                        className="flex gap-3"
                                                    >

                                                        <input
                                                            type="text"
                                                            value={image}
                                                            name="image"
                                                            id="image"
                                                            onChange={(e) =>
                                                                handleImageChange(
                                                                    productIndex,
                                                                    imageIndex,
                                                                    e.target.value
                                                                )
                                                            }
                                                            placeholder="/images/products/product-1.jpg"
                                                            className="flex-1 bg-transparent border border-[#411900]/20 p-3 text-sm outline-none"
                                                        />

                                                        {product.images.length > 1 && (
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    removeImageField(
                                                                        productIndex,
                                                                        imageIndex
                                                                    )
                                                                }
                                                                className="w-11 border border-[#411900]/15 flex items-center justify-center hover:bg-red-900 hover:text-white transition-colors"
                                                            >
                                                                <Trash2 size={15} />
                                                            </button>
                                                        )}

                                                    </div>
                                                )
                                            )}

                                        </div>
                                    </div>

                                </div>
                            </section>
                        ))}

                    </div>

                    {/* ACTIONS */}

                    <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-between">

                        <button
                            type="button"
                            onClick={addProduct}
                            className="border border-[#411900]/25 px-6 py-3.5 flex items-center justify-center gap-2 text-sm hover:bg-[#411900] hover:text-[#f0ddbc] transition-colors"
                        >
                            <Plus size={17} strokeWidth={1.3} />
                            Add another product
                        </button>

                        <button
                            type="submit"
                            disabled={loading}
                            className="bg-[#411900] text-[#f0ddbc] px-7 py-3.5 flex items-center justify-center gap-3 text-sm disabled:opacity-50"
                        >
                            <Save size={17} strokeWidth={1.3} />

                            {loading
                                ? "Adding products..."
                                : `Add ${products.length} product${products.length > 1 ? "s" : ""
                                } to inventory`}
                        </button>

                    </div>

                </form>
            </main>
        </div>
    );
};

export default AdminaddProducts;