import React, { useState } from "react";
import { Heart, Star, MapPin, Shield, Check, ChevronLeft, Plus, Minus, Trash2, ShoppingBag, ShoppingCart, Package, CreditCard, Truck, Tag as TagIcon, RotateCcw, PawPrint } from "lucide-react";
import { INK, PAPER, SURFACE, ORANGE, TEAL, MUTED, INPUT_BG, AMBER, ROSE, sp } from "./tokens";
import type { AppState, Action, Screen, OrderRecord } from "./types";
import { StatusBar, BottomNav } from "./SharedComponents";
import { SHOP_CATEGORIES, SHOP_PRODUCTS } from "./data";

export function ShopScreen({ state, dispatch, navigate, navigateRoot }: {
  state: AppState; dispatch: React.Dispatch<Action>;
  navigate: (s: Screen, extra?: Partial<AppState>) => void;
  navigateRoot: (s: Screen) => void;
}) {
  const [activeCategory, setActiveCategory] = React.useState<string>("all");
  const [searchQuery, setSearchQuery] = React.useState("");
  const cartCount = (state.cart ?? []).reduce((s, i) => s + i.qty, 0);

  const filtered = SHOP_PRODUCTS.filter(p => {
    const catMatch = activeCategory === "all" || p.category === activeCategory;
    const searchMatch = searchQuery === "" || p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.brand.toLowerCase().includes(searchQuery.toLowerCase());
    return catMatch && searchMatch;
  });

  const featured = SHOP_PRODUCTS.find(p => p.badge === "Best Seller") ?? SHOP_PRODUCTS[0];

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", backgroundColor: PAPER, overflow: "hidden" }}>
      <StatusBar />
      {/* Header */}
      <div style={{ padding: `0 ${sp(3)}px ${sp(2)}px`, display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
        <div>
          <div style={{ fontFamily: "'Zilla Slab',serif", fontSize: 24, fontWeight: 700, color: INK, lineHeight: 1.2 }}>Pet Shop</div>
          <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, color: MUTED, marginTop: 2 }}>Premium products for your pet</div>
        </div>
        <button onClick={() => navigate("cart")} style={{ position: "relative", width: 44, height: 44, borderRadius: 12, backgroundColor: SURFACE, border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <ShoppingCart size={20} color={INK} />
          {cartCount > 0 && (
            <div style={{ position: "absolute", top: 6, right: 6, width: 16, height: 16, borderRadius: 999, backgroundColor: ORANGE, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 10, fontWeight: 700, color: "#fff" }}>{cartCount}</span>
            </div>
          )}
        </button>
      </div>

      {/* Search bar */}
      <div style={{ padding: `0 ${sp(3)}px ${sp(2)}px`, flexShrink: 0 }}>
        <div style={{ backgroundColor: INPUT_BG, borderRadius: 12, display: "flex", alignItems: "center", gap: 8, padding: "10px 14px" }}>
          <ShoppingBag size={16} color={MUTED} />
          <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Search products, brands…"
            style={{ flex: 1, border: "none", background: "none", outline: "none", fontFamily: "'Nunito',sans-serif", fontSize: 14, color: INK }} />
        </div>
      </div>

      <div style={{ flex: 1, overflowY: "auto" }}>
        {/* Featured banner */}
        {searchQuery === "" && (
          <div style={{ margin: `0 ${sp(3)}px ${sp(3)}px`, borderRadius: 20, overflow: "hidden", position: "relative", cursor: "pointer" }}
            onClick={() => navigate("product-detail", { viewingProductId: featured.id })}>
            <img src={featured.image} alt={featured.name} style={{ width: "100%", height: 160, objectFit: "cover" }} />
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(120deg, rgba(31,58,46,0.85) 40%, transparent 100%)", display: "flex", flexDirection: "column", justifyContent: "flex-end", padding: sp(3) }}>
              {featured.badge && (
                <div style={{ alignSelf: "flex-start", backgroundColor: ORANGE, borderRadius: 999, padding: "2px 10px", marginBottom: 6 }}>
                  <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: "#fff" }}>{featured.badge}</span>
                </div>
              )}
              <div style={{ fontFamily: "'Zilla Slab',serif", fontSize: 17, fontWeight: 700, color: "#fff", lineHeight: 1.25 }}>{featured.name}</div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 4 }}>
                <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 15, fontWeight: 800, color: "#fff" }}>₹{featured.price.toLocaleString()}</div>
                {featured.originalPrice && <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, color: "rgba(255,255,255,0.55)", textDecoration: "line-through" }}>₹{featured.originalPrice.toLocaleString()}</div>}
              </div>
            </div>
          </div>
        )}

        {/* Categories */}
        <div style={{ padding: `0 ${sp(3)}px`, marginBottom: sp(2), flexShrink: 0 }}>
          <div style={{ overflowX: "auto", display: "flex", gap: 8, scrollbarWidth: "none" }}>
            <button onClick={() => setActiveCategory("all")} style={{ flexShrink: 0, borderRadius: 999, padding: "6px 16px", border: "none", cursor: "pointer", backgroundColor: activeCategory === "all" ? INK : SURFACE, color: activeCategory === "all" ? "#fff" : MUTED, fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 600 }}>All</button>
            {SHOP_CATEGORIES.map(c => (
              <button key={c.slug} onClick={() => setActiveCategory(c.slug)} style={{ flexShrink: 0, borderRadius: 999, padding: "6px 14px", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 4, backgroundColor: activeCategory === c.slug ? INK : SURFACE, color: activeCategory === c.slug ? "#fff" : INK, fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 600 }}>
                <span>{c.emoji}</span><span>{c.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Product grid */}
        <div style={{ padding: `0 ${sp(3)}px ${sp(12)}px`, display: "grid", gridTemplateColumns: "1fr 1fr", gap: sp(2) }}>
          {filtered.map(product => (
            <div key={product.id} onClick={() => navigate("product-detail", { viewingProductId: product.id })}
              style={{ background: SURFACE, borderRadius: 16, overflow: "hidden", cursor: "pointer", textAlign: "left", boxShadow: "0 2px 8px rgba(31,58,46,0.08)" }}>
              <div style={{ position: "relative" }}>
                <img src={product.image} alt={product.name} style={{ width: "100%", height: 140, objectFit: "cover" }} />
                {product.badge && (
                  <div style={{ position: "absolute", top: 8, left: 8, backgroundColor: ORANGE, borderRadius: 999, padding: "2px 8px" }}>
                    <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 10, fontWeight: 700, color: "#fff" }}>{product.badge}</span>
                  </div>
                )}
                <div role="button" onClick={e => { e.stopPropagation(); dispatch({ type: "TOGGLE_WISHLIST", productId: product.id }); }}
                  style={{ position: "absolute", top: 8, right: 8, width: 30, height: 30, borderRadius: 999, backgroundColor: "rgba(255,255,255,0.9)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Heart size={14} fill={(state.wishlist ?? new Set()).has(product.id) ? ROSE : "none"} color={(state.wishlist ?? new Set()).has(product.id) ? ROSE : MUTED} />
                </div>
              </div>
              <div style={{ padding: "10px 12px" }}>
                <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, color: MUTED, fontWeight: 600, marginBottom: 2 }}>{product.brand}</div>
                <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 700, color: INK, lineHeight: 1.3, marginBottom: 6 }}>{product.name}</div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div>
                    <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 15, fontWeight: 800, color: INK }}>₹{product.price.toLocaleString()}</span>
                    {product.originalPrice && <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, color: MUTED, textDecoration: "line-through", marginLeft: 4 }}>₹{product.originalPrice.toLocaleString()}</span>}
                  </div>
                  <div role="button" onClick={e => { e.stopPropagation(); dispatch({ type: "ADD_TO_CART", productId: product.id }); }}
                    style={{ width: 28, height: 28, borderRadius: 999, backgroundColor: ORANGE, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Plus size={14} color="#fff" />
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 3, marginTop: 4 }}>
                  <Star size={11} fill={AMBER} color={AMBER} />
                  <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 600, color: INK }}>{product.rating}</span>
                  <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, color: MUTED }}>({product.reviews})</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <BottomNav active="shop" navigateRoot={navigateRoot} cartCount={cartCount} navigate={navigate} />
    </div>
  );
}

export function ProductDetailScreen({ productId, state, dispatch, onBack, navigate }: {
  productId: number; state: AppState; dispatch: React.Dispatch<Action>;
  onBack: () => void; navigate: (s: Screen, extra?: Partial<AppState>) => void;
}) {
  const product = SHOP_PRODUCTS.find(p => p.id === productId);
  const [selectedImg, setSelectedImg] = React.useState(0);
  const [selectedVariant, setSelectedVariant] = React.useState<string | null>(product?.variants?.[0] ?? null);
  const [addedToCart, setAddedToCart] = React.useState(false);
  const cartCount = (state.cart ?? []).reduce((s, i) => s + i.qty, 0);
  const isWishlisted = (state.wishlist ?? new Set()).has(productId);

  if (!product) { onBack(); return null; }

  const handleAddToCart = () => {
    dispatch({ type: "ADD_TO_CART", productId: product.id });
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  const discount = product.originalPrice ? Math.round((1 - product.price / product.originalPrice) * 100) : 0;

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", backgroundColor: PAPER, overflow: "hidden" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: `${sp(1.5)}px ${sp(3)}px`, flexShrink: 0 }}>
        <button onClick={onBack} style={{ width: 36, height: 36, borderRadius: 999, border: "none", backgroundColor: SURFACE, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <ChevronLeft size={18} color={INK} />
        </button>
        <div style={{ fontFamily: "'Zilla Slab',serif", fontSize: 17, fontWeight: 700, color: INK }}>Product</div>
        <button onClick={() => navigate("cart")} style={{ position: "relative", width: 36, height: 36, borderRadius: 999, border: "none", backgroundColor: SURFACE, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <ShoppingCart size={18} color={INK} />
          {cartCount > 0 && (
            <div style={{ position: "absolute", top: 4, right: 4, width: 14, height: 14, borderRadius: 999, backgroundColor: ORANGE, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 9, fontWeight: 700, color: "#fff" }}>{cartCount}</span>
            </div>
          )}
        </button>
      </div>

      <div style={{ flex: 1, overflowY: "auto" }}>
        {/* Image gallery */}
        <div style={{ position: "relative", margin: `0 ${sp(3)}px ${sp(2)}px`, borderRadius: 20, overflow: "hidden" }}>
          <img src={product.images[selectedImg]} alt={product.name} style={{ width: "100%", height: 220, objectFit: "cover" }} />
          {discount > 0 && (
            <div style={{ position: "absolute", top: 12, left: 12, backgroundColor: ORANGE, borderRadius: 999, padding: "3px 10px" }}>
              <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: "#fff" }}>{discount}% OFF</span>
            </div>
          )}
          <button onClick={() => dispatch({ type: "TOGGLE_WISHLIST", productId: product.id })}
            style={{ position: "absolute", top: 12, right: 12, width: 36, height: 36, borderRadius: 999, backgroundColor: "rgba(255,255,255,0.9)", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Heart size={18} fill={isWishlisted ? ROSE : "none"} color={isWishlisted ? ROSE : MUTED} />
          </button>
          {product.images.length > 1 && (
            <div style={{ position: "absolute", bottom: 10, left: "50%", transform: "translateX(-50%)", display: "flex", gap: 5 }}>
              {product.images.map((_, i) => (
                <button key={i} onClick={() => setSelectedImg(i)} style={{ width: i === selectedImg ? 18 : 7, height: 7, borderRadius: 999, border: "none", backgroundColor: i === selectedImg ? "#fff" : "rgba(255,255,255,0.5)", cursor: "pointer", padding: 0 }} />
              ))}
            </div>
          )}
        </div>

        <div style={{ padding: `0 ${sp(3)}px` }}>
          <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, color: MUTED, fontWeight: 600, marginBottom: 2 }}>{product.brand}</div>
          <div style={{ fontFamily: "'Zilla Slab',serif", fontSize: 20, fontWeight: 700, color: INK, lineHeight: 1.3, marginBottom: sp(1) }}>{product.name}</div>

          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: sp(2) }}>
            <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 22, fontWeight: 800, color: INK }}>₹{product.price.toLocaleString()}</div>
            {product.originalPrice && <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 15, color: MUTED, textDecoration: "line-through" }}>₹{product.originalPrice.toLocaleString()}</div>}
            <div style={{ display: "flex", alignItems: "center", gap: 4, marginLeft: "auto" }}>
              <Star size={14} fill={AMBER} color={AMBER} />
              <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 14, fontWeight: 700, color: INK }}>{product.rating}</span>
              <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, color: MUTED }}>({product.reviews.toLocaleString()})</span>
            </div>
          </div>

          {/* Variants */}
          {product.variants && (
            <div style={{ marginBottom: sp(2) }}>
              <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 700, color: INK, marginBottom: 8 }}>Select Size / Weight</div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {product.variants.map(v => (
                  <button key={v} onClick={() => setSelectedVariant(v)} style={{ borderRadius: 10, padding: "6px 16px", border: `2px solid ${selectedVariant === v ? INK : "rgba(31,58,46,0.12)"}`, backgroundColor: selectedVariant === v ? INK : "transparent", color: selectedVariant === v ? "#fff" : INK, fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>{v}</button>
                ))}
              </div>
            </div>
          )}

          {/* Tags */}
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: sp(2) }}>
            {product.tags.map(t => (
              <div key={t} style={{ backgroundColor: INPUT_BG, borderRadius: 999, padding: "4px 10px" }}>
                <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 600, color: MUTED }}>{t}</span>
              </div>
            ))}
          </div>

          {/* Description */}
          <div style={{ marginBottom: sp(3) }}>
            <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 14, fontWeight: 700, color: INK, marginBottom: 6 }}>About this product</div>
            <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 14, color: MUTED, lineHeight: 1.6 }}>{product.description}</div>
          </div>

          {/* Delivery info */}
          <div style={{ backgroundColor: SURFACE, borderRadius: 14, padding: sp(2), marginBottom: sp(12), display: "flex", flexDirection: "column", gap: 10 }}>
            {[
              { icon: Truck, text: "Free delivery on orders above ₹999" },
              { icon: Package, text: "Usually ships in 1–2 business days" },
              { icon: Shield, text: "100-day returns & easy exchange" },
            ].map(({ icon: Icon, text }) => (
              <div key={text} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <Icon size={16} color={TEAL} />
                <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, color: INK }}>{text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom CTA */}
      <div style={{ padding: `${sp(2)}px ${sp(3)}px ${sp(3)}px`, display: "flex", gap: sp(2), flexShrink: 0, borderTop: "1px solid rgba(31,58,46,0.08)", backgroundColor: PAPER }}>
        <button onClick={() => navigate("cart")} style={{ flex: 1, height: 50, borderRadius: 14, border: `2px solid ${INK}`, backgroundColor: "transparent", cursor: "pointer", fontFamily: "'Nunito',sans-serif", fontSize: 15, fontWeight: 700, color: INK }}>
          View Cart {cartCount > 0 ? `(${cartCount})` : ""}
        </button>
        <button onClick={handleAddToCart} style={{ flex: 2, height: 50, borderRadius: 14, border: "none", backgroundColor: addedToCart ? TEAL : ORANGE, cursor: "pointer", fontFamily: "'Nunito',sans-serif", fontSize: 15, fontWeight: 700, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, transition: "background-color 0.2s" }}>
          {addedToCart ? <><Check size={18} /><span>Added!</span></> : <><ShoppingBag size={18} /><span>Add to Cart</span></>}
        </button>
      </div>
    </div>
  );
}

export function CartScreen({ state, dispatch, onBack, navigate }: {
  state: AppState; dispatch: React.Dispatch<Action>;
  onBack: () => void; navigate: (s: Screen, extra?: Partial<AppState>) => void;
}) {
  const cart = state.cart ?? [];
  const cartItems = cart.map(ci => ({ ...ci, product: SHOP_PRODUCTS.find(p => p.id === ci.productId)! })).filter(ci => ci.product);
  const subtotal = cartItems.reduce((s, ci) => s + ci.product.price * ci.qty, 0);
  const delivery = subtotal >= 999 ? 0 : 99;
  const total = subtotal + delivery;

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", backgroundColor: PAPER, overflow: "hidden" }}>
      <StatusBar />
      <div style={{ display: "flex", alignItems: "center", padding: `0 ${sp(3)}px ${sp(2)}px`, flexShrink: 0 }}>
        <button onClick={onBack} style={{ width: 36, height: 36, borderRadius: 999, border: "none", backgroundColor: SURFACE, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", marginRight: 12 }}>
          <ChevronLeft size={18} color={INK} />
        </button>
        <div style={{ fontFamily: "'Zilla Slab',serif", fontSize: 20, fontWeight: 700, color: INK }}>My Cart</div>
        {cart.length > 0 && (
          <button onClick={() => dispatch({ type: "CLEAR_CART" })} style={{ marginLeft: "auto", border: "none", background: "none", cursor: "pointer", fontFamily: "'Nunito',sans-serif", fontSize: 13, color: MUTED }}>Clear all</button>
        )}
      </div>

      {cart.length === 0 ? (
        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: sp(2), padding: sp(4) }}>
          <ShoppingCart size={56} color={MUTED} strokeWidth={1.5} />
          <div style={{ fontFamily: "'Zilla Slab',serif", fontSize: 20, fontWeight: 700, color: INK }}>Your cart is empty</div>
          <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 14, color: MUTED, textAlign: "center" }}>Add some products for Biscuit and come back here!</div>
          <button onClick={onBack} style={{ marginTop: sp(1), height: 48, borderRadius: 14, border: "none", backgroundColor: ORANGE, cursor: "pointer", padding: "0 24px", fontFamily: "'Nunito',sans-serif", fontSize: 15, fontWeight: 700, color: "#fff" }}>Browse Shop</button>
        </div>
      ) : (
        <>
          <div style={{ flex: 1, overflowY: "auto", padding: `0 ${sp(3)}px` }}>
            <div style={{ display: "flex", flexDirection: "column", gap: sp(2) }}>
              {cartItems.map(({ product, qty }) => (
                <div key={product.id} style={{ backgroundColor: SURFACE, borderRadius: 16, padding: sp(2), display: "flex", gap: sp(2), boxShadow: "0 2px 8px rgba(31,58,46,0.06)" }}>
                  <img src={product.image} alt={product.name} style={{ width: 72, height: 72, borderRadius: 12, objectFit: "cover", flexShrink: 0 }} />
                  <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                    <div>
                      <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, color: MUTED, fontWeight: 600 }}>{product.brand}</div>
                      <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 14, fontWeight: 700, color: INK, lineHeight: 1.3 }}>{product.name}</div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 15, fontWeight: 800, color: INK }}>₹{(product.price * qty).toLocaleString()}</div>
                      <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                        <button onClick={() => dispatch({ type: "UPDATE_QTY", productId: product.id, qty: qty - 1 })}
                          style={{ width: 28, height: 28, borderRadius: 999, border: "none", backgroundColor: INPUT_BG, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
                          {qty === 1 ? <Trash2 size={12} color={ROSE} /> : <Minus size={12} color={INK} />}
                        </button>
                        <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 14, fontWeight: 700, color: INK, minWidth: 20, textAlign: "center" }}>{qty}</span>
                        <button onClick={() => dispatch({ type: "UPDATE_QTY", productId: product.id, qty: qty + 1 })}
                          style={{ width: 28, height: 28, borderRadius: 999, border: "none", backgroundColor: INPUT_BG, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <Plus size={12} color={INK} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Promo */}
            <div style={{ backgroundColor: SURFACE, borderRadius: 14, padding: sp(2), marginTop: sp(2), display: "flex", gap: 8 }}>
              <TagIcon size={16} color={TEAL} />
              <input placeholder="Enter promo code" style={{ flex: 1, border: "none", background: "none", outline: "none", fontFamily: "'Nunito',sans-serif", fontSize: 14, color: INK }} />
              <button style={{ border: "none", background: "none", cursor: "pointer", fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 700, color: TEAL }}>Apply</button>
            </div>

            {/* Summary */}
            <div style={{ backgroundColor: SURFACE, borderRadius: 14, padding: sp(2), marginTop: sp(2), marginBottom: sp(12) }}>
              <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 14, fontWeight: 700, color: INK, marginBottom: 10 }}>Order Summary</div>
              {[
                { label: "Subtotal", value: `₹${subtotal.toLocaleString()}` },
                { label: "Delivery", value: delivery === 0 ? "FREE" : `₹${delivery}` },
              ].map(({ label, value }) => (
                <div key={label} style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                  <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, color: MUTED }}>{label}</span>
                  <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 600, color: value === "FREE" ? TEAL : INK }}>{value}</span>
                </div>
              ))}
              <div style={{ height: 1, backgroundColor: "rgba(31,58,46,0.1)", margin: "10px 0" }} />
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 15, fontWeight: 700, color: INK }}>Total</span>
                <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 15, fontWeight: 800, color: INK }}>₹{total.toLocaleString()}</span>
              </div>
            </div>
          </div>

          <div style={{ padding: `${sp(2)}px ${sp(3)}px ${sp(3)}px`, flexShrink: 0, borderTop: "1px solid rgba(31,58,46,0.08)", backgroundColor: PAPER }}>
            <button onClick={() => navigate("checkout")} style={{ width: "100%", height: 52, borderRadius: 16, border: "none", backgroundColor: ORANGE, cursor: "pointer", fontFamily: "'Nunito',sans-serif", fontSize: 16, fontWeight: 700, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
              <CreditCard size={18} />
              Proceed to Checkout · ₹{total.toLocaleString()}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export function CheckoutScreen({ state, dispatch, onBack, navigate }: {
  state: AppState; dispatch: React.Dispatch<Action>;
  onBack: () => void; navigate: (s: Screen, extra?: Partial<AppState>) => void;
}) {
  const cart = state.cart ?? [];
  const cartItems = cart.map(ci => ({ ...ci, product: SHOP_PRODUCTS.find(p => p.id === ci.productId)! })).filter(ci => ci.product);
  const subtotal = cartItems.reduce((s, ci) => s + ci.product.price * ci.qty, 0);
  const delivery = subtotal >= 999 ? 0 : 99;
  const total = subtotal + delivery;
  const [address, setAddress] = React.useState("42 Palm Grove, Bandra West, Mumbai 400050");
  const [payMethod, setPayMethod] = React.useState<"upi" | "card" | "cod">("upi");
  const [placing, setPlacing] = React.useState(false);

  const handlePlaceOrder = () => {
    setPlacing(true);
    setTimeout(() => {
      const order: OrderRecord = {
        id: Date.now(),
        items: cart,
        total,
        address,
        date: new Date().toISOString(),
      };
      dispatch({ type: "PLACE_ORDER", order });
      navigate("order-confirm");
    }, 1200);
  };

  const PAY_OPTIONS: { id: "upi" | "card" | "cod"; label: string; sub: string; emoji: string }[] = [
    { id: "upi",  label: "UPI",        sub: "PhonePe, GPay, BHIM", emoji: "📱" },
    { id: "card", label: "Card",       sub: "Visa, Mastercard, Rupay", emoji: "💳" },
    { id: "cod",  label: "Cash on Delivery", sub: "Pay when you receive", emoji: "💵" },
  ];

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", backgroundColor: PAPER, overflow: "hidden" }}>
      <StatusBar />
      <div style={{ display: "flex", alignItems: "center", padding: `0 ${sp(3)}px ${sp(2)}px`, flexShrink: 0 }}>
        <button onClick={onBack} style={{ width: 36, height: 36, borderRadius: 999, border: "none", backgroundColor: SURFACE, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", marginRight: 12 }}>
          <ChevronLeft size={18} color={INK} />
        </button>
        <div style={{ fontFamily: "'Zilla Slab',serif", fontSize: 20, fontWeight: 700, color: INK }}>Checkout</div>
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: `0 ${sp(3)}px` }}>
        {/* Delivery address */}
        <div style={{ marginBottom: sp(2) }}>
          <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>Delivery Address</div>
          <div style={{ backgroundColor: SURFACE, borderRadius: 14, padding: sp(2) }}>
            <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
              <MapPin size={16} color={ORANGE} style={{ flexShrink: 0, marginTop: 2 }} />
              <textarea value={address} onChange={e => setAddress(e.target.value)} rows={2}
                style={{ flex: 1, border: "none", background: "none", outline: "none", fontFamily: "'Nunito',sans-serif", fontSize: 14, color: INK, lineHeight: 1.5, resize: "none" }} />
            </div>
          </div>
        </div>

        {/* Payment method */}
        <div style={{ marginBottom: sp(2) }}>
          <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>Payment Method</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {PAY_OPTIONS.map(opt => (
              <button key={opt.id} onClick={() => setPayMethod(opt.id)}
                style={{ backgroundColor: SURFACE, borderRadius: 14, padding: sp(2), border: `2px solid ${payMethod === opt.id ? ORANGE : "transparent"}`, cursor: "pointer", display: "flex", alignItems: "center", gap: 12, textAlign: "left" }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: INPUT_BG, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>{opt.emoji}</div>
                <div>
                  <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 14, fontWeight: 700, color: INK }}>{opt.label}</div>
                  <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, color: MUTED }}>{opt.sub}</div>
                </div>
                {payMethod === opt.id && <Check size={16} color={ORANGE} style={{ marginLeft: "auto" }} />}
              </button>
            ))}
          </div>
        </div>

        {/* Order summary */}
        <div style={{ backgroundColor: SURFACE, borderRadius: 14, padding: sp(2), marginBottom: sp(12) }}>
          <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 700, color: INK, marginBottom: 10 }}>Order Summary ({cart.length} items)</div>
          {cartItems.slice(0, 3).map(({ product, qty }) => (
            <div key={product.id} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <img src={product.image} alt={product.name} style={{ width: 36, height: 36, borderRadius: 8, objectFit: "cover" }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, color: INK, fontWeight: 600 }}>{product.name}</div>
                <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, color: MUTED }}>Qty: {qty}</div>
              </div>
              <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 700, color: INK }}>₹{(product.price * qty).toLocaleString()}</div>
            </div>
          ))}
          {cartItems.length > 3 && <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, color: MUTED, textAlign: "center", marginBottom: 8 }}>+{cartItems.length - 3} more items</div>}
          <div style={{ height: 1, backgroundColor: "rgba(31,58,46,0.1)", margin: "10px 0" }} />
          {[
            { label: "Subtotal", value: `₹${subtotal.toLocaleString()}` },
            { label: "Delivery", value: delivery === 0 ? "FREE" : `₹${delivery}` },
          ].map(({ label, value }) => (
            <div key={label} style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
              <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, color: MUTED }}>{label}</span>
              <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 600, color: value === "FREE" ? TEAL : INK }}>{value}</span>
            </div>
          ))}
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
            <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 15, fontWeight: 700, color: INK }}>Total</span>
            <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 15, fontWeight: 800, color: INK }}>₹{total.toLocaleString()}</span>
          </div>
        </div>
      </div>

      <div style={{ padding: `${sp(2)}px ${sp(3)}px ${sp(3)}px`, flexShrink: 0, borderTop: "1px solid rgba(31,58,46,0.08)", backgroundColor: PAPER }}>
        <button onClick={handlePlaceOrder} disabled={placing}
          style={{ width: "100%", height: 52, borderRadius: 16, border: "none", backgroundColor: placing ? TEAL : ORANGE, cursor: placing ? "not-allowed" : "pointer", fontFamily: "'Nunito',sans-serif", fontSize: 16, fontWeight: 700, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, transition: "background-color 0.3s" }}>
          {placing ? <><Package size={18} /><span>Placing Order…</span></> : <><Check size={18} /><span>Place Order · ₹{total.toLocaleString()}</span></>}
        </button>
      </div>
    </div>
  );
}

export function OrderConfirmScreen({ state, navigateRoot }: { state: AppState; navigateRoot: (s: Screen) => void }) {
  const order = (state.orders ?? [])[0];
  const orderItems = order ? order.items.map(ci => ({ ...ci, product: SHOP_PRODUCTS.find(p => p.id === ci.productId)! })).filter(ci => ci.product) : [];
  const [tick, setTick] = React.useState(0);
  React.useEffect(() => { const t = setInterval(() => setTick(n => n + 1), 80); setTimeout(() => clearInterval(t), 2400); return () => clearInterval(t); }, []);
  const progress = Math.min(tick * 4, 100);

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", backgroundColor: PAPER, overflow: "hidden" }}>
      <StatusBar />
      <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", alignItems: "center", padding: `${sp(3)}px ${sp(3)}px ${sp(4)}px` }}>
        {/* Success animation */}
        <div style={{ width: 100, height: 100, borderRadius: 999, backgroundColor: TEAL, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: sp(2), boxShadow: "0 0 0 16px rgba(26,140,106,0.1)" }}>
          <Check size={48} color="#fff" strokeWidth={3} />
        </div>
        <div style={{ fontFamily: "'Zilla Slab',serif", fontSize: 24, fontWeight: 700, color: INK, marginBottom: 6, textAlign: "center" }}>Order Placed!</div>
        <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 14, color: MUTED, textAlign: "center", marginBottom: sp(3) }}>Your goodies are on the way to Biscuit 🐾</div>

        {order && (
          <div style={{ backgroundColor: SURFACE, borderRadius: 16, padding: sp(2.5), width: "100%", marginBottom: sp(2) }}>
            <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, color: MUTED, marginBottom: 4 }}>Order #{order.id.toString().slice(-6)}</div>
            <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 600, color: INK, marginBottom: sp(2) }}>Delivering to: {order.address}</div>
            {orderItems.map(({ product, qty }) => (
              <div key={product.id} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                <img src={product.image} alt={product.name} style={{ width: 40, height: 40, borderRadius: 10, objectFit: "cover" }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 600, color: INK }}>{product.name}</div>
                  <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, color: MUTED }}>Qty: {qty} · ₹{(product.price * qty).toLocaleString()}</div>
                </div>
              </div>
            ))}
            <div style={{ height: 1, backgroundColor: "rgba(31,58,46,0.1)", margin: "10px 0" }} />
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 14, fontWeight: 700, color: INK }}>Total Paid</span>
              <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 14, fontWeight: 800, color: INK }}>₹{order.total.toLocaleString()}</span>
            </div>
          </div>
        )}

        {/* Tracking progress */}
        <div style={{ backgroundColor: SURFACE, borderRadius: 16, padding: sp(2.5), width: "100%", marginBottom: sp(3) }}>
          <div style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 700, color: INK, marginBottom: 10, display: "flex", alignItems: "center", gap: 6 }}>
            <Truck size={16} color={TEAL} />Track your order
          </div>
          <div style={{ height: 6, backgroundColor: INPUT_BG, borderRadius: 999, overflow: "hidden", marginBottom: 10 }}>
            <div style={{ height: "100%", width: `${progress}%`, backgroundColor: TEAL, borderRadius: 999, transition: "width 0.1s linear" }} />
          </div>
          {["Order Confirmed", "Packed & Ready", "Out for Delivery", "Delivered"].map((step, i) => (
            <div key={step} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
              <div style={{ width: 16, height: 16, borderRadius: 999, backgroundColor: progress >= (i + 1) * 25 ? TEAL : INPUT_BG, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                {progress >= (i + 1) * 25 && <Check size={10} color="#fff" strokeWidth={3} />}
              </div>
              <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, color: progress >= (i + 1) * 25 ? INK : MUTED, fontWeight: progress >= (i + 1) * 25 ? 600 : 400 }}>{step}</span>
            </div>
          ))}
        </div>

        <button onClick={() => navigateRoot("shop")}
          style={{ width: "100%", height: 50, borderRadius: 16, border: "none", backgroundColor: ORANGE, cursor: "pointer", fontFamily: "'Nunito',sans-serif", fontSize: 15, fontWeight: 700, color: "#fff", marginBottom: sp(2) }}>
          Continue Shopping
        </button>
        <button onClick={() => navigateRoot("home")}
          style={{ width: "100%", height: 50, borderRadius: 16, border: `2px solid rgba(31,58,46,0.15)`, backgroundColor: "transparent", cursor: "pointer", fontFamily: "'Nunito',sans-serif", fontSize: 15, fontWeight: 700, color: INK }}>
          Back to Home
        </button>
      </div>
    </div>
  );
}
