import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  getCart,
  addToCart as addToCartAPI,
  updateCartItem as updateCartItemAPI,
  removeFromCart as removeFromCartAPI,
  clearCart as clearCartAPI,
} from "../services/api";

import { useAuth } from "./useAuth";
import { CartContext } from "./CartContextDefinition";

const getErrorMessage = (reason, fallbackMessage) =>
  reason instanceof Error && reason.message
    ? reason.message
    : fallbackMessage;

export const CartProvider = ({ children }) => {
  const {
    token,
    isAuthenticated,
  } = useAuth();

  const [items, setItems] = useState([]);

  const [pendingRequests, setPendingRequests] = useState(0);

  const [error, setError] = useState("");

  // Invalidates an in-flight cart fetch when the session or cart changes.
  const loadRequestId = useRef(0);

  const syncCart = useCallback((cart) => {
    setItems(Array.isArray(cart?.items) ? cart.items : []);
  }, []);

  const loadCart = useCallback(async () => {
    const requestId = ++loadRequestId.current;

    if (!isAuthenticated || !token) {
      setItems([]);
      setError("");
      return;
    }

    try {
      setPendingRequests((count) => count + 1);
      setError("");

      const data = await getCart(token);

      if (requestId === loadRequestId.current) {
        syncCart(data?.cart);
      }

      return data;
    } catch (reason) {
      if (requestId === loadRequestId.current) {
        setError(getErrorMessage(reason, "Failed to fetch cart"));
      }

      throw reason;
    } finally {
      setPendingRequests((count) => Math.max(0, count - 1));
    }
  }, [isAuthenticated, syncCart, token]);

  useEffect(() => {
    // The context already exposes failures through `error`; avoid an
    // unhandled rejected promise from the background initial fetch.
    const timer = setTimeout(() => {
      loadCart().catch(() => {});
    }, 0);

    return () => clearTimeout(timer);
  }, [loadCart]);

  const runCartAction = useCallback(
    async (action, unauthenticatedMessage) => {
      if (!token) {
        const authError = new Error(unauthenticatedMessage);

        setError(authError.message);
        throw authError;
      }

      // A mutation makes a previous GET response stale, but mutation
      // responses are all applied so rapid cart updates stay server-led.
      loadRequestId.current += 1;

      try {
        setPendingRequests((count) => count + 1);
        setError("");

        const data = await action();

        syncCart(data?.cart);

        return data;
      } catch (reason) {
        setError(getErrorMessage(reason, "Failed to update cart"));
        throw reason;
      } finally {
        setPendingRequests((count) => Math.max(0, count - 1));
      }
    },
    [syncCart, token]
  );

  const addItem = useCallback(
    (productId, quantity = 1) =>
      runCartAction(
      () => addToCartAPI(token, productId, quantity),
      "Please login to add products to cart"
      ),
    [runCartAction, token]
  );

  const updateItem = useCallback(
    (productId, quantity) =>
      runCartAction(
      () => updateCartItemAPI(token, productId, quantity),
      "Please login first"
      ),
    [runCartAction, token]
  );

  const removeItem = useCallback(
    (productId) =>
      runCartAction(
      () => removeFromCartAPI(token, productId),
      "Please login first"
      ),
    [runCartAction, token]
  );

  const clear = useCallback(async () => {
    if (!token) {
      loadRequestId.current += 1;
      setItems([]);
      setError("");
      return;
    }

    return runCartAction(
      () => clearCartAPI(token),
      "Please login first"
    );
  }, [runCartAction, token]);

  const loading = pendingRequests > 0;

  const cartCount = useMemo(() => {
    return items.reduce(
      (total, item) => total + Math.max(0, Number(item?.quantity) || 0),
      0
    );
  }, [items]);

  const subtotal = useMemo(() => {
    return items.reduce((total, item) => {
      return (
        total +
        (Number(item?.product?.price) || 0) *
          Math.max(0, Number(item?.quantity) || 0)
      );
    }, 0);
  }, [items]);

  const value = useMemo(
    () => ({
      items,
      loading,
      error,
      cartCount,
      subtotal,
      loadCart,
      addItem,
      updateItem,
      removeItem,
      clear,
    }),
    [
      addItem,
      cartCount,
      clear,
      error,
      items,
      loadCart,
      loading,
      removeItem,
      subtotal,
      updateItem,
    ]
  );

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};

