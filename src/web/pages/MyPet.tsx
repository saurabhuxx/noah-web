import React, { useState } from "react";
import { Link, useNavigate } from "react-router";
import {
  Activity,
  CalendarDays,
  Check,
  Heart,
  Pencil,
  Plus,
  Shield,
  ShoppingBag,
  Stethoscope,
  Weight,
  X,
} from "lucide-react";

import type { PetProfile } from "../../app/types";
import {
  INTEREST_OPTIONS,
  LOOKING_FOR_OPTIONS,
  PERSONALITY_OPTIONS,
} from "../constants";
import { useAppStore } from "../store/AppStore";
import { inr, profileCompletion } from "../store/selectors";
import { PageHeader, usePageTitle } from "../components/layout/PageHeader";
import {
  Badge,
  DetailTile,
  GpidBadge,
  ProgressBar,
  SectionHeading,
  Stat,
  StatusPill,
  TabPanel,
  Tabs,
} from "../components/ui/Primitives";
import { Button, IconButton } from "../components/ui/Button";
import {
  ChipGroup,
  SwitchRow,
  TextAreaField,
  TextField,
} from "../components/ui/Field";
import { Callout, EmptyState } from "../components/ui/Feedback";
import { useToast } from "../hooks/useToast";

/* ═══ My pet profile ═══════════════════════════════════════════════════════ */

export function MyPetPage() {
  const { state } = useAppStore();
  const p = state.petProfile;
  const [tab, setTab] = useState<"about" | "posts">("about");
  usePageTitle(`${p.name} — profile`);

  const completion = profileCompletion(p);
  const bookings = state.confirmedBookings ?? [];
  const orders = state.orders ?? [];
  const adoptions = state.sentAdoptionRequests ?? [];
  const upcoming = bookings.find((b) => b.status === "confirmed");
  const latestAdoption = adoptions[0];

  return (
    <div className="container">
      <PageHeader
        title={p.name}
        subtitle={`${p.breed} · ${p.age} · ${p.gender}`}
        crumbs={[{ label: "Profile", to: "/profile" }, { label: p.name }]}
        actions={
          <Link className="btn btn--primary" to="/pet/edit">
            <Pencil size={16} aria-hidden="true" /> Edit profile
          </Link>
        }
      />

      {/* ── Cover ── */}
      <div className="cover">
        <div className="cover__img media">
          <img src={p.coverPhoto} alt="" />
        </div>
        <span className="cover__scrim" aria-hidden="true" />
        <div className="cover__identity">
          <img
            src={p.photo}
            alt=""
            style={{
              width: 84,
              height: 84,
              borderRadius: "50%",
              objectFit: "cover",
              border: "3px solid rgba(236,239,226,0.4)",
              flex: "0 0 auto",
            }}
          />
          <div className="grow">
            <h2 className="cover__name">{p.name}</h2>
            <p className="text-sm" style={{ color: "rgba(236,239,226,0.78)" }}>
              {p.breed} · {p.age} · {p.gender} · {p.location}
            </p>
          </div>
          <GpidBadge gpid={p.gpid} />
        </div>
      </div>

      {/* ── Stats ── */}
      <ul className="grid grid--tiles" style={{ marginBottom: "var(--sp-6)" }}>
        <li>
          <Stat value={state.matches.size} label="Matches" to="/messages?tab=chats" />
        </li>
        <li>
          <Stat value={state.sentRequests.size} label="Requests" to="/messages?tab=sent" />
        </li>
        <li>
          <Stat value={p.posts.length} label="Posts" />
        </li>
        <li>
          <Stat value={bookings.length} label="Bookings" to="/activity/bookings" />
        </li>
      </ul>

      {completion < 100 && (
        <div className="card card--pad stack" style={{ marginBottom: "var(--sp-6)" }}>
          <div className="row row--between row--wrap" style={{ gap: "var(--sp-3)" }}>
            <div className="grow">
              <p className="bold">{p.name}'s profile is {completion}% complete</p>
              <p className="muted text-sm">Complete profiles get 3× more match requests.</p>
            </div>
            <Link className="btn btn--secondary btn--sm" to="/pet/edit">
              Finish profile
            </Link>
          </div>
          <ProgressBar value={completion} label="Profile completeness" />
        </div>
      )}

      {/* ── My activity ── */}
      <section className="section">
        <SectionHeading
          title="My activity"
          action={
            <div className="row row--wrap" style={{ gap: "var(--sp-2)" }}>
              <Link className="btn btn--quiet btn--sm" to="/activity/orders">
                Orders {orders.length > 0 && <span className="chip__count">{orders.length}</span>}
              </Link>
              <Link className="btn btn--quiet btn--sm" to="/activity/bookings">
                Bookings {bookings.length > 0 && <span className="chip__count">{bookings.length}</span>}
              </Link>
              <Link className="btn btn--quiet btn--sm" to="/activity/adoptions">
                Adoptions {adoptions.length > 0 && <span className="chip__count">{adoptions.length}</span>}
              </Link>
            </div>
          }
        />

        <div className="grid grid--cards">
          {/* Upcoming booking */}
          {upcoming ? (
            <article className="card card--pad stack stack--sm" style={{ borderColor: "color-mix(in srgb, var(--trust) 32%, transparent)" }}>
              <p className="row text-2xs xbold" style={{ gap: 6, color: "var(--trust-text)", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                <CalendarDays size={13} aria-hidden="true" /> Upcoming booking
              </p>
              <h3 className="bold">{upcoming.serviceName}</h3>
              <p className="muted text-sm">{upcoming.providerName}</p>
              <p className="muted text-xs">
                {upcoming.date} · {upcoming.time} · {upcoming.petName}
              </p>
              <StatusPill status="confirmed" />
              <Link className="btn btn--secondary btn--sm" to="/activity/bookings">
                View all bookings
              </Link>
            </article>
          ) : (
            <Link className="card card--interactive card--pad stack stack--sm" to="/services">
              <CalendarDays size={20} color="var(--trust-text)" aria-hidden="true" />
              <p className="bold">No upcoming bookings</p>
              <p className="muted text-sm">Book grooming, a vet visit or a walk.</p>
            </Link>
          )}

          {/* Latest order */}
          {orders[0] ? (
            <article className="card card--pad stack stack--sm">
              <p className="row text-2xs xbold" style={{ gap: 6, color: "var(--accent-text)", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                <ShoppingBag size={13} aria-hidden="true" /> Latest order
              </p>
              <h3 className="bold">Order #{String(orders[0].id).slice(-6)}</h3>
              <p className="muted text-sm">
                {new Date(orders[0].date).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </p>
              <p className="price">{inr(orders[0].total)}</p>
              <StatusPill status="in-transit" />
              <Link className="btn btn--secondary btn--sm" to="/activity/orders">
                View all orders
              </Link>
            </article>
          ) : (
            <Link className="card card--interactive card--pad stack stack--sm" to="/shop">
              <ShoppingBag size={20} color="var(--accent)" aria-hidden="true" />
              <p className="bold">No orders yet</p>
              <p className="muted text-sm">Browse the pet shop for essentials.</p>
            </Link>
          )}

          {/* Adoption requests */}
          {latestAdoption ? (
            <article className="card card--pad stack stack--sm">
              <p className="row text-2xs xbold" style={{ gap: 6, color: "var(--danger-text)", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                <Heart size={13} fill="currentColor" aria-hidden="true" /> Adoption requests
              </p>
              <h3 className="bold">{latestAdoption.petName}</h3>
              <p className="muted text-sm">{latestAdoption.shelter}</p>
              <StatusPill status={latestAdoption.status} />
              <Link className="btn btn--secondary btn--sm" to="/activity/adoptions">
                All requests ({adoptions.length})
              </Link>
            </article>
          ) : (
            <Link className="card card--interactive card--pad stack stack--sm" to="/discover?tab=adopt">
              <Heart size={20} color="var(--danger-text)" aria-hidden="true" />
              <p className="bold">No adoption requests yet</p>
              <p className="muted text-sm">Browse pets available for adoption.</p>
            </Link>
          )}
        </div>
      </section>

      {/* ── About / posts ── */}
      <Tabs
        idPrefix="mypet"
        label={`${p.name}'s profile sections`}
        value={tab}
        onChange={setTab}
        items={[
          { id: "about", label: "About" },
          { id: "posts", label: "Posts", count: p.posts.length },
        ]}
      />

      <div style={{ marginTop: "var(--sp-6)" }}>
        <TabPanel id="about" value={tab} idPrefix="mypet">
          <div className="stack stack--lg">
            <section>
              <h2 className="section-label">Bio</h2>
              {p.bio ? (
                <p className="prose">{p.bio}</p>
              ) : (
                <p className="muted text-sm">
                  No bio yet. <Link to="/pet/edit">Add one</Link> so other owners get to know{" "}
                  {p.name}.
                </p>
              )}
            </section>

            <section>
              <h2 className="section-label">Personality</h2>
              {p.personality.length > 0 ? (
                <div className="chip-set">
                  {p.personality.map((trait) => (
                    <Badge key={trait} tone="trust">
                      {trait}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="muted text-sm">
                  No traits added. <Link to="/pet/edit">Pick a few</Link>.
                </p>
              )}
            </section>

            <section>
              <h2 className="section-label">Interests</h2>
              {p.interests.length > 0 ? (
                <div className="chip-set">
                  {p.interests.map((interest) => (
                    <Badge key={interest} tone="accent">
                      🐾 {interest}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="muted text-sm">
                  No interests added. <Link to="/pet/edit">Add some</Link>.
                </p>
              )}
            </section>

            {p.activities.length > 0 && (
              <section>
                <h2 className="section-label">Favourite activities</h2>
                <ul className="chip-set">
                  {p.activities.filter(Boolean).map((activity) => (
                    <li key={activity}>
                      <Badge tone="neutral">{activity}</Badge>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section>
              <h2 className="section-label">Health</h2>
              <div className="grid grid--2">
                {[
                  { label: "Last checkup", value: "March 2026", icon: <Stethoscope size={17} />, color: "var(--trust-text)" },
                  {
                    label: "Vaccinations",
                    value: p.vaccinated ? "Up to date" : "Not recorded",
                    icon: <Shield size={17} />,
                    color: p.vaccinated ? "var(--trust)" : "var(--text-muted)",
                  },
                  { label: "Weight", value: p.weight || "Not recorded", icon: <Weight size={17} />, color: "var(--text-muted)" },
                  { label: "Activity", value: "Excellent", icon: <Activity size={17} />, color: "var(--accent-text)" },
                ].map((item) => (
                  <div className="detail-tile" key={item.label}>
                    <span className="detail-tile__icon" style={{ color: item.color }} aria-hidden="true">
                      {item.icon}
                    </span>
                    <span className="detail-tile__label">{item.label}</span>
                    <span className="detail-tile__value">{item.value}</span>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h2 className="section-label">Details</h2>
              <div className="grid grid--2">
                <DetailTile icon="📍" label="Location" value={p.location || "Not set"} />
                <DetailTile
                  icon="🎯"
                  label="Looking for"
                  value={p.lookingFor || "Not set"}
                  accent="var(--accent-text)"
                />
                <DetailTile
                  icon="💉"
                  label="Vaccinated"
                  value={p.vaccinated ? "Yes" : "No"}
                  accent={p.vaccinated ? "var(--trust-text)" : undefined}
                />
                <DetailTile
                  icon="🏠"
                  label="Adoption"
                  value={p.adoptionAvailable ? "Available" : "Not listed"}
                  accent={p.adoptionAvailable ? "var(--trust-text)" : undefined}
                />
              </div>
            </section>

            {/* Visibility — a permission-style state with a clear route to change it */}
            <Callout tone={p.visible ? "trust" : "neutral"} role="status">
              <div className="row row--between row--wrap grow" style={{ gap: "var(--sp-3)" }}>
                <span className="row" style={{ gap: "var(--sp-2)" }}>
                  <span
                    className="live-dot"
                    style={{ background: p.visible ? "var(--n-green)" : "var(--text-muted)" }}
                    aria-hidden="true"
                  />
                  <span className="text-sm bold">
                    {p.visible
                      ? "Profile visible to nearby pets"
                      : "Profile hidden from discovery"}
                  </span>
                </span>
                <Link className="btn btn--quiet btn--sm" to="/pet/edit#visibility">
                  Change
                </Link>
              </div>
            </Callout>

            {p.services.filter(Boolean).length > 0 && (
              <section>
                <h2 className="section-label">Services offered</h2>
                <div className="chip-set">
                  {p.services.filter(Boolean).map((service) => (
                    <Badge key={service} tone="trust">
                      ✦ {service}
                    </Badge>
                  ))}
                </div>
              </section>
            )}

            <section>
              <h2 className="section-label">Gallery</h2>
              {p.posts.length === 0 ? (
                <p className="muted text-sm">
                  No photos yet. <Link to="/posts/new">Share your first post</Link>.
                </p>
              ) : (
                <ul className="grid grid--gallery">
                  {p.posts.map((post) => (
                    <li key={post.id}>
                      <div className="media media--square" style={{ borderRadius: "var(--r-sm)" }}>
                        <img src={post.image} alt={post.caption} loading="lazy" />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </TabPanel>

        <TabPanel id="posts" value={tab} idPrefix="mypet">
          {p.posts.length === 0 ? (
            <EmptyState
              emoji="📷"
              title="No posts yet"
              body={`Share what ${p.name} has been up to — photos appear here and on the community feed.`}
              action={
                <Link className="btn btn--primary" to="/posts/new">
                  Create your first post
                </Link>
              }
            />
          ) : (
            <ul className="grid grid--cards">
              {p.posts.map((post) => (
                <li key={post.id}>
                  <figure className="card card--flush">
                    <div className="media media--wide">
                      <img src={post.image} alt={post.caption} loading="lazy" />
                    </div>
                    <figcaption className="card__body">
                      <div className="row row--between row--top" style={{ gap: "var(--sp-3)" }}>
                        <p className="text-sm bold">{post.caption}</p>
                        <span className="muted text-xs" style={{ flexShrink: 0 }}>
                          {post.time}
                        </span>
                      </div>
                      <p className="row muted text-xs" style={{ gap: 5, marginTop: 6 }}>
                        <Heart size={12} fill="var(--danger)" color="var(--danger-text)" aria-hidden="true" />
                        {post.likes} likes
                      </p>
                    </figcaption>
                  </figure>
                </li>
              ))}
            </ul>
          )}
        </TabPanel>
      </div>
    </div>
  );
}

/* ═══ Edit pet profile ═════════════════════════════════════════════════════ */

export function EditPetPage() {
  usePageTitle("Edit pet profile");
  const { state, dispatch } = useAppStore();
  const navigate = useNavigate();
  const toast = useToast();

  const [draft, setDraft] = useState<PetProfile>({ ...state.petProfile });
  const [saving, setSaving] = useState(false);
  const [attempted, setAttempted] = useState(false);

  const patch = <K extends keyof PetProfile>(key: K, value: PetProfile[K]) =>
    setDraft((d) => ({ ...d, [key]: value }));

  const toggleIn = (key: "personality" | "interests", item: string) => {
    const list = draft[key];
    patch(key, list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);
  };

  const nameError = draft.name.trim() ? undefined : "Your pet needs a name";
  const breedError = draft.breed.trim() ? undefined : "Enter a breed (or 'Mixed')";
  const canSave = !nameError && !breedError;

  const dirty = JSON.stringify(draft) !== JSON.stringify(state.petProfile);

  const save = (event: React.FormEvent) => {
    event.preventDefault();
    setAttempted(true);
    if (!canSave) {
      document.querySelector<HTMLElement>("[aria-invalid='true']")?.focus();
      return;
    }
    setSaving(true);
    // Trim empty rows the user left behind in the repeatable lists.
    const cleaned: PetProfile = {
      ...draft,
      activities: draft.activities.map((a) => a.trim()).filter(Boolean),
      services: draft.services.map((s) => s.trim()).filter(Boolean),
    };
    dispatch({ type: "UPDATE_PROFILE", patch: cleaned });
    toast.success("Profile saved", "Changes are live on your pet's profile.");
    setTimeout(() => navigate("/pet"), 350);
  };

  return (
    <div className="container container--medium">
      <PageHeader
        title="Edit profile"
        subtitle={`Changes apply to ${state.petProfile.name}'s public profile immediately`}
        crumbs={[
          { label: "Profile", to: "/profile" },
          { label: state.petProfile.name, to: "/pet" },
          { label: "Edit" },
        ]}
      />

      <form className="stack stack--lg" onSubmit={save} noValidate>
        {/* Basic info */}
        <section className="card card--pad stack" id="basics">
          <h2 className="section-label">Basic info</h2>
          <TextField
            label="Pet's name"
            required
            value={draft.name}
            error={attempted ? nameError : undefined}
            onChange={(e) => patch("name", e.target.value)}
          />
          <div className="grid grid--2">
            <TextField
              label="Breed"
              required
              value={draft.breed}
              error={attempted ? breedError : undefined}
              onChange={(e) => patch("breed", e.target.value)}
            />
            <TextField
              label="Age"
              placeholder="e.g. 4 years"
              value={draft.age}
              onChange={(e) => patch("age", e.target.value)}
            />
          </div>
          <div className="grid grid--2">
            <ChipGroup
              label="Gender"
              options={[
                { value: "Male", label: "Male" },
                { value: "Female", label: "Female" },
              ]}
              value={draft.gender}
              onChange={(v) => patch("gender", v)}
              tone="accent"
            />
            <TextField
              label="Weight"
              placeholder="e.g. 28.4 kg"
              value={draft.weight}
              onChange={(e) => patch("weight", e.target.value)}
            />
          </div>
          <TextField
            label="Location"
            placeholder="e.g. Bandra, Mumbai"
            autoComplete="address-level2"
            value={draft.location}
            onChange={(e) => patch("location", e.target.value)}
          />
        </section>

        {/* Bio */}
        <section className="card card--pad stack" id="bio">
          <h2 className="section-label">Bio</h2>
          <TextAreaField
            label="About your pet"
            rows={4}
            placeholder="Tell the world what makes your pet special…"
            value={draft.bio}
            onChange={(e) => patch("bio", e.target.value)}
          />
        </section>

        {/* Personality & interests */}
        <section className="card card--pad stack" id="personality">
          <h2 className="section-label">Personality &amp; interests</h2>
          <ChipGroup
            label="Personality"
            multiple
            options={PERSONALITY_OPTIONS.map((o) => ({ value: o, label: o }))}
            value={draft.personality}
            onChange={(v) => toggleIn("personality", v)}
            tone="trust"
          />
          <ChipGroup
            label="Interests"
            multiple
            options={INTEREST_OPTIONS.map((o) => ({ value: o, label: `🐾 ${o}` }))}
            value={draft.interests}
            onChange={(v) => toggleIn("interests", v)}
            tone="accent"
          />
          <ChipGroup
            label="Looking for"
            options={LOOKING_FOR_OPTIONS.map((o) => ({ value: o, label: o }))}
            value={draft.lookingFor}
            onChange={(v) => patch("lookingFor", v)}
            tone="accent"
          />
        </section>

        {/* Activities */}
        <section className="card card--pad stack" id="activities">
          <h2 className="section-label">Favourite activities</h2>
          <ul className="stack stack--sm">
            {draft.activities.map((activity, i) => (
              <li className="row" key={i}>
                <label className="sr-only" htmlFor={`activity-${i}`}>
                  Activity {i + 1}
                </label>
                <input
                  id={`activity-${i}`}
                  className="input grow"
                  value={activity}
                  placeholder="e.g. Morning jogs"
                  onChange={(e) => {
                    const next = [...draft.activities];
                    next[i] = e.target.value;
                    patch("activities", next);
                  }}
                />
                <IconButton
                  label={`Remove activity ${i + 1}`}
                  size="sm"
                  onClick={() =>
                    patch("activities", draft.activities.filter((_, j) => j !== i))
                  }
                  style={{ background: "var(--danger-soft)", color: "var(--danger-text)" }}
                >
                  <X size={15} />
                </IconButton>
              </li>
            ))}
          </ul>
          <Button
            variant="secondary"
            icon={<Plus size={16} />}
            onClick={() => patch("activities", [...draft.activities, ""])}
          >
            Add activity
          </Button>
        </section>

        {/* Health */}
        <section className="card card--pad stack" id="health">
          <h2 className="section-label">Health</h2>
          <SwitchRow
            label="Vaccinated"
            description="All vaccinations are up to date"
            checked={draft.vaccinated}
            onChange={(v) => patch("vaccinated", v)}
          />
        </section>

        {/* Preferences */}
        <section className="card card--pad stack" id="visibility">
          <h2 className="section-label">Preferences</h2>
          <SwitchRow
            label="Available for adoption"
            description="Other users see an adoption badge on your profile"
            checked={draft.adoptionAvailable}
            onChange={(v) => patch("adoptionAvailable", v)}
          />
          <SwitchRow
            label="Profile visible"
            description={`Show ${draft.name || "your pet"} in discovery and nearby feeds`}
            checked={draft.visible}
            onChange={(v) => patch("visible", v)}
          />
          {!draft.visible && (
            <Callout tone="warn" role="status">
              <span className="text-sm">
                While hidden, {draft.name || "your pet"} won't appear in discovery and can't receive
                new match requests. Existing chats are unaffected.
              </span>
            </Callout>
          )}
        </section>

        {/* Services */}
        <section className="card card--pad stack" id="services">
          <h2 className="section-label">Services offered</h2>
          <ul className="stack stack--sm">
            {draft.services.map((service, i) => (
              <li className="row" key={i}>
                <label className="sr-only" htmlFor={`service-${i}`}>
                  Service {i + 1}
                </label>
                <input
                  id={`service-${i}`}
                  className="input grow"
                  value={service}
                  placeholder="e.g. Available for playdates"
                  onChange={(e) => {
                    const next = [...draft.services];
                    next[i] = e.target.value;
                    patch("services", next);
                  }}
                />
                <IconButton
                  label={`Remove service ${i + 1}`}
                  size="sm"
                  onClick={() => patch("services", draft.services.filter((_, j) => j !== i))}
                  style={{ background: "var(--danger-soft)", color: "var(--danger-text)" }}
                >
                  <X size={15} />
                </IconButton>
              </li>
            ))}
          </ul>
          <Button
            variant="secondary"
            icon={<Plus size={16} />}
            onClick={() => patch("services", [...draft.services, ""])}
          >
            Add service
          </Button>
        </section>

        <div className="sticky-actions">
          <Link className="btn btn--secondary btn--lg" to="/pet">
            Cancel
          </Link>
          <Button type="submit" size="lg" className="grow" loading={saving} disabled={!dirty}>
            <Check size={18} aria-hidden="true" />
            {dirty ? "Save changes" : "No changes to save"}
          </Button>
        </div>
      </form>
    </div>
  );
}
