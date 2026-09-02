import Product from "../models/Product.js";

// GET /api/products
export const getProducts = async (req, res) => {
  try {
    const products = await Product.find()
      .populate("category", "name slug")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch products",
      error: error.message,
    });
  }
};

// GET /api/products/:id
export const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate(
      "category",
      "name slug"
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch product",
      error: error.message,
    });
  }
};

// POST /api/products
export const createProduct = async (req, res) => {
  try {
    const product = await Product.create(req.body);

    res.status(201).json({
      success: true,
      message: "Product created successfully",
      product,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Failed to create product",
      error: error.message,
    });
  }
};

// PUT /api/products/:id
export const updateProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Product updated successfully",
      product,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Failed to update product",
      error: error.message,
    });
  }
};

// DELETE /api/products/:id
export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete product",
      error: error.message,
    });
  }
};


export const createBulkProducts = async (req, res) => {
    try {
        const { products } = req.body;

        if (!Array.isArray(products) || products.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Products array is required.",
            });
        }

        const formattedProducts = products.map((product) => ({
            name: product.name,
            slug: product.slug,
            description: product.description,
            price: Number(product.price),

            category: product.category || undefined,

            material: product.material,
            stock: Number(product.stock),

            colors: Array.isArray(product.colors)
                ? product.colors.filter(
                      (color) => color.trim() !== ""
                  )
                : [],

            dimensions: {
                width: Number(product.dimensions?.width) || 0,
                height: Number(product.dimensions?.height) || 0,
                depth: Number(product.dimensions?.depth) || 0,
            },

            featured: Boolean(product.featured),

            images: Array.isArray(product.images)
                ? product.images.filter(
                      (image) => image.trim() !== ""
                  )
                : [],
        }));

        const createdProducts = await Product.insertMany(
            formattedProducts
        );

        return res.status(201).json({
            success: true,
            message: `${createdProducts.length} products added successfully.`,
            products: createdProducts,
        });
    } catch (error) {
        console.error("Bulk product creation error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to add products.",
            error: error.message,
        });
    }
};