import mongoose from "mongoose";

import Order from "../models/Order.js";
import Cart from "../models/Cart.js";
import Product from "../models/Product.js";

const SHIPPING_COST = 0;

// POST /api/orders
export const createOrder = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { shippingAddress } = req.body;

    if (
      !shippingAddress ||
      !shippingAddress.fullName ||
      !shippingAddress.phone ||
      !shippingAddress.addressLine ||
      !shippingAddress.city ||
      !shippingAddress.state ||
      !shippingAddress.postalCode
    ) {
      return res.status(400).json({
        success: false,
        message: "Complete shipping address is required",
      });
    }

    session.startTransaction();

    const cart = await Cart.findOne({
      user: req.user.id,
    }).session(session);

    if (!cart || cart.items.length === 0) {
      await session.abortTransaction();

      return res.status(400).json({
        success: false,
        message: "Your cart is empty",
      });
    }

    const orderItems = [];
    let subtotal = 0;

    for (const cartItem of cart.items) {
      const product = await Product.findById(
        cartItem.product
      ).session(session);

      if (!product) {
        throw new Error(
          `Product ${cartItem.product} no longer exists`
        );
      }

      if (product.stock < cartItem.quantity) {
        throw new Error(
          `${product.name} has only ${product.stock} item(s) available`
        );
      }

      /*
        Atomic inventory decrement.
        The condition stock >= quantity prevents
        stock from going negative.
      */
      const updatedProduct =
        await Product.findOneAndUpdate(
          {
            _id: product._id,
            stock: {
              $gte: cartItem.quantity,
            },
          },
          {
            $inc: {
              stock: -cartItem.quantity,
            },
          },
          {
            new: true,
            session,
          }
        );

      if (!updatedProduct) {
        throw new Error(
          `Not enough stock for ${product.name}`
        );
      }

      const itemSubtotal =
        product.price * cartItem.quantity;

      subtotal += itemSubtotal;

      orderItems.push({
        product: product._id,
        name: product.name,
        image: product.images?.[0] || "",
        price: product.price,
        quantity: cartItem.quantity,
        subtotal: itemSubtotal,
      });
    }

    const total = subtotal + SHIPPING_COST;

    const [order] = await Order.create(
      [
        {
          user: req.user.id,
          items: orderItems,
          shippingAddress,
          subtotal,
          shippingCost: SHIPPING_COST,
          total,
          paymentStatus: "pending",
          orderStatus: "pending",
        },
      ],
      {
        session,
      }
    );

    cart.items = [];

    await cart.save({
      session,
    });

    await session.commitTransaction();

    const populatedOrder = await Order.findById(
      order._id
    )
      .populate("user", "name email")
      .populate("items.product", "name slug images");

    res.status(201).json({
      success: true,
      message: "Order created successfully",
      order: populatedOrder,
    });
  } catch (error) {
    try {
      await session.abortTransaction();
    } catch {
      // Transaction may already be aborted
    }

    res.status(400).json({
      success: false,
      message:
        error.message || "Failed to create order",
    });
  } finally {
    await session.endSession();
  }
};

// GET /api/orders/my
export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      user: req.user.id,
    })
      .populate(
        "items.product",
        "name slug images"
      )
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch orders",
      error: error.message,
    });
  }
};

// GET /api/orders/:id
export const getMyOrderById = async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user.id,
    })
      .populate("user", "name email")
      .populate(
        "items.product",
        "name slug images"
      );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch order",
      error: error.message,
    });
  }
};

// GET /api/orders
// Admin
export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .populate(
        "items.product",
        "name slug images"
      )
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch orders",
      error: error.message,
    });
  }
};

// PATCH /api/orders/:id/status
// Admin
export const updateOrderStatus = async (req, res) => {
  try {
    const { orderStatus } = req.body;

    const allowedStatuses = [
      "pending",
      "confirmed",
      "processing",
      "shipped",
      "delivered",
      "cancelled",
    ];

    if (!allowedStatuses.includes(orderStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status",
      });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      {
        orderStatus,
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Order status updated",
      order,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update order status",
      error: error.message,
    });
  }
};

export const deleteOrder = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({
        message: "Order ID is required.",
      });
    }

    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({
        message: "Order not found.",
      });
    }

    await Order.findByIdAndDelete(id);

    return res.status(200).json({
      message: "Order deleted successfully.",
      orderId: id,
    });
  } catch (error) {
    console.error("Delete order error:", error);

    return res.status(500).json({
      message: "Failed to delete order.",
      error:
        process.env.NODE_ENV === "development"
          ? error.message
          : undefined,
    });
  }
};