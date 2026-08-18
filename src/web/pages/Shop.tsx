import React, { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import {
  Check,
  CreditCard,
  Heart,
  Minus,
  Package,
  Plus,
  Search,
  ShoppingBag,
  ShoppingCart,
  Shield,
  Tag as TagIcon,
  Trash2,
  Truck,
} from "lucide-react";

import { SHOP_CATEGORIES, SHOP_PRODUCTS } from "../../app/data";
import type { OrderRecord } from "../../app/types";
import { useAppStore } from "../store/AppStore";
import { cartCount, cartTotals, inr, orderLines } from "../store/selectors";
import { useQueryState, useQueryText } from "../hooks/useQueryState";
import { useToast } from "../hooks/useToast";
import { PageHeader, usePageTitle } from "../components/layout/PageHeader";
import { Badge, PhotoDots, Rating, SectionHeading } from "../components/ui/Primitives";
import { Button, IconButton } from "../components/ui/Button";
import { SearchInput, TextAreaField } from "../components/ui/Field";
import { Callout, EmptyState, LiveRegion } from "../components/ui/Feedback";
import { ConfirmDialog } from "../components/ui/Dialog";
import { ProductCard } from "../components/domain/CommerceCards";

const CATEGORY_SLUGS = SHOP_CATEGORIES.map((c) => c.slug);
const SORTS = ["featured", "price-asc", "price-desc", "rating"] as const;
type Sort = (typeof SORTS)[number];

/* ═══ Catalogue ════════════════════════════════════════════════════════════ */

export function ShopPage() {
  usePageTitle("Shop");
  const { state, dispatch } = useAppStore();
  const toast = useToast();

  const [category, setCategory] = useQueryState<string>("category", "", ["", ...CATEGORY_SLUGS]);
  const [query, setQuery] = useQueryText("q");
  const [sort, setSort] = useQueryState<Sort>("sort", "featured", SORTS);
  const [onlyWishlist, setOnlyWishlist] = useQueryState<"1" | "">("saved", "", ["1", ""]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = SHOP_PRODUCTS.filter((product) => {
      const matchesCategory = !category || product.category === category;
      const matchesQuery =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.brand.toLowerCase().includes(q) ||
        product.tags.some((t) => t.toLowerCase().includes(q));
      const matchesWishlist = onlyWishlist !== "1" || state.wishlist.has(product.id);
      return matchesCategory && matchesQuery && matchesWishlist;
    });

    const sorted = [...list];
    if (sort === "price-asc") sorted.sort((a, b) => a.price - b.price);
    else if (sort === "price-desc") sorted.sort((a, b) => b.price - a.price);
    else if (sort === "rating") sorted.sort((a, b) => b.rating - a.rating);
    else sorted.sort((a, b) => Number(Boolean(b.badge)) - Number(Boolean(a.badge)));

    return sorted;
  }, [category, query, sort, onlyWishlist, state.wishlist]);

  const featured = SHOP_PRODUCTS.find((p) => p.badge === "Best Seller") ?? SHOP_PRODUCTS[0];
  const showFeatured = !query.trim() && !category && onlyWishlist !== "1";
  const count = cartCount(state);

  const addToCart = (id: number, name: string) => {
    dispatch({ type: "ADD_TO_CART", productId: id });
    toast.success("Added to cart", name);
  };

  return (
    <div className="container">
      <PageHeader
        title="Pet shop"
        subtitle="Premium products, delivered to your door"
        actions={
          <Link className="btn btn--secondary" to="/cart">
            <ShoppingCart size={16} aria-hidden="true" />
            Cart{count > 0 ? ` (${count})` : ""}
          </Link>
        }
      />

      {showFeatured && (
        <Link
          className="spotlight"
          to={`/shop/${featured.id}`}
          style={{ marginBottom: "var(--sp-8)", color: "inherit" }}
        >
          <div className="spotlight__media">
            <img src={featured.image} alt="" />
          </div>
          <div className="spotlight__body">
            {featured.badge && <Badge tone="solid-accent">{featured.badge}</Badge>}
            <h2 className="display" style={{ fontSize: "1.5rem" }}>
              {featured.name}
            </h2>
            <p className="muted text-sm clamp-2">{featured.description}</p>
            <div className="row row--baseline" style={{ gap: "var(--sp-3)" }}>
              <span className="price" style={{ fontSize: "1.5rem" }}>
                {inr(featured.price)}
              </span>
              {featured.originalPrice && (
                <span className="strike">{inr(featured.originalPrice)}</span>
              )}
            </div>
          </div>
        </Link>
      )}

      {/* ── Toolbar ── */}
      <div className="card card--pad stack" style={{ marginBottom: "var(--sp-6)" }}>
        <div className="row row--wrap" style={{ gap: "var(--sp-3)" }}>
          <div className="grow" style={{ minWidth: 240 }}>
            <SearchInput
              label="Search products"
              placeholder="Search products, brands…"
              value={query}
              onChange={setQuery}
              icon={<Search size={17} />}
              controls="shop-results"
            />
          </div>

          <div className="field" style={{ minWidth: 180 }}>
            <label className="sr-only" htmlFor="shop-sort">
              Sort products
            </label>
            <select
              id="shop-sort"
              className="select"
              value={sort}
              onChange={(e) => setSort(e.target.value as Sort, { replace: true })}
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="rating">Highest rated</option>
            </select>
          </div>

          <button
            type="button"
            className="chip"
            aria-pressed={onlyWishlist === "1"}
            style={{ minHeight: 48 }}
            onClick={() => setOnlyWishlist(onlyWishlist === "1" ? "" : "1", { replace: true })}
          >
            <Heart
              size={14}
              fill={onlyWishlist === "1" ? "currentColor" : "none"}
              aria-hidden="true"
            />
            Saved ({state.wishlist.size})
          </button>
        </div>

        <div className="chip-set" role="group" aria-label="Filter by category">
          <button
            type="button"
            className="chip"
            aria-pressed={!category}
            onClick={() => setCategory("", { replace: true })}
          >
            All
          </button>
          {SHOP_CATEGORIES.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              className="chip"
              aria-pressed={category === cat.slug}
              onClick={() => setCategory(category === cat.slug ? "" : cat.slug, { replace: true })}
            >
              <span aria-hidden="true">{cat.emoji}</span>
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Results ── */}
      <SectionHeading
        title={SHOP_CATEGORIES.find((c) => c.slug === category)?.label ?? "All products"}
        subtitle={`${filtered.length} ${filtered.length === 1 ? "product" : "products"}`}
      />
      <LiveRegion message={`${filtered.length} products found`} />

      {filtered.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag size={30} />}
          title={onlyWishlist === "1" ? "Nothing saved yet" : "No products match that search"}
          body={
            onlyWishlist === "1"
              ? "Tap the heart on any product to save it here for later."
              : query
                ? `Nothing matched “${query}”. Try a different term or clear the filters.`
                : "This category is empty right now. Try another one."
          }
          action={
            <Button
              onClick={() => {
                setQuery("");
                setCategory("");
                setOnlyWishlist("");
              }}
            >
              Clear filters
            </Button>
          }
        />
      ) : (
        <ul className="grid grid--products" id="shop-results">
          {filtered.map((product) => (
            <li key={product.id}>
              <ProductCard
                product={product}
                wishlisted={state.wishlist.has(product.id)}
                onToggleWishlist={() => dispatch({ type: "TOGGLE_WISHLIST", productId: product.id })}
                onAddToCart={() => addToCart(product.id, product.name)}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ═══ Product detail ═══════════════════════════════════════════════════════ */

export function ProductDetailPage() {
  const { productId } = useParams();
  const { state, dispatch } = useAppStore();
  const toast = useToast();
  const [imageIdx, setImageIdx] = useState(0);
  const [qty, setQty] = useState(1);

  const product = SHOP_PRODUCTS.find((p) => p.id === Number(productId));
  const [variant, setVariant] = useState<string | null>(product?.variants?.[0] ?? null);

  usePageTitle(product ? product.name : "Product not found");

  if (!product) {
    return (
      <div className="container container--narrow">
        <EmptyState
          icon={<ShoppingBag size={30} />}
          title="We couldn't find that product"
          body="It may be out of stock or no longer listed. Browse the shop to find something similar."
          action={
            <Link className="btn btn--primary" to="/shop">
              Back to shop
            </Link>
          }
        />
      </div>
    );
  }

  const wishlisted = state.wishlist.has(product.id);
  const discount = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : 0;
  const category = SHOP_CATEGORIES.find((c) => c.slug === product.category);

  const addToCart = () => {
    // The reducer adds one unit per dispatch, so honour the chosen quantity.
    for (let i = 0; i < qty; i += 1) dispatch({ type: "ADD_TO_CART", productId: product.id });
    toast.success(`Added ${qty} × ${product.name} to cart`);
  };

  return (
    <div className="container">
      <PageHeader
        title={product.name}
        subtitle={product.brand}
        crumbs={[
          { label: "Shop", to: "/shop" },
          ...(category ? [{ label: category.label, to: `/shop?category=${category.slug}` }] : []),
          { label: product.name },
        ]}
      />

      <div className="detail-hero">
        <div className="detail-hero__gallery">
          <div className="detail-hero__main" style={{ aspectRatio: "1" }}>
            <img src={product.images[imageIdx]} alt={`${product.name}, view ${imageIdx + 1}`} />
            {discount > 0 && (
              <span style={{ position: "absolute", top: "var(--sp-4)", left: "var(--sp-4)" }}>
                <Badge tone="solid-accent">{discount}% OFF</Badge>
              </span>
            )}
            <span style={{ position: "absolute", top: "var(--sp-3)", right: "var(--sp-3)" }}>
              <IconButton
                label={wishlisted ? "Remove from wishlist" : "Save to wishlist"}
                aria-pressed={wishlisted}
                onClick={() => dispatch({ type: "TOGGLE_WISHLIST", productId: product.id })}
              >
                <Heart
                  size={18}
                  fill={wishlisted ? "var(--danger)" : "none"}
                  color={wishlisted ? "var(--danger)" : "currentColor"}
                />
              </IconButton>
            </span>
            {product.images.length > 1 && (
              <span
                style={{
                  position: "absolute",
                  bottom: "var(--sp-4)",
                  left: "50%",
                  transform: "translateX(-50%)",
                }}
              >
                <PhotoDots count={product.images.length} index={imageIdx} onSelect={setImageIdx} />
              </span>
            )}
          </div>

          {product.images.length > 1 && (
            <div className="detail-hero__thumbs" role="tablist" aria-label="Product images">
              {product.images.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  role="tab"
                  className="detail-hero__thumb"
                  aria-current={i === imageIdx}
                  aria-selected={i === imageIdx}
                  aria-label={`Show image ${i + 1}`}
                  onClick={() => setImageIdx(i)}
                >
                  <img src={src} alt="" loading="lazy" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="stack stack--lg">
          <div>
            <div className="row row--baseline row--wrap" style={{ gap: "var(--sp-3)" }}>
              <span className="price" style={{ fontSize: "2rem" }}>
                {inr(product.price)}
              </span>
              {product.originalPrice && (
                <span className="strike" style={{ fontSize: "1rem" }}>
                  {inr(product.originalPrice)}
                </span>
              )}
              {discount > 0 && <Badge tone="accent">Save {discount}%</Badge>}
            </div>
            <div style={{ marginTop: "var(--sp-2)" }}>
              <Rating value={product.rating} count={product.reviews} showStars />
            </div>
          </div>

          {product.variants && (
            <fieldset className="field">
              <legend className="field__label">Select size / weight</legend>
              <div className="chip-set" role="radiogroup" aria-label="Size or weight">
                {product.variants.map((option) => (
                  <button
                    key={option}
                    type="button"
                    role="radio"
                    aria-checked={variant === option}
                    className="chip"
                    onClick={() => setVariant(option)}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          <div className="field">
            <span className="field__label" id="qty-label">
              Quantity
            </span>
            <div className="qty" role="group" aria-labelledby="qty-label">
              <button
                type="button"
                className="qty__btn"
                aria-label="Decrease quantity"
                disabled={qty <= 1}
                onClick={() => setQty((q) => Math.max(1, q - 1))}
              >
                <Minus size={15} aria-hidden="true" />
              </button>
              <span className="qty__value" aria-live="polite">
                {qty}
              </span>
              <button
                type="button"
                className="qty__btn"
                aria-label="Increase quantity"
                onClick={() => setQty((q) => q + 1)}
              >
                <Plus size={15} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="row row--wrap" style={{ gap: "var(--sp-3)" }}>
            <Button
              size="lg"
              className="grow"
              icon={<ShoppingBag size={18} />}
              onClick={addToCart}
              disabled={!product.inStock}
            >
              {product.inStock ? "Add to cart" : "Out of stock"}
            </Button>
            <Link className="btn btn--ghost btn--lg" to="/cart">
              View cart
            </Link>
          </div>

          {!product.inStock && (
            <Callout tone="warn" role="status">
              <span className="text-sm">
                This product is currently out of stock. Save it to your wishlist and we'll keep it
                handy.
              </span>
            </Callout>
          )}

          <div className="chip-set">
            {product.tags.map((tag) => (
              <Badge key={tag} tone="neutral">
                {tag}
              </Badge>
            ))}
          </div>

          <section>
            <h2 className="section-label">About this product</h2>
            <p className="prose">{product.description}</p>
          </section>

          <ul className="card card--pad stack stack--sm">
            {[
              { icon: <Truck size={17} />, text: "Free delivery on orders above ₹999" },
              { icon: <Package size={17} />, text: "Usually ships in 1–2 business days" },
              { icon: <Shield size={17} />, text: "100-day returns & easy exchange" },
            ].map((item) => (
              <li className="row text-sm" key={item.text}>
                <span style={{ color: "var(--trust-text)" }} aria-hidden="true">
                  {item.icon}
                </span>
                {item.text}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="sticky-actions">
        <Link className="btn btn--secondary btn--lg" to="/cart">
          Cart ({cartCount(state)})
        </Link>
        <Button size="lg" className="grow" onClick={addToCart} disabled={!product.inStock}>
          <ShoppingBag size={18} aria-hidden="true" /> Add to cart · {inr(product.price * qty)}
        </Button>
      </div>
    </div>
  );
}

/* ═══ Cart ═════════════════════════════════════════════════════════════════ */

export function CartPage() {
  usePageTitle("Your cart");
  const { state, dispatch } = useAppStore();
  const toast = useToast();
  const [promo, setPromo] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);

  const { lines, subtotal, delivery, total } = cartTotals(state);

  if (lines.length === 0) {
    return (
      <div className="container container--narrow">
        <PageHeader title="Your cart" crumbs={[{ label: "Shop", to: "/shop" }, { label: "Cart" }]} />
        <EmptyState
          icon={<ShoppingCart size={30} />}
          title="Your cart is empty"
          body={`Add food, toys and essentials for ${state.petProfile.name || "your pet"} and they'll show up here.`}
          action={
            <Link className="btn btn--primary" to="/shop">
              Browse the shop
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="container">
      <PageHeader
        title="Your cart"
        subtitle={`${lines.length} ${lines.length === 1 ? "item" : "items"}`}
        crumbs={[{ label: "Shop", to: "/shop" }, { label: "Cart" }]}
        actions={
          <Button variant="quiet" onClick={() => setConfirmClear(true)}>
            Clear all
          </Button>
        }
      />

      <div className="form-layout">
        <ul className="stack stack--sm">
          {lines.map(({ product, qty }) => (
            <li className="card cart-line" key={product.id}>
              <Link to={`/shop/${product.id}`} className="cart-line__thumb">
                <img src={product.image} alt="" loading="lazy" />
              </Link>

              <div className="grow stack stack--sm" style={{ minWidth: 0 }}>
                <div>
                  <p className="muted text-xs bold">{product.brand}</p>
                  <h2 className="text-sm bold">
                    <Link to={`/shop/${product.id}`} style={{ color: "inherit" }}>
                      {product.name}
                    </Link>
                  </h2>
                  <p className="muted text-xs">{inr(product.price)} each</p>
                </div>

                <div className="row row--between row--wrap" style={{ gap: "var(--sp-3)" }}>
                  <div className="qty" role="group" aria-label={`Quantity for ${product.name}`}>
                    <button
                      type="button"
                      className="qty__btn"
                      aria-label={
                        qty === 1 ? `Remove ${product.name} from cart` : `Decrease quantity of ${product.name}`
                      }
                      onClick={() =>
                        dispatch({ type: "UPDATE_QTY", productId: product.id, qty: qty - 1 })
                      }
                    >
                      {qty === 1 ? (
                        <Trash2 size={14} color="var(--danger-text)" aria-hidden="true" />
                      ) : (
                        <Minus size={14} aria-hidden="true" />
                      )}
                    </button>
                    <span className="qty__value" aria-live="polite">
                      {qty}
                    </span>
                    <button
                      type="button"
                      className="qty__btn"
                      aria-label={`Increase quantity of ${product.name}`}
                      onClick={() =>
                        dispatch({ type: "UPDATE_QTY", productId: product.id, qty: qty + 1 })
                      }
                    >
                      <Plus size={14} aria-hidden="true" />
                    </button>
                  </div>

                  <span className="price" style={{ fontSize: "1.125rem" }}>
                    {inr(product.price * qty)}
                  </span>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <aside className="form-layout__aside stack">
          <form
            className="card card--pad row"
            onSubmit={(e) => {
              e.preventDefault();
              toast.error("That promo code isn't valid", "Check the code and try again.");
            }}
          >
            <TagIcon size={17} color="var(--trust-text)" aria-hidden="true" />
            <label className="sr-only" htmlFor="promo">
              Promo code
            </label>
            <input
              id="promo"
              className="input grow"
              placeholder="Enter promo code"
              value={promo}
              onChange={(e) => setPromo(e.target.value)}
              style={{ minHeight: 40 }}
            />
            <Button variant="quiet" size="sm" type="submit" disabled={!promo.trim()}>
              Apply
            </Button>
          </form>

          <div className="card card--pad stack">
            <h2 className="section-label">Order summary</h2>
            <dl className="dl">
              <div className="dl__row">
                <dt className="dl__key">Subtotal</dt>
                <dd className="dl__val">{inr(subtotal)}</dd>
              </div>
              <div className="dl__row">
                <dt className="dl__key">Delivery</dt>
                <dd className="dl__val" style={delivery === 0 ? { color: "var(--trust-text)" } : undefined}>
                  {delivery === 0 ? "FREE" : inr(delivery)}
                </dd>
              </div>
              <div className="dl__row dl__row--total">
                <dt className="dl__key bold">Total</dt>
                <dd className="dl__val">{inr(total)}</dd>
              </div>
            </dl>

            {delivery > 0 && (
              <Callout tone="accent">
                <span className="text-sm">
                  Add {inr(999 - subtotal)} more to qualify for free delivery.
                </span>
              </Callout>
            )}

            <Link className="btn btn--primary btn--lg btn--block" to="/checkout">
              <CreditCard size={18} aria-hidden="true" /> Checkout · {inr(total)}
            </Link>
            <Link className="btn btn--quiet btn--block" to="/shop">
              Continue shopping
            </Link>
          </div>
        </aside>
      </div>

      <ConfirmDialog
        open={confirmClear}
        title="Clear your cart?"
        description="This removes every item from your cart. You can't undo it."
        confirmLabel="Clear cart"
        onCancel={() => setConfirmClear(false)}
        onConfirm={() => {
          dispatch({ type: "CLEAR_CART" });
          setConfirmClear(false);
          toast.info("Cart cleared");
        }}
      />
    </div>
  );
}

/* ═══ Checkout ═════════════════════════════════════════════════════════════ */

const PAY_OPTIONS = [
  { id: "upi", label: "UPI", sub: "PhonePe, GPay, BHIM", emoji: "📱" },
  { id: "card", label: "Card", sub: "Visa, Mastercard, RuPay", emoji: "💳" },
  { id: "cod", label: "Cash on delivery", sub: "Pay when you receive", emoji: "💵" },
] as const;

export function CheckoutPage() {
  usePageTitle("Checkout");
  const { state, dispatch } = useAppStore();
  const navigate = useNavigate();
  const toast = useToast();

  const { lines, subtotal, delivery, total } = cartTotals(state);
  const [address, setAddress] = useState("42 Palm Grove, Bandra West, Mumbai 400050");
  const [payment, setPayment] = useState<(typeof PAY_OPTIONS)[number]["id"]>("upi");
  const [placing, setPlacing] = useState(false);
  const [attempted, setAttempted] = useState(false);

  const addressError = address.trim().length < 12 ? "Enter a complete delivery address" : undefined;

  if (lines.length === 0 && !placing) {
    return (
      <div className="container container--narrow">
        <PageHeader title="Checkout" crumbs={[{ label: "Shop", to: "/shop" }, { label: "Checkout" }]} />
        <EmptyState
          icon={<ShoppingCart size={30} />}
          title="There's nothing to check out"
          body="Your cart is empty. Add a few essentials and come back."
          action={
            <Link className="btn btn--primary" to="/shop">
              Browse the shop
            </Link>
          }
        />
      </div>
    );
  }

  const placeOrder = (event: React.FormEvent) => {
    event.preventDefault();
    setAttempted(true);
    if (addressError) {
      document.querySelector<HTMLElement>("[aria-invalid='true']")?.focus();
      return;
    }

    setPlacing(true);
    const order: OrderRecord = {
      id: Date.now(),
      items: state.cart,
      total,
      address: address.trim(),
      date: new Date().toISOString(),
    };

    setTimeout(() => {
      dispatch({ type: "PLACE_ORDER", order });
      toast.success("Order placed", `Order #${String(order.id).slice(-6)}`);
      navigate(`/orders/${order.id}`, { replace: true });
    }, 900);
  };

  return (
    <div className="container">
      <PageHeader
        title="Checkout"
        crumbs={[
          { label: "Shop", to: "/shop" },
          { label: "Cart", to: "/cart" },
          { label: "Checkout" },
        ]}
      />

      <form className="form-layout" onSubmit={placeOrder} noValidate>
        <div className="stack stack--lg">
          <section>
            <h2 className="section-label">Delivery address</h2>
            <TextAreaField
              label="Delivery address"
              rows={3}
              required
              autoComplete="street-address"
              value={address}
              error={attempted ? addressError : undefined}
              onChange={(e) => setAddress(e.target.value)}
              hint="Include the flat or house number, street, city and PIN code."
            />
          </section>

          <fieldset>
            <legend className="section-label">Payment method</legend>
            <ul className="stack stack--sm" role="radiogroup" aria-label="Payment method">
              {PAY_OPTIONS.map((option) => (
                <li key={option.id}>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={payment === option.id}
                    className="option-card"
                    onClick={() => setPayment(option.id)}
                  >
                    <span
                      aria-hidden="true"
                      style={{
                        display: "grid",
                        placeItems: "center",
                        width: 40,
                        height: 40,
                        borderRadius: "var(--r-sm)",
                        background: "var(--bg-sunken)",
                        fontSize: "1.125rem",
                        flex: "0 0 auto",
                      }}
                    >
                      {option.emoji}
                    </span>
                    <span className="grow">
                      <span className="option-card__title" style={{ display: "block" }}>
                        {option.label}
                      </span>
                      <span className="option-card__desc">{option.sub}</span>
                    </span>
                    {payment === option.id && (
                      <Check size={18} className="option-card__check" aria-hidden="true" />
                    )}
                  </button>
                </li>
              ))}
            </ul>

            <Callout tone="trust" icon={<Shield size={16} />} role="status">
              <span className="text-sm">
                This demo never asks for or stores card details. Choosing a method simply records
                your preference on the order.
              </span>
            </Callout>
          </fieldset>
        </div>

        <aside className="form-layout__aside">
          <div className="card card--pad stack">
            <h2 className="section-label">Order summary ({lines.length} items)</h2>

            <ul className="stack stack--sm">
              {lines.slice(0, 4).map(({ product, qty }) => (
                <li className="row" key={product.id}>
                  <img
                    src={product.image}
                    alt=""
                    loading="lazy"
                    style={{ width: 40, height: 40, borderRadius: "var(--r-xs)", objectFit: "cover" }}
                  />
                  <span className="grow" style={{ minWidth: 0 }}>
                    <span className="text-sm bold truncate" style={{ display: "block" }}>
                      {product.name}
                    </span>
                    <span className="muted text-xs">Qty {qty}</span>
                  </span>
                  <span className="text-sm bold">{inr(product.price * qty)}</span>
                </li>
              ))}
              {lines.length > 4 && (
                <li className="muted text-xs" style={{ textAlign: "center" }}>
                  +{lines.length - 4} more items
                </li>
              )}
            </ul>

            <dl className="dl">
              <div className="dl__row">
                <dt className="dl__key">Subtotal</dt>
                <dd className="dl__val">{inr(subtotal)}</dd>
              </div>
              <div className="dl__row">
                <dt className="dl__key">Delivery</dt>
                <dd className="dl__val" style={delivery === 0 ? { color: "var(--trust-text)" } : undefined}>
                  {delivery === 0 ? "FREE" : inr(delivery)}
                </dd>
              </div>
              <div className="dl__row dl__row--total">
                <dt className="dl__key bold">Total</dt>
                <dd className="dl__val">{inr(total)}</dd>
              </div>
            </dl>

            <Button type="submit" size="lg" block loading={placing}>
              <Check size={18} aria-hidden="true" /> Place order · {inr(total)}
            </Button>
          </div>
        </aside>
      </form>
    </div>
  );
}

/* ═══ Order confirmation ═══════════════════════════════════════════════════ */

const TRACK_STEPS = ["Order confirmed", "Packed & ready", "Out for delivery", "Delivered"];

export function OrderConfirmPage() {
  usePageTitle("Order placed");
  const { orderId } = useParams();
  const { state } = useAppStore();

  const order =
    (state.orders ?? []).find((o) => String(o.id) === orderId) ?? (state.orders ?? [])[0];
  const lines = order ? orderLines(order.items) : [];

  if (!order) {
    return (
      <div className="container container--narrow">
        <EmptyState
          icon={<Package size={30} />}
          title="No order to show"
          body="We couldn't find that order. All your orders are listed under My activity."
          action={
            <Link className="btn btn--primary" to="/activity/orders">
              View my orders
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="container container--narrow">
      <div className="success">
        <div className="success__mark" aria-hidden="true">
          <Check size={38} strokeWidth={3} />
        </div>
        <h1 style={{ fontSize: "var(--fs-display)" }}>Order placed!</h1>
        <p className="muted">
          Your goodies are on the way to {state.petProfile.name || "your pet"} 🐾
        </p>
      </div>

      <div className="card card--pad stack" style={{ marginBottom: "var(--sp-5)" }}>
        <div>
          <p className="muted text-xs">Order #{String(order.id).slice(-6)}</p>
          <p className="text-sm bold">Delivering to: {order.address}</p>
        </div>

        <ul className="stack stack--sm">
          {lines.map(({ product, qty }) => (
            <li className="row" key={product.id}>
              <img
                src={product.image}
                alt=""
                loading="lazy"
                style={{ width: 44, height: 44, borderRadius: "var(--r-sm)", objectFit: "cover" }}
              />
              <span className="grow">
                <span className="text-sm bold" style={{ display: "block" }}>
                  {product.name}
                </span>
                <span className="muted text-xs">
                  Qty {qty} · {inr(product.price * qty)}
                </span>
              </span>
            </li>
          ))}
        </ul>

        <dl className="dl">
          <div className="dl__row dl__row--total">
            <dt className="dl__key bold">Total paid</dt>
            <dd className="dl__val">{inr(order.total)}</dd>
          </div>
        </dl>
      </div>

      <div className="card card--pad stack" style={{ marginBottom: "var(--sp-6)" }}>
        <h2 className="row section-label" style={{ gap: 6 }}>
          <Truck size={15} color="var(--trust-text)" aria-hidden="true" /> Track your order
        </h2>
        <ol className="timeline">
          {TRACK_STEPS.map((step, i) => (
            <li className="timeline__step" key={step} data-done={i === 0}>
              <span className="timeline__dot" data-tone={i === 0 ? "done" : "future"} aria-hidden="true">
                {i === 0 && <Check size={12} strokeWidth={3} />}
              </span>
              <span className="timeline__body">
                <span className="timeline__label">{step}</span>
                <span className="timeline__desc">
                  {i === 0 ? "We've received your order." : "Pending"}
                </span>
              </span>
            </li>
          ))}
        </ol>
      </div>

      <div className="stack stack--sm">
        <Link className="btn btn--primary btn--lg btn--block" to="/activity/orders">
          View my orders
        </Link>
        <Link className="btn btn--ghost btn--block" to="/shop">
          Continue shopping
        </Link>
        <Link className="btn btn--quiet btn--block" to="/home">
          Back to home
        </Link>
      </div>
    </div>
  );
}
