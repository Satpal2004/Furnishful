import { useCallback, useEffect, useState } from "react";
import {
    Plus,
    Trash2,
    Pencil,
    Check,
    X,
    ArrowLeft,
    Boxes,
    Image as ImageIcon,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL;

const initialForm = {
    name: "",
    slug: "",
    description: "",
    image: "",
    featured: false,
};

const 
AdminCategories = () => {
    const navigate = useNavigate();

    const [categories, setCategories] = useState([]);

    const [form, setForm] = useState(initialForm);

    const [editingId, setEditingId] = useState(null);
    const [editingForm, setEditingForm] = useState(initialForm);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState(null);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // ==========================================
    // FETCH CATEGORIES
    // ==========================================

// ==========================================
// FETCH CATEGORIES
// ==========================================

const fetchCategories = useCallback(async () => {
    const response = await fetch(`${API_URL}/categories`);

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message || "Failed to fetch categories"
        );
    }

    return data.categories || data;
}, []);

// ==========================================
// REFRESH CATEGORIES
// ==========================================

const refreshCategories = useCallback(async () => {
    try {
        setLoading(true);
        setError("");

        const categories = await fetchCategories();

        setCategories(categories);
    } catch (err) {
        console.error("Failed to fetch categories:", err);
        setError(err.message);
    } finally {
        setLoading(false);
    }
}, [fetchCategories]);

// ==========================================
// INITIAL LOAD
// ==========================================

useEffect(() => {
    let cancelled = false;

    const loadCategories = async () => {
        try {
            setLoading(true);
            setError("");

            const categories = await fetchCategories();

            if (!cancelled) {
                setCategories(categories);
            }
        } catch (err) {
            if (!cancelled) {
                console.error(
                    "Failed to fetch categories:",
                    err
                );

                setError(err.message);
            }
        } finally {
            if (!cancelled) {
                setLoading(false);
            }
        }
    };

    loadCategories();

    return () => {
        cancelled = true;
    };
}, [fetchCategories]);

    // ==========================================
    // FORM CHANGE
    // ==========================================

    const handleFormChange = (field, value) => {
        setForm((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    // ==========================================
    // EDIT FORM CHANGE
    // ==========================================

    const handleEditingChange = (field, value) => {
        setEditingForm((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    // ==========================================
    // AUTO GENERATE SLUG
    // ==========================================

    const generateSlug = (value) => {
        return value
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9\s-]/g, "")
            .replace(/\s+/g, "-")
            .replace(/-+/g, "-");
    };

    // ==========================================
    // NAME CHANGE
    // ==========================================

    const handleNameChange = (value) => {
        setForm((prev) => ({
            ...prev,
            name: value,
            slug: generateSlug(value),
        }));
    };

    // ==========================================
    // ADD CATEGORY
    // ==========================================

    const handleAddCategory = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (!form.name.trim()) {
            setError("Category name is required.");
            return;
        }

        if (!form.slug.trim()) {
            setError("Category slug is required.");
            return;
        }

        try {
            setSaving(true);

            const response = await fetch(
                `${API_URL}/categories`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        name: form.name.trim(),
                        slug: form.slug.trim(),
                        description: form.description.trim(),
                        image: form.image.trim(),
                        featured: form.featured,
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Failed to create category"
                );
            }

            setForm(initialForm);

            setSuccess(
                "Category added successfully."
            );

            await refreshCategories();
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    // ==========================================
    // START EDITING
    // ==========================================

    const startEditing = (category) => {
        setEditingId(category._id);

        setEditingForm({
            name: category.name || "",
            slug: category.slug || "",
            description: category.description || "",
            image: category.image || "",
            featured: Boolean(category.featured),
        });

        setError("");
        setSuccess("");
    };

    // ==========================================
    // CANCEL EDITING
    // ==========================================

    const cancelEditing = () => {
        setEditingId(null);
        setEditingForm(initialForm);
    };

    // ==========================================
    // UPDATE CATEGORY
    // ==========================================

    const handleUpdateCategory = async (id) => {
        setError("");
        setSuccess("");

        if (!editingForm.name.trim()) {
            setError("Category name is required.");
            return;
        }

        if (!editingForm.slug.trim()) {
            setError("Category slug is required.");
            return;
        }

        try {
            setSaving(true);

            const response = await fetch(
                `${API_URL}/categories/${id}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        name: editingForm.name.trim(),
                        slug: editingForm.slug.trim(),
                        description:
                            editingForm.description.trim(),
                        image: editingForm.image.trim(),
                        featured: editingForm.featured,
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Failed to update category"
                );
            }

            cancelEditing();

            setSuccess(
                "Category updated successfully."
            );

            await refreshCategories();
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    // ==========================================
    // DELETE CATEGORY
    // ==========================================

    const handleDeleteCategory = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this category?"
        );

        if (!confirmed) return;

        try {
            setDeletingId(id);
            setError("");
            setSuccess("");

            const response = await fetch(
                `${API_URL}/categories/${id}`,
                {
                    method: "DELETE",
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Failed to delete category"
                );
            }

            setSuccess(
                "Category deleted successfully."
            );

            await refreshCategories();
        } catch (err) {
            setError(err.message);
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <div className="min-h-screen bg-[#f0ddbc] text-[#411900]">

            {/* =========================================
                HEADER
            ========================================= */}

            <header className="border-b border-[#411900]/15">

                <div className="max-w-7xl mx-auto px-5 md:px-8 py-6 flex items-center justify-between">

                    <div className="flex items-center gap-4">

                        <button
                            type="button"
                            onClick={() =>
                                navigate("/admin")
                            }
                            className="
                                w-10 h-10
                                border border-[#411900]/20
                                flex items-center justify-center
                                hover:bg-[#411900]
                                hover:text-[#f0ddbc]
                                transition-colors
                            "
                        >
                            <ArrowLeft
                                size={17}
                                strokeWidth={1.3}
                            />
                        </button>

                        <div>

                            <p className="text-[9px] uppercase tracking-[0.25em] opacity-40">
                                Admin / Categories
                            </p>

                            <h1 className="text-2xl md:text-3xl font-light mt-1">
                                Manage categories
                            </h1>

                        </div>

                    </div>

                    <div className="flex items-center gap-2 text-xs opacity-50">
                        <Boxes size={15} />
                        {categories.length} categories
                    </div>

                </div>

            </header>


            {/* =========================================
                CONTENT
            ========================================= */}

            <main className="max-w-7xl mx-auto px-5 md:px-8 py-8">

                {/* ERROR */}

                {error && (
                    <div className="mb-6 border border-red-900/20 bg-red-900/5 px-5 py-4 text-sm text-red-900">
                        {error}
                    </div>
                )}

                {/* SUCCESS */}

                {success && (
                    <div className="mb-6 border border-green-900/20 bg-green-900/5 px-5 py-4 text-sm text-green-900">
                        {success}
                    </div>
                )}


                {/* =========================================
                    ADD CATEGORY
                ========================================= */}

                <section className="border border-[#411900]/15">

                    <div className="p-5 md:p-7 border-b border-[#411900]/10">

                        <p className="text-[10px] uppercase tracking-[0.18em] opacity-45">
                            New category
                        </p>

                        <h2 className="text-2xl font-light mt-2">
                            Add category
                        </h2>

                    </div>


                    <form
                        onSubmit={handleAddCategory}
                        className="p-5 md:p-7"
                    >

                        <div className="grid md:grid-cols-2 gap-6">

                            {/* NAME */}

                            <div>

                                <label className="block text-[10px] uppercase tracking-[0.15em] opacity-50 mb-2">
                                    Name *
                                </label>

                                <input
                                    type="text"
                                    id="username"
                                    value={form.name}
                                    onChange={(e) =>
                                        handleNameChange(
                                            e.target.value
                                        )
                                    }
                                    placeholder="Living Room"
                                    className="
                                        w-full
                                        bg-transparent
                                        border-b border-[#411900]/25
                                        py-3
                                        outline-none
                                    "
                                />

                            </div>


                            {/* SLUG */}

                            <div>

                                <label className="block text-[10px] uppercase tracking-[0.15em] opacity-50 mb-2">
                                    Slug *
                                </label>

                                <input
                                    type="text"
                                    id="slug"
                                    value={form.slug}
                                    onChange={(e) =>
                                        handleFormChange(
                                            "slug",
                                            generateSlug(
                                                e.target.value
                                            )
                                        )
                                    }
                                    placeholder="living-room"
                                    className="
                                        w-full
                                        bg-transparent
                                        border-b border-[#411900]/25
                                        py-3
                                        outline-none
                                    "
                                />

                            </div>


                            {/* DESCRIPTION */}

                            <div className="md:col-span-2">

                                <label className="block text-[10px] uppercase tracking-[0.15em] opacity-50 mb-2">
                                    Description
                                </label>

                                <textarea
                                    rows="4"
                                    value={form.description}
                                    onChange={(e) =>
                                        handleFormChange(
                                            "description",
                                            e.target.value
                                        )
                                    }
                                    placeholder="Furniture for living spaces..."
                                    className="
                                        w-full
                                        bg-transparent
                                        border border-[#411900]/20
                                        p-3
                                        outline-none
                                        resize-none
                                    "
                                />

                            </div>


                            {/* IMAGE */}

                            <div className="md:col-span-2">

                                <label className="block text-[10px] uppercase tracking-[0.15em] opacity-50 mb-2">
                                    Image
                                </label>

                                <div className="flex gap-3">

                                    <div className="w-11 h-11 border border-[#411900]/15 flex items-center justify-center">
                                        <ImageIcon
                                            size={17}
                                            strokeWidth={1.3}
                                        />
                                    </div>

                                    <input
                                        type="text"
                                        id="image"
                                        name="image"
                                        value={form.image}
                                        onChange={(e) =>
                                            handleFormChange(
                                                "image",
                                                e.target.value
                                            )
                                        }
                                        placeholder="/images/categories/living-room.jpg"
                                        className="
                                            flex-1
                                            bg-transparent
                                            border-b border-[#411900]/25
                                            py-3
                                            outline-none
                                        "
                                    />

                                </div>

                                <p className="text-[10px] opacity-35 mt-2">
                                    Store the image path or image URL.
                                </p>

                            </div>


                            {/* FEATURED */}

                            <div className="md:col-span-2">

                                <label className="flex items-center gap-3 cursor-pointer">

                                    <input
                                        type="checkbox"
                                        id="featured"
                                        name="featured"
                                        checked={form.featured}
                                        onChange={(e) =>
                                            handleFormChange(
                                                "featured",
                                                e.target.checked
                                            )
                                        }
                                    />

                                    <span className="text-sm">
                                        Featured category
                                    </span>

                                </label>

                            </div>

                        </div>


                        {/* ADD BUTTON */}

                        <div className="mt-7 flex justify-end">

                            <button
                                type="submit"
                                disabled={saving}
                                className="
                                    bg-[#411900]
                                    text-[#f0ddbc]
                                    px-6 py-3.5
                                    flex items-center gap-2
                                    text-sm
                                    disabled:opacity-50
                                "
                            >
                                <Plus
                                    size={17}
                                    strokeWidth={1.3}
                                />

                                {saving
                                    ? "Adding..."
                                    : "Add category"}
                            </button>

                        </div>

                    </form>

                </section>


                {/* =========================================
                    CATEGORY LIST
                ========================================= */}

                <section className="mt-8 border border-[#411900]/15">

                    <div className="p-5 md:p-7 border-b border-[#411900]/15">

                        <p className="text-[10px] uppercase tracking-[0.18em] opacity-45">
                            Inventory structure
                        </p>

                        <h2 className="text-2xl font-light mt-2">
                            All categories
                        </h2>

                    </div>


                    {loading ? (

                        <div className="py-20 text-center text-sm opacity-50">
                            Loading categories...
                        </div>

                    ) : categories.length === 0 ? (

                        <div className="py-20 text-center">

                            <p className="text-sm opacity-50">
                                No categories found.
                            </p>

                            <p className="text-xs opacity-35 mt-2">
                                Add your first furniture category above.
                            </p>

                        </div>

                    ) : (

                        <div>

                            {categories.map((category) => {

                                const isEditing =
                                    editingId ===
                                    category._id;

                                return (
                                    <article
                                        key={category._id}
                                        className="
                                            border-b
                                            last:border-b-0
                                            border-[#411900]/10
                                            p-5 md:p-6
                                        "
                                    >

                                        {isEditing ? (

                                            /* =========================
                                               EDIT MODE
                                            ========================= */

                                            <div className="grid md:grid-cols-2 gap-6">

                                                {/* NAME */}

                                                <div>

                                                    <label className="block text-[10px] uppercase tracking-[0.15em] opacity-50 mb-2">
                                                        Name *
                                                    </label>

                                                    <input
                                                        type="text"
                                                        name="username"
                                                        id="edusername"
                                                        value={
                                                            editingForm.name
                                                        }
                                                        onChange={(e) =>
                                                            handleEditingChange(
                                                                "name",
                                                                e.target.value
                                                            )
                                                        }
                                                        className="
                                                            w-full
                                                            bg-transparent
                                                            border-b border-[#411900]/25
                                                            py-3
                                                            outline-none
                                                        "
                                                        autoFocus
                                                    />

                                                </div>


                                                {/* SLUG */}

                                                <div>

                                                    <label className="block text-[10px] uppercase tracking-[0.15em] opacity-50 mb-2">
                                                        Slug *
                                                    </label>

                                                    <input
                                                        type="text"
                                                        id="edslug"
                                                        name="slug"
                                                        value={
                                                            editingForm.slug
                                                        }
                                                        onChange={(e) =>
                                                            handleEditingChange(
                                                                "slug",
                                                                generateSlug(
                                                                    e.target.value
                                                                )
                                                            )
                                                        }
                                                        className="
                                                            w-full
                                                            bg-transparent
                                                            border-b border-[#411900]/25
                                                            py-3
                                                            outline-none
                                                        "
                                                    />

                                                </div>


                                                {/* DESCRIPTION */}

                                                <div className="md:col-span-2">

                                                    <label className="block text-[10px] uppercase tracking-[0.15em] opacity-50 mb-2">
                                                        Description
                                                    </label>

                                                    <textarea
                                                        rows="3"
                                                        value={
                                                            editingForm.description
                                                        }
                                                        onChange={(e) =>
                                                            handleEditingChange(
                                                                "description",
                                                                e.target.value
                                                            )
                                                        }
                                                        className="
                                                            w-full
                                                            bg-transparent
                                                            border border-[#411900]/20
                                                            p-3
                                                            outline-none
                                                            resize-none
                                                        "
                                                    />

                                                </div>


                                                {/* IMAGE */}

                                                <div className="md:col-span-2">

                                                    <label className="block text-[10px] uppercase tracking-[0.15em] opacity-50 mb-2">
                                                        Image
                                                    </label>

                                                    <input
                                                        type="text"
                                                        id="edimage"
                                                        name="image"
                                                        value={
                                                            editingForm.image
                                                        }
                                                        onChange={(e) =>
                                                            handleEditingChange(
                                                                "image",
                                                                e.target.value
                                                            )
                                                        }
                                                        className="
                                                            w-full
                                                            bg-transparent
                                                            border-b border-[#411900]/25
                                                            py-3
                                                            outline-none
                                                        "
                                                    />

                                                </div>


                                                {/* FEATURED */}

                                                <div className="md:col-span-2">

                                                    <label className="flex items-center gap-3 cursor-pointer">

                                                        <input
                                                            type="checkbox"
                                                            id="edfeatured"
                                                            name="featured"
                                                            checked={
                                                                editingForm.featured
                                                            }
                                                            onChange={(e) =>
                                                                handleEditingChange(
                                                                    "featured",
                                                                    e.target.checked
                                                                )
                                                            }
                                                        />

                                                        <span className="text-sm">
                                                            Featured category
                                                        </span>

                                                    </label>

                                                </div>


                                                {/* EDIT ACTIONS */}

                                                <div className="md:col-span-2 flex justify-end gap-2">

                                                    <button
                                                        type="button"
                                                        onClick={
                                                            cancelEditing
                                                        }
                                                        className="
                                                            px-5 py-3
                                                            border border-[#411900]/20
                                                            flex items-center gap-2
                                                            text-sm
                                                        "
                                                    >
                                                        <X
                                                            size={15}
                                                            strokeWidth={1.3}
                                                        />
                                                        Cancel
                                                    </button>


                                                    <button
                                                        type="button"
                                                        disabled={saving}
                                                        onClick={() =>
                                                            handleUpdateCategory(
                                                                category._id
                                                            )
                                                        }
                                                        className="
                                                            px-5 py-3
                                                            bg-[#411900]
                                                            text-[#f0ddbc]
                                                            flex items-center gap-2
                                                            text-sm
                                                        "
                                                    >
                                                        <Check
                                                            size={15}
                                                            strokeWidth={1.3}
                                                        />
                                                        Save changes
                                                    </button>

                                                </div>

                                            </div>

                                        ) : (

                                            /* =========================
                                               DISPLAY MODE
                                            ========================= */

                                            <div className="flex flex-col lg:flex-row gap-6">

                                                {/* IMAGE */}

                                                <div className="
                                                    w-full
                                                    lg:w-36
                                                    h-28
                                                    shrink-0
                                                    border
                                                    border-[#411900]/10
                                                    overflow-hidden
                                                    bg-[#411900]/5
                                                ">

                                                    {category.image ? (

                                                        <img
                                                            // src={
                                                            //     category.image.startsWith(
                                                            //         "http"
                                                            //     )
                                                            //         ? category.image
                                                            //         : `${API_URL.replace( /\/api$/,  "" )}${category.image}`
                                                            // }
                                                            src={category.image}
                                                            alt={
                                                                category.name
                                                            }
                                                            className="
                                                                w-full
                                                                h-full
                                                                object-cover
                                                            "
                                                            onError={(e) => {
                                                                e.currentTarget.style.display =
                                                                    "none";
                                                            }}
                                                        />

                                                    ) : (

                                                        <div className="w-full h-full flex items-center justify-center opacity-30">
                                                            <ImageIcon
                                                                size={22}
                                                            />
                                                        </div>

                                                    )}

                                                </div>


                                                {/* INFORMATION */}

                                                <div className="flex-1">

                                                    <div className="flex flex-wrap items-center gap-3">

                                                        <h3 className="text-xl font-light">
                                                            {
                                                                category.name
                                                            }
                                                        </h3>

                                                        {category.featured && (
                                                            <span className="
                                                                text-[9px]
                                                                uppercase
                                                                tracking-[0.12em]
                                                                px-2.5
                                                                py-1
                                                                bg-[#411900]
                                                                text-[#f0ddbc]
                                                            ">
                                                                Featured
                                                            </span>
                                                        )}

                                                    </div>


                                                    <p className="text-xs opacity-45 mt-1">
                                                        /{category.slug}
                                                    </p>


                                                    {category.description && (
                                                        <p className="text-sm opacity-60 mt-3 max-w-2xl">
                                                            {
                                                                category.description
                                                            }
                                                        </p>
                                                    )}


                                                    {category.image && (
                                                        <p className="text-[9px] uppercase tracking-[0.12em] opacity-30 mt-3 break-all">
                                                            {
                                                                category.image
                                                            }
                                                        </p>
                                                    )}

                                                </div>


                                                {/* ACTIONS */}

                                                <div className="flex items-start gap-2">

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            startEditing(
                                                                category
                                                            )
                                                        }
                                                        className="
                                                            w-11 h-11
                                                            border border-[#411900]/15
                                                            flex items-center justify-center
                                                            hover:bg-[#411900]
                                                            hover:text-[#f0ddbc]
                                                            transition-colors
                                                        "
                                                    >
                                                        <Pencil
                                                            size={15}
                                                            strokeWidth={1.3}
                                                        />
                                                    </button>


                                                    <button
                                                        type="button"
                                                        disabled={
                                                            deletingId ===
                                                            category._id
                                                        }
                                                        onClick={() =>
                                                            handleDeleteCategory(
                                                                category._id
                                                            )
                                                        }
                                                        className="
                                                            w-11 h-11
                                                            border border-red-900/15
                                                            text-red-900
                                                            flex items-center justify-center
                                                            hover:bg-red-900
                                                            hover:text-white
                                                            transition-colors
                                                            disabled:opacity-40
                                                        "
                                                    >
                                                        <Trash2
                                                            size={15}
                                                            strokeWidth={1.3}
                                                        />
                                                    </button>

                                                </div>

                                            </div>
                                        )}

                                    </article>
                                );
                            })}

                        </div>
                    )}

                </section>

            </main>

        </div>
    );
};

export default AdminCategories;