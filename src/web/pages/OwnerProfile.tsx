import React, { useState } from "react";
import { Link, useNavigate } from "react-router";
import {
  Bell,
  ChevronRight,
  HelpCircle,
  LogOut,
  MoreHorizontal,
  Pencil,
  PawPrint,
  Plus,
  Shield,
  Trash2,
} from "lucide-react";

import type { OwnerPet } from "../../app/types";
import { OWNER_AVATAR_OPTIONS } from "../constants";
import { useAppStore } from "../store/AppStore";
import { PageHeader, usePageTitle } from "../components/layout/PageHeader";
import { Avatar, SettingsRow, Stat } from "../components/ui/Primitives";
import { Button, IconButton } from "../components/ui/Button";
import { SwitchRow, TextField } from "../components/ui/Field";
import { Menu, MenuItem } from "../components/ui/Menu";
import { ConfirmDialog } from "../components/ui/Dialog";
import { Callout } from "../components/ui/Feedback";
import { useToast } from "../hooks/useToast";

const SPECIES_EMOJI: Record<OwnerPet["species"], string> = {
  dog: "🐶",
  cat: "🐱",
  rabbit: "🐰",
  bird: "🦜",
  other: "🐾",
};

/* ── Pet management card ──────────────────────────────────────────────────── */

function OwnerPetCard({ pet, onRemove }: { pet: OwnerPet; onRemove: () => void }) {
  const [confirming, setConfirming] = useState(false);

  return (
    <div className="owner-pet">
      <Link className="owner-pet__card" to="/pet">
        <span className="owner-pet__media media">
          <img src={pet.photo} alt="" loading="lazy" />
          <span className="owner-pet__species" aria-hidden="true">
            {SPECIES_EMOJI[pet.species]}
          </span>
          <span className="owner-pet__name">{pet.name}</span>
        </span>
        <span className="owner-pet__meta">
          <span className="muted text-xs truncate" style={{ display: "block" }}>
            {pet.breed}
          </span>
          <span className="text-xs xbold" style={{ color: "var(--accent-text)" }}>
            {pet.age}
          </span>
        </span>
      </Link>

      {/* Overflow menu replaces the mobile long-press: discoverable on every
          device, keyboard reachable, and never hover-only. */}
      <div className="owner-pet__menu">
        <Menu
          label={`Actions for ${pet.name}`}
          trigger={(props) => (
            <button
              type="button"
              className="icon-btn icon-btn--overlay icon-btn--sm"
              aria-label={`Actions for ${pet.name}`}
              {...props}
            >
              <MoreHorizontal size={16} aria-hidden="true" />
            </button>
          )}
        >
          {(close) => (
            <>
              <MenuItem icon={<Pencil size={15} />} onClick={close}>
                <Link to="/pet/edit" style={{ color: "inherit" }}>
                  Edit pet
                </Link>
              </MenuItem>
              <MenuItem
                icon={<Trash2 size={15} />}
                danger
                onClick={() => {
                  close();
                  setConfirming(true);
                }}
              >
                Remove pet
              </MenuItem>
            </>
          )}
        </Menu>
      </div>

      <ConfirmDialog
        open={confirming}
        title={`Remove ${pet.name}?`}
        description={`This removes ${pet.name} from your pets list. This action cannot be undone.`}
        confirmLabel="Remove"
        onCancel={() => setConfirming(false)}
        onConfirm={() => {
          setConfirming(false);
          onRemove();
        }}
      />
    </div>
  );
}

/* ═══ Owner profile ════════════════════════════════════════════════════════ */

export function OwnerProfilePage() {
  usePageTitle("Your profile");
  const { state, dispatch, signOut } = useAppStore();
  const navigate = useNavigate();
  const toast = useToast();

  const owner = state.ownerProfile;
  const pets = state.ownerPets;

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(owner.name);
  const [email, setEmail] = useState(owner.email);
  const [photo, setPhoto] = useState(owner.photo ?? "");
  const [attempted, setAttempted] = useState(false);

  const nameError = name.trim() ? undefined : "Enter your name";
  const emailError = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ? undefined
    : "Enter a valid email address";
  const canSave = !nameError && !emailError;

  const openEdit = () => {
    setName(owner.name);
    setEmail(owner.email);
    setPhoto(owner.photo ?? "");
    setAttempted(false);
    setEditing(true);
  };

  const save = (event: React.FormEvent) => {
    event.preventDefault();
    setAttempted(true);
    if (!canSave) return;
    dispatch({
      type: "UPDATE_OWNER_PROFILE",
      patch: { name: name.trim(), email: email.trim(), photo: photo || undefined },
    });
    setEditing(false);
    toast.success("Profile updated");
  };

  return (
    <div className="container">
      <PageHeader
        title="Your profile"
        subtitle="Manage your account, pets and preferences"
        actions={
          !editing && (
            <Button variant="secondary" icon={<Pencil size={15} />} onClick={openEdit}>
              Edit profile
            </Button>
          )
        }
      />

      {/* ── Identity ── */}
      <section className="card card--pad" style={{ marginBottom: "var(--sp-8)" }}>
        {!editing ? (
          <div className="row row--wrap" style={{ gap: "var(--sp-4)" }}>
            <Avatar src={owner.photo} name={owner.name} size="xl" />
            <div className="grow" style={{ minWidth: 200 }}>
              <h2 className="display" style={{ fontSize: "1.5rem" }}>
                {owner.name}
              </h2>
              <p className="muted text-sm">{owner.email}</p>
              {pets.length > 0 && (
                <p className="row text-xs xbold" style={{ gap: 5, marginTop: 6, color: "var(--accent-text)" }}>
                  <PawPrint size={12} fill="currentColor" aria-hidden="true" />
                  {pets.length} pet{pets.length !== 1 ? "s" : ""}
                </p>
              )}
            </div>
          </div>
        ) : (
          <form className="stack" onSubmit={save} noValidate>
            <fieldset className="field">
              <legend className="field__label">Profile photo</legend>
              <div className="photo-picker" role="radiogroup" aria-label="Profile photo">
                <button
                  type="button"
                  className="photo-picker__item photo-picker__item--round"
                  aria-pressed={photo === ""}
                  aria-label="Use initials instead of a photo"
                  onClick={() => setPhoto("")}
                  style={{
                    background: "linear-gradient(135deg, var(--accent-strong), #a83d08)",
                    display: "grid",
                    placeItems: "center",
                    color: "#fff",
                    fontFamily: "var(--font-display)",
                    fontWeight: 700,
                  }}
                >
                  {name
                    .trim()
                    .split(/\s+/)
                    .map((w) => w[0])
                    .slice(0, 2)
                    .join("")
                    .toUpperCase() || "?"}
                </button>
                {OWNER_AVATAR_OPTIONS.map((url, i) => (
                  <button
                    key={url}
                    type="button"
                    className="photo-picker__item photo-picker__item--round"
                    aria-pressed={photo === url}
                    aria-label={`Avatar option ${i + 1}`}
                    onClick={() => setPhoto(url)}
                  >
                    <img src={url} alt="" loading="lazy" />
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="grid grid--2">
              <TextField
                label="Full name"
                required
                autoComplete="name"
                value={name}
                error={attempted ? nameError : undefined}
                onChange={(e) => setName(e.target.value)}
              />
              <TextField
                label="Email address"
                type="email"
                required
                autoComplete="email"
                value={email}
                error={attempted ? emailError : undefined}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="row row--wrap" style={{ gap: "var(--sp-3)" }}>
              <Button variant="secondary" onClick={() => setEditing(false)}>
                Cancel
              </Button>
              <Button type="submit" className="grow" disabled={!canSave}>
                Save changes
              </Button>
            </div>
          </form>
        )}
      </section>

      {/* ── Pets ── */}
      <section className="section">
        <div className="section__head">
          <div className="grow">
            <h2 className="section__title">My pets</h2>
            <p className="section__sub">
              {pets.length} pet{pets.length !== 1 ? "s" : ""} registered
            </p>
          </div>
          <Link className="btn btn--primary btn--sm" to="/onboarding/pet?owner=1">
            <Plus size={15} aria-hidden="true" /> Add pet
          </Link>
        </div>

        <ul className="grid grid--tiles">
          {pets.map((pet) => (
            <li key={pet.id}>
              <OwnerPetCard
                pet={pet}
                onRemove={() => {
                  dispatch({ type: "REMOVE_OWNER_PET", id: pet.id });
                  toast.info(`${pet.name} removed from your pets`);
                }}
              />
            </li>
          ))}
          <li>
            <Link className="add-pet-card" to="/onboarding/pet?owner=1">
              <span
                aria-hidden="true"
                style={{
                  display: "grid",
                  placeItems: "center",
                  width: 48,
                  height: 48,
                  borderRadius: "50%",
                  background: "color-mix(in srgb, var(--accent) 18%, transparent)",
                }}
              >
                <Plus size={22} strokeWidth={2.5} />
              </span>
              Add pet
            </Link>
          </li>
        </ul>

        {pets.length === 0 && (
          <Callout tone="accent" style={{ marginTop: "var(--sp-4)" }}>
            <span className="text-sm">
              You haven't registered a pet yet. Register one to unlock matching, bookings and
              posting.
            </span>
          </Callout>
        )}
      </section>

      {/* ── Stats ── */}
      <section className="section">
        <ul className="grid grid--tiles">
          <li>
            <Stat
              value={state.matches.size}
              label="Matches"
              to="/messages?tab=chats"
              color="var(--trust-text)"
            />
          </li>
          <li>
            <Stat
              value={state.sentRequests.size}
              label="Requests"
              to="/messages?tab=sent"
              color="var(--accent)"
            />
          </li>
          <li>
            <Stat
              value={(state.confirmedBookings ?? []).length}
              label="Bookings"
              to="/activity/bookings"
            />
          </li>
          <li>
            <Stat value={(state.orders ?? []).length} label="Orders" to="/activity/orders" />
          </li>
        </ul>
      </section>

      {/* ── Account ── */}
      <section className="section">
        <h2 className="section-label">Account</h2>
        <div className="settings-list">
          <SettingsRow
            icon={<Bell size={17} />}
            label="Notifications"
            value="All on"
            to="/profile/settings/notifications"
          />
          <SettingsRow
            icon={<Shield size={17} />}
            label="Privacy settings"
            to="/profile/settings/privacy"
          />
          <SettingsRow
            icon={<HelpCircle size={17} />}
            label="Help & support"
            to="/profile/settings/help"
          />
          <SettingsRow
            icon={<LogOut size={17} />}
            label="Sign out"
            danger
            onClick={() => {
              signOut();
              navigate("/welcome");
            }}
          />
        </div>
      </section>
    </div>
  );
}

/* ═══ Settings: notifications ══════════════════════════════════════════════ */

const NOTIFICATION_GROUPS = [
  {
    title: "Delivery",
    items: [
      { key: "pushEnabled", label: "Push notifications", desc: "Alerts on your device" },
      { key: "emailEnabled", label: "Email notifications", desc: "Updates to your inbox" },
    ],
  },
  {
    title: "Activity",
    items: [
      { key: "playdateRequests", label: "Playdate requests", desc: "When another pet wants to meet" },
      { key: "matchAlerts", label: "Match alerts", desc: "New compatible pets nearby" },
      { key: "newMessages", label: "New messages", desc: "Chat messages from pet owners" },
      { key: "adoptionUpdates", label: "Adoption updates", desc: "Status changes on your requests" },
    ],
  },
  {
    title: "Services & orders",
    items: [
      { key: "bookingReminders", label: "Booking reminders", desc: "24h before your appointment" },
      { key: "orderUpdates", label: "Order updates", desc: "Shipping and delivery alerts" },
    ],
  },
  {
    title: "From Noah",
    items: [
      { key: "weeklyDigest", label: "Weekly digest", desc: "A summary of your pet's week" },
      { key: "promotions", label: "Promotions", desc: "Deals and featured services" },
    ],
  },
] as const;

type NotificationKey = (typeof NOTIFICATION_GROUPS)[number]["items"][number]["key"];

export function NotificationSettingsPage() {
  usePageTitle("Notification settings");
  const toast = useToast();
  const [prefs, setPrefs] = useState<Record<NotificationKey, boolean>>({
    playdateRequests: true,
    matchAlerts: true,
    bookingReminders: true,
    orderUpdates: true,
    adoptionUpdates: true,
    newMessages: true,
    promotions: false,
    weeklyDigest: true,
    pushEnabled: true,
    emailEnabled: true,
  });

  const allOn = Object.values(prefs).every(Boolean);

  return (
    <div className="container container--medium">
      <PageHeader
        title="Notifications"
        subtitle="Choose what Noah tells you about, and how"
        crumbs={[{ label: "Profile", to: "/profile" }, { label: "Notifications" }]}
      />

      <div className="card card--pad" style={{ marginBottom: "var(--sp-6)" }}>
        <SwitchRow
          label="All notifications"
          description={allOn ? "Everything is on" : "Some notifications are off"}
          checked={allOn}
          onChange={(next) => {
            setPrefs(
              Object.fromEntries(Object.keys(prefs).map((k) => [k, next])) as Record<
                NotificationKey,
                boolean
              >,
            );
            toast.info(next ? "All notifications on" : "All notifications off");
          }}
        />
      </div>

      <div className="stack stack--lg">
        {NOTIFICATION_GROUPS.map((group) => (
          <section key={group.title}>
            <h2 className="section-label">{group.title}</h2>
            <div className="card card--pad">
              {group.items.map((item) => (
                <SwitchRow
                  key={item.key}
                  label={item.label}
                  description={item.desc}
                  checked={prefs[item.key]}
                  onChange={(v) => setPrefs((p) => ({ ...p, [item.key]: v }))}
                />
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

/* ═══ Settings: privacy ════════════════════════════════════════════════════ */

const PRIVACY_GROUPS = [
  {
    title: "Profile visibility",
    items: [
      { key: "profileVisible", label: "Public profile", desc: "Let other owners discover your pets" },
      { key: "showInSearch", label: "Show in search", desc: "Appear in nearby pet searches" },
      { key: "activityStatus", label: "Activity status", desc: "Show when you were last active" },
      { key: "allowTagging", label: "Allow tagging", desc: "Let others tag your pets in posts" },
    ],
  },
  {
    title: "Location",
    items: [
      { key: "locationSharing", label: "Location sharing", desc: "Share your neighbourhood for discovery" },
    ],
  },
  {
    title: "Data & personalisation",
    items: [
      { key: "shareHealthData", label: "Share health data", desc: "Help improve vet recommendations" },
      { key: "dataAnalytics", label: "Analytics", desc: "Help Noah improve with usage data" },
    ],
  },
] as const;

type PrivacyKey = (typeof PRIVACY_GROUPS)[number]["items"][number]["key"];

export function PrivacySettingsPage() {
  usePageTitle("Privacy settings");
  const { resetDemo } = useAppStore();
  const toast = useToast();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const [prefs, setPrefs] = useState<Record<PrivacyKey, boolean>>({
    profileVisible: true,
    locationSharing: true,
    showInSearch: true,
    activityStatus: false,
    shareHealthData: false,
    allowTagging: true,
    dataAnalytics: true,
  });

  return (
    <div className="container container--medium">
      <PageHeader
        title="Privacy settings"
        subtitle="Control what you share and who can find you"
        crumbs={[{ label: "Profile", to: "/profile" }, { label: "Privacy" }]}
      />

      <div className="stack stack--lg">
        {PRIVACY_GROUPS.map((group) => (
          <section key={group.title}>
            <h2 className="section-label">{group.title}</h2>
            <div className="card card--pad">
              {group.items.map((item) => (
                <SwitchRow
                  key={item.key}
                  label={item.label}
                  description={item.desc}
                  checked={prefs[item.key]}
                  onChange={(v) => setPrefs((p) => ({ ...p, [item.key]: v }))}
                />
              ))}
            </div>
          </section>
        ))}

        <section>
          <h2 className="section-label">Your data</h2>
          <div className="settings-list">
            <SettingsRow
              icon={<Shield size={17} />}
              label="Download my data"
              value="Get a copy"
              onClick={() =>
                toast.info("Export requested", "We'll email you a copy within 24 hours.")
              }
            />
            <SettingsRow
              icon={<Trash2 size={17} />}
              label="Delete my account"
              danger
              onClick={() => setConfirmDelete(true)}
            />
          </div>
        </section>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete your account?"
        description="This permanently removes your profile, pets, bookings and orders from this device. This cannot be undone."
        confirmLabel="Delete everything"
        onCancel={() => setConfirmDelete(false)}
        onConfirm={resetDemo}
      />
    </div>
  );
}

/* ═══ Settings: help ═══════════════════════════════════════════════════════ */

const FAQS = [
  {
    q: "How do I verify my pet's GPID?",
    a: "Go to your pet's profile and select the GPID badge. Follow the verification steps to get your pet's global ID verified by our team.",
  },
  {
    q: "Can I transfer my pet's GPID to a new owner?",
    a: "Yes. Visit your pet's profile → Settings → Transfer ownership. The new owner will receive an email to accept the transfer.",
  },
  {
    q: "How do match requests work?",
    a: "Send a paw to a pet in Discover. If the other owner also sends one back, it's a match and chat unlocks in Messages.",
  },
  {
    q: "How do I cancel a service booking?",
    a: "Go to My activity → Bookings, open the booking, then select Cancel. Cancellations within 24 hours may incur a fee.",
  },
  {
    q: "Is my data shared with third parties?",
    a: "We never sell your personal data. Read our full Privacy Policy for details on how your information is used.",
  },
];

const CONTACTS = [
  {
    emoji: "📧",
    label: "Email support",
    value: "support@noahpet.app",
    sub: "We reply within 24 hours",
    href: "mailto:support@noahpet.app",
  },
  {
    emoji: "📞",
    label: "Phone support",
    value: "+91 98765 43210",
    sub: "Mon–Sat, 9 AM – 6 PM IST",
    href: "tel:+919876543210",
  },
];

export function HelpSupportPage() {
  usePageTitle("Help & support");
  const [open, setOpen] = useState<number | null>(null);

  return (
    <div className="container container--medium">
      <PageHeader
        title="Help & support"
        subtitle="Answers, contact options and app information"
        crumbs={[{ label: "Profile", to: "/profile" }, { label: "Help" }]}
      />

      <section className="section">
        <h2 className="section-label">Contact us</h2>
        <ul className="grid grid--cards">
          {CONTACTS.map((contact) => (
            <li key={contact.label}>
              <a className="card card--interactive card--pad row" href={contact.href}>
                <span
                  aria-hidden="true"
                  style={{
                    display: "grid",
                    placeItems: "center",
                    width: 46,
                    height: 46,
                    borderRadius: "var(--r-md)",
                    background: "var(--accent-soft)",
                    fontSize: "1.25rem",
                    flex: "0 0 auto",
                  }}
                >
                  {contact.emoji}
                </span>
                <span className="grow">
                  <span className="section-label" style={{ marginBottom: 2 }}>
                    {contact.label}
                  </span>
                  <span className="bold" style={{ display: "block", color: "var(--accent-text)" }}>
                    {contact.value}
                  </span>
                  <span className="muted text-xs">{contact.sub}</span>
                </span>
                <ChevronRight size={16} className="muted" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="section">
        <h2 className="section-label">Frequently asked questions</h2>
        <div className="card accordion">
          {FAQS.map((faq, i) => (
            <div className="accordion__item" key={faq.q}>
              <h3>
                <button
                  type="button"
                  className="accordion__trigger"
                  aria-expanded={open === i}
                  aria-controls={`faq-panel-${i}`}
                  id={`faq-trigger-${i}`}
                  onClick={() => setOpen(open === i ? null : i)}
                >
                  {faq.q}
                  <ChevronRight size={16} className="accordion__chevron" aria-hidden="true" />
                </button>
              </h3>
              {open === i && (
                <div
                  className="accordion__panel"
                  id={`faq-panel-${i}`}
                  role="region"
                  aria-labelledby={`faq-trigger-${i}`}
                >
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      <p className="muted text-xs" style={{ textAlign: "center" }}>
        Noah · Version 2.4.1 · <a href="#terms">Terms of Service</a> ·{" "}
        <a href="#privacy">Privacy Policy</a>
      </p>
    </div>
  );
}
