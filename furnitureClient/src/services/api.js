// const API_URL = "http://localhost:5000/api";
const API_URL = import.meta.env.VITE_API_URL;

export const getProducts = async () => {
  const response = await fetch(`${API_URL}/products`);

  if (!response.ok) {
    throw new Error("Failed to fetch products");
  }

  return response.json();
};

export const getProductById = async (id) => {
  const response = await fetch(`${API_URL}/products/${id}`);

  if (!response.ok) {
    throw new Error("Failed to fetch product");
  }

  return response.json();
};

export const getCategories = async () => {
  const response = await fetch(`${API_URL}/categories`);

  if (!response.ok) {
    throw new Error("Failed to fetch categories");
  }

  return response.json();
};


export const getCustomers = async (token) => {
  const response = await fetch(
    `${API_URL}/admin/users`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to fetch customers"
    );
  }

  return data;
};



export const getCart = async (token) => {
  const response = await fetch(
    `${API_URL}/cart`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to fetch cart"
    );
  }

  return data;
};

export const addToCart = async (
  token,
  productId,
  quantity = 1
) => {
  const response = await fetch(
    `${API_URL}/cart`,
    {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },

      body: JSON.stringify({
        productId,
        quantity,
      }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to add to cart"
    );
  }

  return data;
};

export const updateCartItem = async (
  token,
  productId,
  quantity
) => {
  const response = await fetch(
    `${API_URL}/cart/${productId}`,
    {
      method: "PUT",

      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },

      body: JSON.stringify({
        quantity,
      }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to update cart"
    );
  }

  return data;
};

export const removeFromCart = async (
  token,
  productId
) => {
  const response = await fetch(
    `${API_URL}/cart/${productId}`,
    {
      method: "DELETE",

      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to remove item"
    );
  }

  return data;
};

export const clearCart = async (token) => {
  const response = await fetch(
    `${API_URL}/cart`,
    {
      method: "DELETE",

      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to clear cart"
    );
  }

  return data;
};


export const createOrder = async (
  token,
  shippingAddress
) => {
  const response = await fetch(
    `${API_URL}/orders`,
    {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },

      body: JSON.stringify({
        shippingAddress,
      }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to create order"
    );
  }

  return data;
};

export const getMyOrders = async (token) => {
  const response = await fetch(
    `${API_URL}/orders/my`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to fetch orders"
    );
  }

  return data;
};

export const getMyOrderById = async (
  token,
  orderId
) => {
  const response = await fetch(
    `${API_URL}/orders/my/${orderId}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to fetch order"
    );
  }

  return data;
};

export const submitContactEnquiry = async (
  token,
  enquiryData
) => {
  const response = await fetch(
    `${API_URL}/contact`,
    {
      method: "POST",

      headers: {
        "Content-Type":
          "application/json",

        Authorization: `Bearer ${token}`,
      },

      body: JSON.stringify(
        enquiryData
      ),
    }
  );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
      "Failed to send enquiry"
    );
  }

  return data;
};

export const getContactEnquiries =
  async (token) => {
    const response = await fetch(
      `${API_URL}/contact/admin`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data =
      await response.json();

    if (!response.ok) {
      throw new Error(
        data.message ||
        "Failed to fetch enquiries"
      );
    }

    return data;
  };

export const updateContactEnquiry =
  async (
    token,
    id,
    updateData
  ) => {
    const response = await fetch(
      `${API_URL}/contact/admin/${id}`,
      {
        method: "PATCH",

        headers: {
          "Content-Type":
            "application/json",

          Authorization: `Bearer ${token}`,
        },

        body: JSON.stringify(
          updateData
        ),
      }
    );

    const data =
      await response.json();

    if (!response.ok) {
      throw new Error(
        data.message ||
        "Failed to update enquiry"
      );
    }

    return data;
  };

export const getAdminOrders = async (token) => {
  const response = await fetch(
    `${API_URL}/orders`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to fetch admin orders"
    );
  }

  return data;
};