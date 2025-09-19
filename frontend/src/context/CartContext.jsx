import React, { createContext, useContext, useEffect, useState } from "react";

const CartContext = createContext();

export function CartProvider({ children }) {
  // load from localStorage if exists
  const [cartItems, setCartItems] = useState(() => {
    try {
      const raw = localStorage.getItem("cart");
      return raw ? JSON.parse(raw) : [];
    } catch (err) {
      console.warn("Failed to parse cart from localStorage:", err);
      return [];
    }
  });

  // persist cart to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem("cart", JSON.stringify(cartItems));
    } catch (err) {
      console.warn("Failed to save cart to localStorage:", err);
    }
  }, [cartItems]);

  // add item to cart (if exists increase quantity)
  const addToCart = (product, qty = 1) => {
    setCartItems(prev => {
      const idx = prev.findIndex(i => (i._id || i.id || i.productId) === (product._id || product.id || product.productId));
      if (idx > -1) {
        const copy = [...prev];
        copy[idx].quantity = (copy[idx].quantity || 1) + qty;
        return copy;
      }
      // ensure stored item has id, name, price, quantity
      return [...prev, { 
        _id: product._id || product.id || product.productId,
        productId: product._id || product.id || product.productId,
        name: product.name,
        price: product.price,
        quantity: qty
      }];
    });
  };

  const removeFromCart = (productId) => {
    setCartItems(prev => prev.filter(i => (i._id || i.productId || i.id) !== productId));
  };

  const updateQuantity = (productId, newQty) => {
    setCartItems(prev => prev.map(i => {
      if ((i._id || i.productId || i.id) === productId) {
        return { ...i, quantity: newQty };
      }
      return i;
    }));
  };

  // <-- The function you asked about: clearCart()
  const clearCart = () => {
    setCartItems([]);                 // React state cleared
    localStorage.removeItem("cart");  // remove persisted cart
  };

  // subtotal helper
  const getSubtotal = () => {
    return cartItems.reduce((s, it) => s + (it.price || 0) * (it.quantity || 1), 0);
  };

  return (
    <CartContext.Provider value={{
      cartItems,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      getSubtotal
    }}>
      {children}
    </CartContext.Provider>
  );
}

// custom hook to use cart
export function useCart() {
  return useContext(CartContext);
}
