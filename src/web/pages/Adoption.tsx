import React, { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { Check, CheckCircle, ClipboardList, Heart, Shield } from "lucide-react";

import type { AdoptionListing, SentAdoptionRequest } from "../../app/types";
import { useAppStore } from "../store/AppStore";
import { findAdoptable } from "../store/selectors";
import { PageHeader, usePageTitle } from "../components/layout/PageHeader";
import { Badge, StatusPill } from "../components/ui/Primitives";
import { Button } from "../components/ui/Button";
import { ChipGroup, TextAreaField, TextField } from "../components/ui/Field";
import { Callout, EmptyState } from "../components/ui/Feedback";
import { useToast } from "../hooks/useToast";

const LIVING_OPTIONS = [
  { value: "Apartment", label: "Apartment" },
  { value: "House with yard", label: "House with yard" },
  { value: "Farm / Open space", label: "Farm / Open space" },
  { value: "Sharing", label: "Sharing" },
] as const;

const EXPERIENCE_OPTIONS = [
  { value: "First-time", label: "First-time" },
  { value: "1–3 years", label: "1–3 years" },
  { value: "3–7 years", label: "3–7 years" },
  { value: "7+ years", label: "7+ years" },
] as const;

const MESSAGE_MAX = 500;

/* ═══ Send adoption request ════════════════════════════════════════════════ */

export function SendAdoptionRequestPage() {
  const { petId } = useParams();
  const { state, dispatch } = useAppStore();
  const navigate = useNavigate();
  const toast = useToast();

  const pet = findAdoptable(Number(petId));
  usePageTitle(pet ? `Adopt ${pet.name}` : "Adoption request");

  const [message, setMessage] = useState("");
  const [living, setLiving] = useState("");
  const [experience, setExperience] = useState("");
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [attempted, setAttempted] = useState(false);
  const [submitted, setSubmitted] = useState<SentAdoptionRequest | null>(null);

  if (!pet) {
    return (
      <div className="container container--narrow">
        <EmptyState
          emoji="🐾"
          title="We couldn't find that pet"
          body="This listing may have found a home already. Browse pets currently looking for one."
          action={
            <Link className="btn btn--primary" to="/discover?tab=adopt">
              Browse adoptable pets
            </Link>
          }
        />
      </div>
    );
  }

  /* Validation rules carried over from the mobile form: a message of at least
     10 characters, plus both single-select questions. */
  const messageError =
    message.trim().length === 0
      ? "Tell the shelter a little about yourself"
      : message.trim().length < 10
        ? "A bit more detail, please — at least 10 characters"
        : undefined;
  const livingError = living ? undefined : "Please select one";
  const experienceError = experience ? undefined : "Please select one";
  const canSubmit = !messageError && !livingError && !experienceError;
  const completed = [!messageError, !livingError, !experienceError].filter(Boolean).length;

  const show = (key: string, error?: string) =>
    touched[key] || attempted ? error : undefined;

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    setAttempted(true);
    if (!canSubmit) {
      document.querySelector<HTMLElement>("[aria-invalid='true']")?.focus();
      return;
    }

    const request: SentAdoptionRequest = {
      id: Date.now(),
      petId: pet.id,
      petName: pet.name,
      petPhoto: pet.photo,
      shelter: pet.shelter,
      message: message.trim(),
      livingSituation: living,
      priorExperience: experience,
      status: "pending",
      stage: "submitted",
      sentAt: new Date().toISOString(),
    };

    dispatch({ type: "SEND_ADOPTION_REQUEST", request });
    setSubmitted(request);
    toast.success("Adoption request sent", `${pet.shelter} will review it shortly.`);
  };

  /* ── Success state ── */
  if (submitted) {
    return (
      <div className="container container--narrow">
        <div className="success">
          <div className="success__mark success__mark--accent" aria-hidden="true">
            <CheckCircle size={40} />
          </div>
          <h1 style={{ fontSize: "var(--fs-display)" }}>Request submitted!</h1>
          <p className="muted" style={{ maxWidth: "46ch" }}>
            Your adoption request for <strong>{pet.name}</strong> has been sent to {pet.shelter}.
            They typically respond within 2–3 business days.
          </p>
        </div>

        <div className="card card--flush" style={{ marginBottom: "var(--sp-6)" }}>
          <div className="card__header">
            {pet.photo && (
              <img
                src={pet.photo}
                alt=""
                style={{ width: 44, height: 44, borderRadius: "var(--r-sm)", objectFit: "cover" }}
              />
            )}
            <div className="grow">
              <p className="bold text-sm">{pet.name}</p>
              <p className="muted text-xs">{pet.shelter}</p>
            </div>
            <StatusPill status="pending" label="Pending review" />
          </div>
          <div className="card__body">
            <p className="muted text-sm">
              Track the status under <strong>My activity → Adoption requests</strong>.
            </p>
          </div>
        </div>

        <div className="stack stack--sm">
          <Link className="btn btn--primary btn--lg btn--block" to="/activity/adoptions">
            Track my request
          </Link>
          <Link className="btn btn--ghost btn--block" to="/discover?tab=adopt">
            Browse more pets
          </Link>
        </div>
      </div>
    );
  }

  /* ── Form ── */
  return (
    <div className="container container--medium">
      <PageHeader
        title="Adoption request"
        subtitle={`for ${pet.name} at ${pet.shelter}`}
        crumbs={[
          { label: "Discover", to: "/discover?tab=adopt" },
          { label: pet.name },
          { label: "Adoption request" },
        ]}
      />

      <div className="card card--pad row row--wrap" style={{ marginBottom: "var(--sp-6)", gap: "var(--sp-4)" }}>
        {pet.photo ? (
          <img
            src={pet.photo}
            alt=""
            style={{ width: 72, height: 72, borderRadius: "var(--r-md)", objectFit: "cover" }}
          />
        ) : (
          <span
            aria-hidden="true"
            style={{
              display: "grid",
              placeItems: "center",
              width: 72,
              height: 72,
              borderRadius: "var(--r-md)",
              background: "var(--bg-sunken)",
              fontSize: "1.75rem",
            }}
          >
            🐾
          </span>
        )}
        <div className="grow">
          <h2 className="display" style={{ fontSize: "1.25rem" }}>
            {pet.name}
          </h2>
          <p className="row muted text-sm" style={{ gap: 5 }}>
            <Shield size={13} color="var(--trust-text)" aria-hidden="true" />
            {pet.shelter}
          </p>
          {pet.breed && (
            <p className="muted text-xs">
              {pet.breed}
              {pet.age ? ` · ${pet.age}` : ""}
              {pet.daysWaiting ? ` · Waiting ${pet.daysWaiting} days` : ""}
            </p>
          )}
        </div>
        <Badge tone="trust">Available</Badge>
      </div>

      {pet.story && (
        <div className="callout callout--trust" style={{ marginBottom: "var(--sp-6)" }}>
          <p className="quote text-sm">“{pet.story}”</p>
        </div>
      )}

      <form className="stack stack--lg" onSubmit={submit} noValidate>
        <TextAreaField
          label={`Why is ${pet.name} a great fit for your home?`}
          required
          rows={5}
          maxLength={MESSAGE_MAX}
          placeholder={`Tell the shelter about yourself and why you'd love to give ${pet.name} a forever home…`}
          value={message}
          valid={!messageError}
          error={show("message", messageError)}
          hint="Minimum 10 characters."
          adornment={
            <span
              className="text-xs"
              style={{
                color: message.trim().length >= 10 ? "var(--trust)" : "var(--text-muted)",
                fontWeight: message.trim().length >= 10 ? 700 : 400,
              }}
            >
              {message.length} / {MESSAGE_MAX}
            </span>
          }
          onChange={(e) => setMessage(e.target.value)}
          onBlur={() => setTouched((t) => ({ ...t, message: true }))}
        />

        <ChipGroup
          label="Your living situation"
          options={LIVING_OPTIONS}
          value={living}
          onChange={(v) => {
            setLiving(v);
            setTouched((t) => ({ ...t, living: true }));
          }}
          error={show("living", livingError)}
        />

        <ChipGroup
          label="Prior pet experience"
          options={EXPERIENCE_OPTIONS}
          value={experience}
          onChange={(v) => {
            setExperience(v);
            setTouched((t) => ({ ...t, experience: true }));
          }}
          error={show("experience", experienceError)}
        />

        {!canSubmit && (
          <Callout tone="warn" role="status">
            <span className="text-sm">
              Complete all three fields to submit. Your request will be reviewed by the shelter
              within 2–3 business days.
            </span>
          </Callout>
        )}

        <div className="sticky-actions">
          <Button type="submit" size="lg" block aria-disabled={!canSubmit}>
            <Heart size={18} fill={canSubmit ? "currentColor" : "none"} aria-hidden="true" />
            {canSubmit
              ? "Submit adoption request"
              : `Complete ${3 - completed} more field${3 - completed !== 1 ? "s" : ""}`}
          </Button>
        </div>
      </form>
    </div>
  );
}

/* ═══ Create adoption listing ══════════════════════════════════════════════ */

const PET_TYPES = [
  { emoji: "🐕", label: "Dog" },
  { emoji: "🐱", label: "Cat" },
  { emoji: "🐰", label: "Rabbit" },
  { emoji: "🐦", label: "Bird" },
  { emoji: "🐹", label: "Hamster" },
  { emoji: "🐠", label: "Fish" },
];

const AGE_OPTIONS = [
  { value: "Puppy / Kitten", label: "Puppy / Kitten" },
  { value: "Young (1-3yr)", label: "Young (1–3 yr)" },
  { value: "Adult (3-7yr)", label: "Adult (3–7 yr)" },
  { value: "Senior (7yr+)", label: "Senior (7 yr+)" },
  { value: "Any age", label: "Any age" },
] as const;

const GENDER_OPTIONS = [
  { value: "Male", label: "Male" },
  { value: "Female", label: "Female" },
  { value: "No preference", label: "No preference" },
] as const;

const SIZE_OPTIONS = [
  { value: "Small", label: "Small" },
  { value: "Medium", label: "Medium" },
  { value: "Large", label: "Large" },
  { value: "Any size", label: "Any size" },
] as const;

const BUDGET_OPTIONS = [
  { value: "Free adoption only", label: "Free adoption only" },
  { value: "Under ₹5K", label: "Under ₹5K" },
  { value: "₹5K–₹15K", label: "₹5K–₹15K" },
  { value: "₹15K+", label: "₹15K+" },
] as const;

export function CreateAdoptionListingPage() {
  usePageTitle("Post an adoption request");
  const { state, dispatch } = useAppStore();
  const toast = useToast();

  const [petType, setPetType] = useState("");
  const [breed, setBreed] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
  const [size, setSize] = useState("");
  const [location, setLocation] = useState(state.petProfile.location || "");
  const [budget, setBudget] = useState("");
  const [notes, setNotes] = useState("");
  const [attempted, setAttempted] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const petTypeError = petType ? undefined : "Choose the kind of pet you're looking for";
  const notesError = notes.trim() ? undefined : "Tell shelters a little about your home";
  const canSubmit = !petTypeError && !notesError;

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    setAttempted(true);
    if (!canSubmit) {
      document.querySelector<HTMLElement>("[aria-invalid='true'], [role='radio']")?.focus();
      return;
    }

    const listing: AdoptionListing = {
      id: Date.now(),
      petType,
      preferredBreed: breed || "Any",
      preferredAge: age || "Any",
      preferredGender: gender || "Any",
      preferredSize: size || "Any",
      location,
      budget,
      notes,
      createdAt: new Date().toISOString(),
    };

    dispatch({ type: "CREATE_ADOPTION_LISTING", listing });
    setSubmitted(true);
    toast.success("Listing posted", "Shelters near you can now see it.");
  };

  if (submitted) {
    return (
      <div className="container container--narrow">
        <div className="success">
          <div className="success__mark success__mark--accent" aria-hidden="true">
            <ClipboardList size={38} />
          </div>
          <h1 style={{ fontSize: "var(--fs-display)" }}>Listing created!</h1>
          <p className="muted" style={{ maxWidth: "46ch" }}>
            Your adoption request listing is now live. Shelters and community members near you can
            see it and get in touch.
          </p>
          <div className="state__actions">
            <Link className="btn btn--primary" to="/discover?tab=adopt">
              Browse adoptable pets
            </Link>
            <Link className="btn btn--ghost" to="/home">
              Back to home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container container--medium">
      <PageHeader
        title="Post an adoption request"
        subtitle="Tell shelters what you're looking for and let them come to you"
        crumbs={[{ label: "Discover", to: "/discover" }, { label: "Adoption request" }]}
      />

      <form className="stack stack--lg" onSubmit={submit} noValidate>
        <fieldset className="field">
          <legend className="field__label">What kind of pet are you looking for?</legend>
          {attempted && petTypeError && (
            <p className="field__error" role="alert">
              {petTypeError}
            </p>
          )}
          <div className="grid grid--compact" role="radiogroup" aria-label="Pet type">
            {PET_TYPES.map((type) => (
              <button
                key={type.label}
                type="button"
                role="radio"
                aria-checked={petType === type.label}
                className="option-card option-card--stack"
                onClick={() => setPetType(petType === type.label ? "" : type.label)}
              >
                <span className="option-card__emoji" aria-hidden="true">
                  {type.emoji}
                </span>
                <span className="option-card__title">{type.label}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <TextField
          label="Preferred breed"
          optionalNote
          placeholder="e.g. Golden Retriever, any breed, indie mix…"
          value={breed}
          onChange={(e) => setBreed(e.target.value)}
        />

        <ChipGroup label="Preferred age" options={AGE_OPTIONS} value={age} onChange={setAge} />
        <ChipGroup label="Gender" options={GENDER_OPTIONS} value={gender} onChange={setGender} />
        <ChipGroup label="Size" options={SIZE_OPTIONS} value={size} onChange={setSize} />

        <div className="grid grid--2">
          <TextField
            label="Your location"
            placeholder="City or area"
            autoComplete="address-level2"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
          <ChipGroup
            label="Budget"
            options={BUDGET_OPTIONS}
            value={budget}
            onChange={(v) => setBudget(budget === v ? "" : v)}
            tone="trust"
          />
        </div>

        <TextAreaField
          label="A little about yourself & your home"
          required
          rows={5}
          placeholder="Tell shelters and the community about your living situation, family, and why you're ready to adopt…"
          value={notes}
          error={attempted ? notesError : undefined}
          onChange={(e) => setNotes(e.target.value)}
        />

        <div className="sticky-actions">
          <Link className="btn btn--secondary btn--lg" to="/discover">
            Cancel
          </Link>
          <Button type="submit" size="lg" className="grow" aria-disabled={!canSubmit}>
            <ClipboardList size={18} aria-hidden="true" /> Post adoption request
          </Button>
        </div>
      </form>
    </div>
  );
}
