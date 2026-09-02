import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Check,
  Heart,
  MapPin,
  Minus,
  Plus,
  RotateCcw,
  Share2,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Star,
  Truck,
  ZoomIn,
} from "lucide-react";

import {
  Link,
  useNavigate,
  useParams,
} from "react-router-dom";

import {
  getProductById,
  getProducts,
} from "../services/api";

import { useCart } from "../context/useCart";

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const {
    addItem,
  } = useCart();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [selectedImage, setSelectedImage] =
    useState(0);

  const [quantity, setQuantity] =
    useState(1);

  const [isWishlisted, setIsWishlisted] =
    useState(false);

  const [addingToCart, setAddingToCart] =
    useState(false);

  const [buyingNow, setBuyingNow] =
    useState(false);

  const [pincode, setPincode] =
    useState("");

  const [deliveryMessage, setDeliveryMessage] =
    useState("");

  const [activeAccordion, setActiveAccordion] =
    useState("description");

  /*
  |--------------------------------------------------------------------------
  | FETCH PRODUCT
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    const loadProduct = async () => {
      try {
        setLoading(true);
        setError("");

        const data =
          await getProductById(id);

        /*
         * Supports:
         *
         * { product: {...} }
         *
         * or
         *
         * {...product}
         */

        const fetchedProduct =
          data?.product ||
          data?.data?.product ||
          data?.data ||
          data;

        setProduct(fetchedProduct);

      } catch (err) {
        console.error(
          "Product details error:",
          err
        );

        setError(
          err?.message ||
          "Failed to load product."
        );
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      loadProduct();
    }
  }, [id]);

  /*
  |--------------------------------------------------------------------------
  | FETCH RELATED PRODUCTS
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    const loadRelatedProducts =
      async () => {
        if (!product) return;

        try {
          const data =
            await getProducts();

          const products =
            data?.products || [];

          const currentCategoryId =
            typeof product.category ===
              "object"
              ? product.category?._id
              : product.category;

          const related =
            products
              .filter((item) => {
                if (
                  item._id === product._id
                ) {
                  return false;
                }

                const itemCategoryId =
                  typeof item.category ===
                    "object"
                    ? item.category?._id
                    : item.category;

                return (
                  itemCategoryId ===
                  currentCategoryId
                );
              })
              .slice(0, 4);

          setRelatedProducts(
            related
          );

        } catch (err) {
          console.error(
            "Related products error:",
            err
          );
        }
      };

    loadRelatedProducts();
  }, [product]);

  /*
  |--------------------------------------------------------------------------
  | IMAGE HANDLING
  |--------------------------------------------------------------------------
  */

  const images = useMemo(() => {
    if (!product) {
      return [];
    }

    if (
      Array.isArray(product.images) &&
      product.images.length > 0
    ) {
      return product.images;
    }

    if (product.image) {
      return [product.image];
    }

    return [
      "/placeholder-furniture.jpg",
    ];
  }, [product]);

  /*
  |--------------------------------------------------------------------------
  | IMAGE URL
  |--------------------------------------------------------------------------
  */

  const getImageUrl = (image) => {
    if (!image) {
      return "/images/products/placeholder.jpg";
    }

    // Already a complete URL
    if (
      image.startsWith("http://") ||
      image.startsWith("https://")
    ) {
      return image;
    }

    // Already contains the images/products path
    if (image.startsWith("/images/products/")) {
      return image;
    }

    // Stored as "table.jpg"
    return `/images/products/${image}`;
  };
  /*
  |--------------------------------------------------------------------------
  | CATEGORY
  |--------------------------------------------------------------------------
  */

  const categoryName =
    typeof product?.category ===
      "object"
      ? product?.category?.name
      : product?.category ||
      "Furniture";

  /*
  |--------------------------------------------------------------------------
  | STOCK
  |--------------------------------------------------------------------------
  */

  const stock = Number(
    product?.stock || 0
  );

  /*
  |--------------------------------------------------------------------------
  | PRICE
  |--------------------------------------------------------------------------
  */

  const price = Number(
    product?.price || 0
  );

  const originalPrice =
    Number(
      product?.originalPrice ||
      product?.mrp ||
      product?.comparePrice ||
      price
    );

  const discount =
    originalPrice > price
      ? Math.round(
        ((originalPrice - price) /
          originalPrice) *
        100
      )
      : 0;

  /*
  |--------------------------------------------------------------------------
  | RATING
  |--------------------------------------------------------------------------
  */

  const rating = Number(
    product?.rating ||
    product?.averageRating ||
    0
  );

  const reviewsCount = Number(
    product?.reviewCount ||
    product?.reviews?.length ||
    0
  );

  /*
  |--------------------------------------------------------------------------
  | QUANTITY
  |--------------------------------------------------------------------------
  */

  const increaseQuantity = () => {
    setQuantity((current) =>
      Math.min(
        current + 1,
        stock
      )
    );
  };

  const decreaseQuantity = () => {
    setQuantity((current) =>
      Math.max(
        current - 1,
        1
      )
    );
  };

  /*
  |--------------------------------------------------------------------------
  | ADD TO CART
  |--------------------------------------------------------------------------
  */

  const handleAddToCart =
    async () => {
      if (!product?._id) {
        return;
      }

      if (stock <= 0) {
        return;
      }

      try {
        setAddingToCart(true);

        await addItem(
          product._id,
          quantity
        );

        alert(
          `${quantity} ${quantity === 1
            ? "item"
            : "items"
          } added to cart.`
        );

      } catch (err) {
        alert(
          err?.message ||
          "Unable to add product to cart."
        );
      } finally {
        setAddingToCart(false);
      }
    };

  /*
  |--------------------------------------------------------------------------
  | BUY NOW
  |--------------------------------------------------------------------------
  */

  const handleBuyNow =
    async () => {
      if (!product?._id) {
        return;
      }

      if (stock <= 0) {
        return;
      }

      try {
        setBuyingNow(true);

        await addItem(
          product._id,
          quantity
        );

        navigate("/cart");

      } catch (err) {
        alert(
          err?.message ||
          "Unable to proceed."
        );
      } finally {
        setBuyingNow(false);
      }
    };

  /*
  |--------------------------------------------------------------------------
  | WISHLIST
  |--------------------------------------------------------------------------
  */

  const toggleWishlist = () => {
    setIsWishlisted(
      (current) => !current
    );
  };

  /*
  |--------------------------------------------------------------------------
  | DELIVERY
  |--------------------------------------------------------------------------
  */

  const checkDelivery = () => {
    if (
      !/^\d{6}$/.test(
        pincode
      )
    ) {
      setDeliveryMessage(
        "Enter a valid 6-digit pincode."
      );

      return;
    }

    setDeliveryMessage(
      "Delivery is available to this pincode."
    );
  };

  /*
  |--------------------------------------------------------------------------
  | SHARE
  |--------------------------------------------------------------------------
  */

  const handleShare =
    async () => {
      const url =
        window.location.href;

      try {
        if (
          navigator.share
        ) {
          await navigator.share({
            title:
              product.name,
            text:
              product.description ||
              product.name,
            url,
          });
        } else {
          await navigator.clipboard.writeText(
            url
          );

          alert(
            "Product link copied."
          );
        }
      } catch {
        /*
         * User cancelled share.
         */
      }
    };

  /*
  |--------------------------------------------------------------------------
  | ACCORDION
  |--------------------------------------------------------------------------
  */

  const toggleAccordion = (
    name
  ) => {
    setActiveAccordion(
      (current) =>
        current === name
          ? ""
          : name
    );
  };

  /*
  |--------------------------------------------------------------------------
  | LOADING
  |--------------------------------------------------------------------------
  */

  if (loading) {
    return (
      <main className="min-h-screen bg-[#f0ddbc] p-6 pt-32">
        <div className="mx-auto max-w-7xl animate-pulse">
          <div className="grid gap-10 lg:grid-cols-2">
            <div className="aspect-square bg-[#411900]/10" />

            <div className="space-y-6">
              <div className="h-8 w-3/4 bg-[#411900]/10" />

              <div className="h-5 w-1/3 bg-[#411900]/10" />

              <div className="h-12 w-1/2 bg-[#411900]/10" />

              <div className="h-24 bg-[#411900]/10" />
            </div>
          </div>
        </div>
      </main>
    );
  }

  /*
  |--------------------------------------------------------------------------
  | ERROR
  |--------------------------------------------------------------------------
  */

  if (error || !product) {
    return (
      <main className="min-h-screen bg-[#f0ddbc] text-[#411900] flex items-center justify-center px-6">
        <div className="text-center">
          <h1 className="text-4xl font-light">
            Product not found
          </h1>

          <p className="mt-4 text-sm opacity-60">
            {error ||
              "This product doesn't exist."}
          </p>

          <Link
            to="/Shop"
            className="mt-8 inline-flex items-center gap-2 border-b border-[#411900] pb-1"
          >
            <ArrowLeft size={16} />
            Back to Shop
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f0ddbc] text-[#411900]">

      {/* ==================================================
          BREADCRUMB
      ================================================== */}

      <section className="px-5 pt-28 md:px-10 lg:px-16 lg:pt-36">

        <div className="mx-auto max-w-[1600px]">

          <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.15em] opacity-50">

            <Link to="/">
              Home
            </Link>

            <span>/</span>

            <Link to="/Shop">
              Shop
            </Link>

            <span>/</span>

            <span>
              {categoryName}
            </span>

            <span>/</span>

            <span>
              {product.name}
            </span>

          </div>

        </div>

      </section>

      {/* ==================================================
          PRODUCT
      ================================================== */}

      <section className="px-5 py-10 md:px-10 lg:px-16 lg:py-16">

        <div className="mx-auto grid max-w-[1600px] gap-12 lg:grid-cols-2">

          {/* ============================================
              GALLERY
          ============================================= */}

          <div>

            <div className="relative overflow-hidden bg-[#e2cda7]">

              <img
                src={getImageUrl(
                  images[selectedImage]
                )}
                alt={product.name}
                className="aspect-square h-full w-full object-cover"
              />

              {/* Zoom */}

              <button
                type="button"
                onClick={() =>
                  window.open(
                    getImageUrl(
                      images[selectedImage]
                    ),
                    "_blank"
                  )
                }
                className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full bg-[#f0ddbc]"
              >
                <ZoomIn size={18} />
              </button>

              {/* Previous */}

              {images.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setSelectedImage(
                      (current) =>
                        current === 0
                          ? images.length - 1
                          : current - 1
                    )
                  }
                  className="absolute left-5 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-[#f0ddbc]"
                >
                  <ArrowLeft size={17} />
                </button>
              )}

              {/* Next */}

              {images.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setSelectedImage(
                      (current) =>
                        current ===
                          images.length - 1
                          ? 0
                          : current + 1
                    )
                  }
                  className="absolute right-5 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-[#f0ddbc]"
                >
                  <ArrowRight size={17} />
                </button>
              )}

            </div>

            {/* Thumbnails */}

            {images.length > 1 && (
              <div className="mt-4 grid grid-cols-5 gap-3">

                {images
                  .slice(0, 5)
                  .map(
                    (
                      image,
                      index
                    ) => (
                      <button
                        type="button"
                        key={`${image}-${index}`}
                        onClick={() =>
                          setSelectedImage(
                            index
                          )
                        }
                        className={`overflow-hidden border-2 ${selectedImage ===
                            index
                            ? "border-[#411900]"
                            : "border-transparent"
                          }`}
                      >
                        <img
                          src={getImageUrl(
                            image
                          )}
                          alt={`${product.name} ${index + 1
                            }`}
                          className="aspect-square w-full object-cover"
                        />
                      </button>
                    )
                  )}

              </div>
            )}

          </div>

          {/* ============================================
              DETAILS
          ============================================= */}

          <div className="lg:sticky lg:top-28 lg:self-start">

            {/* Category */}

            <p className="text-xs uppercase tracking-[0.25em] opacity-50">
              {categoryName}
            </p>

            {/* Product name */}

            <h1 className="mt-4 text-4xl font-light leading-tight md:text-5xl">
              {product.name}
            </h1>

            {/* Rating */}

            <div className="mt-5 flex items-center gap-3">

              <div className="flex gap-1">

                {Array.from({
                  length: 5,
                }).map(
                  (_, index) => (
                    <Star
                      key={index}
                      size={15}
                      fill={
                        index <
                          Math.round(
                            rating
                          )
                          ? "currentColor"
                          : "none"
                      }
                    />
                  )
                )}

              </div>

              {reviewsCount >
                0 && (
                  <span className="text-xs opacity-50">
                    {reviewsCount} reviews
                  </span>
                )}

            </div>

            {/* Price */}

            <div className="mt-7 flex items-center gap-4">

              <span className="text-3xl">
                ₹
                {price.toLocaleString(
                  "en-IN"
                )}
              </span>

              {originalPrice >
                price && (
                  <>
                    <span className="text-lg opacity-40 line-through">
                      ₹
                      {originalPrice.toLocaleString(
                        "en-IN"
                      )}
                    </span>

                    <span className="text-xs font-medium text-green-700">
                      {discount}% OFF
                    </span>
                  </>
                )}

            </div>

            <p className="mt-2 text-xs opacity-50">
              Inclusive of applicable taxes
            </p>

            {/* Description */}

            <p className="mt-8 max-w-xl text-sm leading-7 opacity-70">
              {product.description ||
                "Thoughtfully crafted furniture designed to bring warmth, character and permanence into your space."}
            </p>

            {/* Material */}

            <div className="mt-8 border-t border-[#411900]/15 pt-6">

              <p className="text-xs uppercase tracking-[0.15em] opacity-50">
                Material
              </p>

              <p className="mt-2 text-sm">
                {product.material ||
                  "Premium furniture material"}
              </p>

            </div>

            {/* Stock */}

            <div className="mt-6">

              {stock > 0 ? (
                <div className="flex items-center gap-2 text-sm text-green-700">
                  <Check size={16} />

                  {stock <= 5
                    ? `Only ${stock} left in stock`
                    : "In stock"}
                </div>
              ) : (
                <p className="text-sm text-red-600">
                  Out of stock
                </p>
              )}

            </div>

            {/* Quantity */}

            {stock > 0 && (
              <div className="mt-6 flex items-center justify-between">

                <span className="text-sm">
                  Quantity
                </span>

                <div className="flex items-center border border-[#411900]/20">

                  <button
                    type="button"
                    onClick={
                      decreaseQuantity
                    }
                    disabled={
                      quantity <= 1
                    }
                    className="flex h-11 w-11 items-center justify-center disabled:opacity-30"
                  >
                    <Minus size={16} />
                  </button>

                  <span className="w-10 text-center text-sm">
                    {quantity}
                  </span>

                  <button
                    type="button"
                    onClick={
                      increaseQuantity
                    }
                    disabled={
                      quantity >= stock
                    }
                    className="flex h-11 w-11 items-center justify-center disabled:opacity-30"
                  >
                    <Plus size={16} />
                  </button>

                </div>

              </div>
            )}

            {/* Buttons */}

            <div className="mt-6 grid gap-3 sm:grid-cols-2">

              <button
                type="button"
                disabled={
                  stock <= 0 ||
                  addingToCart
                }
                onClick={
                  handleAddToCart
                }
                className="flex items-center justify-center gap-2 border border-[#411900] py-4 text-sm disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ShoppingCart
                  size={18}
                />

                {addingToCart
                  ? "Adding..."
                  : "Add to Cart"}
              </button>

              <button
                type="button"
                disabled={
                  stock <= 0 ||
                  buyingNow
                }
                onClick={
                  handleBuyNow
                }
                className="flex items-center justify-center gap-2 bg-[#411900] py-4 text-sm text-[#f0ddbc] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ShoppingBag
                  size={18}
                />

                {buyingNow
                  ? "Processing..."
                  : "Buy Now"}
              </button>

            </div>

            {/* Wishlist */}

            <button
              type="button"
              onClick={
                toggleWishlist
              }
              className="mt-3 flex w-full items-center justify-center gap-2 border border-[#411900]/20 py-3 text-sm"
            >
              <Heart
                size={17}
                fill={
                  isWishlisted
                    ? "currentColor"
                    : "none"
                }
              />

              {isWishlisted
                ? "Added to Wishlist"
                : "Add to Wishlist"}
            </button>

            {/* Share */}

            <button
              type="button"
              onClick={
                handleShare
              }
              className="mt-3 flex w-full items-center justify-center gap-2 py-3 text-xs uppercase tracking-[0.15em] opacity-60 hover:opacity-100"
            >
              <Share2 size={15} />
              Share Product
            </button>

            {/* Delivery */}

            <div className="mt-8 border-t border-[#411900]/15 pt-6">

              <div className="flex items-center gap-2">
                <MapPin size={17} />

                <span className="text-sm font-medium">
                  Check Delivery
                </span>
              </div>

              <div className="mt-4 flex">

                <input
                  value={pincode}
                  onChange={(e) =>
                    setPincode(
                      e.target.value.replace(
                        /\D/g,
                        ""
                      )
                    )
                  }
                  maxLength={6}
                  inputMode="numeric"
                  placeholder="Enter pincode"
                  className="min-w-0 flex-1 border border-[#411900]/20 bg-transparent px-4 py-3 text-sm outline-none"
                />

                <button
                  type="button"
                  onClick={
                    checkDelivery
                  }
                  className="bg-[#411900] px-5 text-xs font-medium text-[#f0ddbc]"
                >
                  Check
                </button>

              </div>

              {deliveryMessage && (
                <p className="mt-3 text-xs">
                  {deliveryMessage}
                </p>
              )}

            </div>

          </div>
        </div>
      </section>

      {/* ==================================================
          SERVICE BENEFITS
      ================================================== */}

      <section className="border-y border-[#411900]/15 bg-[#e8d4ad]">

        <div className="mx-auto grid max-w-[1600px] md:grid-cols-3">

          <ServiceItem
            icon={
              <Truck size={21} />
            }
            title="Reliable Delivery"
            text="Carefully packed and safely delivered."
          />

          <ServiceItem
            icon={
              <ShieldCheck
                size={21}
              />
            }
            title="Quality Assured"
            text="Built with attention to detail and quality."
          />

          <ServiceItem
            icon={
              <RotateCcw
                size={21}
              />
            }
            title="Easy Returns"
            text="A simple and convenient return process."
          />

        </div>

      </section>

      {/* ==================================================
          PRODUCT INFORMATION
      ================================================== */}

      <section className="mx-auto max-w-5xl px-5 py-16 md:px-10">

        <Accordion
          title="Description"
          open={
            activeAccordion ===
            "description"
          }
          onClick={() =>
            toggleAccordion(
              "description"
            )
          }
        >
          <p className="text-sm leading-7 opacity-65">
            {product.description ||
              "Detailed product description will be available soon."}
          </p>
        </Accordion>

        <Accordion
          title="Specifications"
          open={
            activeAccordion ===
            "specifications"
          }
          onClick={() =>
            toggleAccordion(
              "specifications"
            )
          }
        >
          <div className="grid grid-cols-2 gap-x-6 gap-y-5 text-sm">

            <Spec
              label="Material"
              value={
                product.material
              }
            />

            <Spec
              label="SKU"
              value={
                product.sku
              }
            />

            <Spec
              label="Brand"
              value={
                product.brand
              }
            />

            <Spec
              label="Warranty"
              value={
                product.warranty
              }
            />

            <Spec
              label="Assembly"
              value={
                product.assemblyRequired
              }
            />

            <Spec
              label="Stock"
              value={
                product.stock
              }
            />

          </div>
        </Accordion>

        <Accordion
          title="Care Instructions"
          open={
            activeAccordion ===
            "care"
          }
          onClick={() =>
            toggleAccordion(
              "care"
            )
          }
        >
          <div className="space-y-3 text-sm leading-7 opacity-65">

            <p>
              • Clean with a soft dry cloth.
            </p>

            <p>
              • Avoid harsh chemicals.
            </p>

            <p>
              • Avoid prolonged direct sunlight.
            </p>

            <p>
              • Protect the furniture from excessive moisture.
            </p>

          </div>
        </Accordion>

      </section>

      {/* ==================================================
          REVIEWS
      ================================================== */}

      <section className="border-t border-[#411900]/15">

        <div className="mx-auto max-w-[1600px] px-5 py-16 md:px-10">

          <div className="flex items-end justify-between">

            <div>

              <p className="text-xs uppercase tracking-[0.2em] opacity-50">
                Customer feedback
              </p>

              <h2 className="mt-3 text-4xl font-light">
                Reviews
              </h2>

            </div>

            <button
              type="button"
              className="hidden border-b border-[#411900] pb-1 text-sm sm:block"
            >
              Write a review
            </button>

          </div>

          {product.reviews?.length >
            0 ? (
            <div className="mt-8 grid gap-5 md:grid-cols-2">

              {product.reviews
                .slice(0, 6)
                .map(
                  (
                    review,
                    index
                  ) => (
                    <div
                      key={
                        review._id ||
                        index
                      }
                      className="border border-[#411900]/15 p-6"
                    >

                      <div className="flex items-center gap-1">

                        {Array.from({
                          length: 5,
                        }).map(
                          (
                            _,
                            starIndex
                          ) => (
                            <Star
                              key={
                                starIndex
                              }
                              size={14}
                              fill={
                                starIndex <
                                  Number(
                                    review.rating ||
                                    0
                                  )
                                  ? "currentColor"
                                  : "none"
                              }
                            />
                          )
                        )}

                      </div>

                      <p className="mt-4 text-sm leading-6 opacity-65">
                        {review.comment ||
                          review.text ||
                          "Great product."}
                      </p>

                      <p className="mt-5 text-xs opacity-40">
                        {review.user?.name ||
                          review.userName ||
                          "Customer"}
                      </p>

                    </div>
                  )
                )}

            </div>
          ) : (
            <div className="mt-8 border border-[#411900]/15 p-10 text-center">

              <Star
                size={28}
                className="mx-auto"
              />

              <p className="mt-4 text-sm opacity-60">
                No reviews yet.
              </p>

            </div>
          )}

        </div>

      </section>

      {/* ==================================================
          RELATED PRODUCTS
      ================================================== */}

      {relatedProducts.length >
        0 && (
          <section className="mx-auto max-w-[1600px] px-5 py-16 md:px-10">

            <p className="text-xs uppercase tracking-[0.2em] opacity-50">
              More to explore
            </p>

            <h2 className="mt-3 text-4xl font-light">
              You may also like
            </h2>

            <div className="mt-8 grid grid-cols-2 gap-5 md:grid-cols-4">

              {relatedProducts.map(
                (item) => (
                  <Link
                    key={
                      item._id
                    }
                    to={`/Shop/${item._id}`}
                    className="group"
                  >

                    <div className="overflow-hidden bg-[#e2cda7]">

                      <img
                        src={getImageUrl(
                          item.image ||
                          item.images?.[0]
                        )}
                        alt={
                          item.name
                        }
                        className="aspect-4/5 w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />

                    </div>

                    <div className="pt-4">

                      <h3 className="truncate text-sm">
                        {item.name}
                      </h3>

                      <p className="mt-2 text-sm">
                        ₹
                        {Number(
                          item.price ||
                          0
                        ).toLocaleString(
                          "en-IN"
                        )}
                      </p>

                    </div>

                  </Link>
                )
              )}

            </div>

          </section>
        )}

    </main>
  );
};

/*
|--------------------------------------------------------------------------
| SERVICE ITEM
|--------------------------------------------------------------------------
*/

const ServiceItem = ({
  icon,
  title,
  text,
}) => {
  return (
    <div className="border-b border-[#411900]/15 p-7 md:border-b-0 md:border-r md:last:border-r-0">

      {icon}

      <h3 className="mt-5 text-sm font-medium">
        {title}
      </h3>

      <p className="mt-2 text-xs leading-6 opacity-55">
        {text}
      </p>

    </div>
  );
};

/*
|--------------------------------------------------------------------------
| ACCORDION
|--------------------------------------------------------------------------
*/

const Accordion = ({
  title,
  open,
  onClick,
  children,
}) => {
  return (
    <div className="border-b border-[#411900]/15">

      <button
        type="button"
        onClick={onClick}
        className="flex w-full items-center justify-between py-6 text-left"
      >

        <span className="text-lg">
          {title}
        </span>

        {open ? (
          <ChevronUp size={18} />
        ) : (
          <ChevronDown size={18} />
        )}

      </button>

      {open && (
        <div className="pb-7">
          {children}
        </div>
      )}

    </div>
  );
};

/*
|--------------------------------------------------------------------------
| SPEC
|--------------------------------------------------------------------------
*/

const Spec = ({
  label,
  value,
}) => {
  return (
    <div className="border-b border-[#411900]/10 pb-3">

      <p className="text-xs uppercase tracking-wider opacity-40">
        {label}
      </p>

      <p className="mt-1 text-sm">
        {value || "Not specified"}
      </p>

    </div>
  );
};

export default ProductDetails;