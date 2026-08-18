import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router";
import { ArrowRight, Camera, Check, MapPin, Plus, Shield, Sparkles } from "lucide-react";

import { ONBOARDING_PHOTOS } from "../constants";
import type { OwnerPet } from "../../app/types";
import { useAppStore } from "../store/AppStore";
import { profileSections } from "../store/selectors";
import { usePageTitle } from "../components/layout/PageHeader";
import { Button } from "../components/ui/Button";
import { SelectField, TextField } from "../components/ui/Field";
import { Callout } from "../components/ui/Feedback";
import { GpidBadge, ProgressBar } from "../components/ui/Primitives";
import { useToast } from "../hooks/useToast";

const SPECIES = [
  { value: "Dog", emoji: "🐕" },
  { value: "Cat", emoji: "🐈" },
  { value: "Bird", emoji: "🦜" },
  { value: "Rabbit", emoji: "🐇" },
  { value: "Other", emoji: "🐾" },
] as const;

const STEPS = ["Name & location", "Species & gender", "Breed & birthday"] as const;

function speciesKey(value: string): OwnerPet["species"] {
  const lower = value.toLowerCase();
  if (lower === "dog" || lower === "cat" || lower === "rabbit" || lower === "bird") return lower;
  return "other";
}

/** Age derived from date of birth — identical maths to AddPetScreen. */
function computeAge(dob: string): string {
  if (!dob) return "1 year";
  const diff = Date.now() - new Date(dob).getTime();
  const years = Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24 * 365)));
  return years === 1 ? "1 year" : `${years} years`;
}

/* ═══ Add pet wizard ═══════════════════════════════════════════════════════ */

export function AddPetPage() {
  const { dispatch, state } = useAppStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const toast = useToast();

  /**
   * `?owner=1` is the "add another pet" entry point from the owner profile —
   * the web equivalent of the mobile `addPetFromOwner` flag. Keeping it in the
   * URL means the flow is deep-linkable and survives a refresh.
   */
  const fromOwner = params.get("owner") === "1";

  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [locationText, setLocationText] = useState("");
  const [photoIdx, setPhotoIdx] = useState(0);
  const [species, setSpecies] = useState("");
  const [gender, setGender] = useState("");
  const [breed, setBreed] = useState("");
  const [dob, setDob] = useState("");
  const [attempted, setAttempted] = useState(false);

  usePageTitle(fromOwner ? "Add a pet" : `Register your pet — step ${step + 1} of 3`);

  const stepErrors: Record<string, string | undefined>[] = [
    {
      name: name.trim() ? undefined : "Enter your pet's name",
      location: locationText.trim() ? undefined : "Enter your city or area",
    },
    {
      species: species ? undefined : "Choose a species",
      gender: gender ? undefined : "Choose a gender",
    },
    {
      breed: breed.trim() ? undefined : "Enter a breed (or 'Mixed')",
    },
  ];

  const currentErrors = stepErrors[step];
  const stepValid = Object.values(currentErrors).every((e) => !e);
  const err = (key: string) => (attempted ? currentErrors[key] : undefined);

  // Reset the "attempted" flag when moving between steps so errors from the
  // previous step don't flash on the next one.
  useEffect(() => setAttempted(false), [step]);

  const submit = () => {
    setAttempted(true);
    if (!stepValid) return;

    if (step < 2) {
      setStep((s) => s + 1);
      return;
    }

    if (fromOwner) {
      dispatch({
        type: "ADD_OWNER_PET",
        pet: {
          id: Date.now(),
          name: name.trim(),
          photo: ONBOARDING_PHOTOS[photoIdx],
          breed: breed.trim() || "Mixed Breed",
          age: computeAge(dob),
          species: speciesKey(species),
        },
      });
      toast.success(`${name.trim()} added`, "Your new pet is on your profile.");
      navigate("/profile");
      return;
    }

    dispatch({
      type: "UPDATE_PROFILE",
      patch: {
        name: name.trim(),
        breed: breed.trim() || "Mixed Breed",
        age: computeAge(dob),
        gender: gender || "Male",
        location: locationText.trim(),
        photo: ONBOARDING_PHOTOS[photoIdx],
      },
    });
    navigate("/onboarding/gpid");
  };

  const cancelTo = fromOwner ? "/profile" : "/welcome";

  return (
    <div className="container container--narrow" style={{ paddingBlock: "var(--sp-6)" }}>
      <div className="wizard stack stack--lg">
        <div className="row row--between row--top">
          <div>
            <p className="wizard__eyebrow">Step {step + 1} of 3</p>
            <h1>{STEPS[step]}</h1>
          </div>
          <Link className="btn btn--quiet btn--sm" to={cancelTo}>
            Cancel
          </Link>
        </div>

        <ol
          className="steps"
          aria-label={`Registration progress: step ${step + 1} of 3`}
        >
          {STEPS.map((label, i) => (
            <li key={label} className="steps__seg" data-done={i <= step}>
              <span className="sr-only">
                {label}
                {i < step ? " (complete)" : i === step ? " (current)" : ""}
              </span>
            </li>
          ))}
        </ol>

        <form
          className="stack stack--lg"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
          noValidate
        >
          {step === 0 && (
            <>
              <fieldset className="field">
                <legend className="field__label">Profile photo</legend>
                <div className="photo-picker" role="radiogroup" aria-label="Profile photo">
                  {ONBOARDING_PHOTOS.map((url, i) => (
                    <button
                      key={url}
                      type="button"
                      className="photo-picker__item"
                      aria-pressed={i === photoIdx}
                      aria-label={`Photo option ${i + 1}`}
                      onClick={() => setPhotoIdx(i)}
                    >
                      <img src={url} alt="" loading="lazy" />
                    </button>
                  ))}
                  <button
                    type="button"
                    className="photo-picker__upload"
                    onClick={() =>
                      toast.info("Uploads aren't available in the demo", "Pick one of the sample photos instead.")
                    }
                  >
                    <Camera size={18} aria-hidden="true" />
                    Upload
                  </button>
                </div>
              </fieldset>

              <TextField
                label="Pet's name"
                value={name}
                required
                placeholder="e.g. Biscuit"
                autoComplete="off"
                error={err("name")}
                onChange={(e) => setName(e.target.value)}
              />

              <TextField
                label="Location"
                value={locationText}
                required
                placeholder="e.g. Bandra, Mumbai"
                autoComplete="address-level2"
                icon={<MapPin size={17} />}
                error={err("location")}
                onChange={(e) => setLocationText(e.target.value)}
              />
            </>
          )}

          {step === 1 && (
            <>
              <fieldset className="field">
                <legend className="field__label">Species</legend>
                {err("species") && (
                  <p className="field__error" role="alert">
                    {err("species")}
                  </p>
                )}
                <div className="grid grid--compact" role="radiogroup" aria-label="Species">
                  {SPECIES.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      role="radio"
                      aria-checked={species === option.value}
                      className="option-card option-card--stack"
                      onClick={() => setSpecies(option.value)}
                    >
                      <span className="option-card__emoji" aria-hidden="true">
                        {option.emoji}
                      </span>
                      <span className="option-card__title">{option.value}</span>
                    </button>
                  ))}
                </div>
              </fieldset>

              <fieldset className="field">
                <legend className="field__label">Gender</legend>
                {err("gender") && (
                  <p className="field__error" role="alert">
                    {err("gender")}
                  </p>
                )}
                <div className="row" role="radiogroup" aria-label="Gender">
                  {["Male", "Female"].map((option) => (
                    <button
                      key={option}
                      type="button"
                      role="radio"
                      aria-checked={gender === option}
                      className="option-card"
                      style={{ justifyContent: "center" }}
                      onClick={() => setGender(option)}
                    >
                      <span className="option-card__title">
                        {option === "Male" ? "♂ Male" : "♀ Female"}
                      </span>
                    </button>
                  ))}
                </div>
              </fieldset>
            </>
          )}

          {step === 2 && (
            <>
              <TextField
                label="Breed"
                value={breed}
                required
                placeholder="e.g. Golden Retriever"
                error={err("breed")}
                onChange={(e) => setBreed(e.target.value)}
              />

              <TextField
                label="Date of birth"
                type="date"
                value={dob}
                optionalNote
                max={new Date().toISOString().slice(0, 10)}
                hint="We use this to work out your pet's age."
                onChange={(e) => setDob(e.target.value)}
              />

              <Callout tone="accent" icon={<Sparkles size={17} />}>
                <span className="text-sm">
                  After registration your pet gets a{" "}
                  <strong style={{ color: "var(--trust-text)" }}>Global Pet ID</strong> — permanent
                  and recognised worldwide.
                </span>
              </Callout>
            </>
          )}

          <div className="row" style={{ gap: "var(--sp-3)" }}>
            {step > 0 && (
              <Button variant="secondary" size="lg" onClick={() => setStep((s) => s - 1)}>
                Back
              </Button>
            )}
            <Button
              type="submit"
              size="lg"
              className="grow"
              iconEnd={
                step < 2 ? (
                  <ArrowRight size={18} />
                ) : fromOwner ? (
                  <Plus size={18} />
                ) : (
                  <Shield size={18} />
                )
              }
            >
              {step < 2 ? "Continue" : fromOwner ? "Add pet" : "Register my pet"}
            </Button>
          </div>
        </form>

        {state.ownerPets.length > 0 && !fromOwner && (
          <p className="muted text-sm">
            Already registered? <Link to="/home">Go to your dashboard</Link>.
          </p>
        )}
      </div>
    </div>
  );
}

/* ═══ GPID reveal ══════════════════════════════════════════════════════════ */

export function GpidPage() {
  usePageTitle("Your pet is registered");
  const { state, completeOnboarding } = useAppStore();
  const profile = state.petProfile;
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    completeOnboarding();
    const t = setTimeout(() => setRevealed(true), 500);
    return () => clearTimeout(t);
  }, [completeOnboarding]);

  return (
    <div className="container container--narrow" style={{ paddingBlock: "var(--sp-8)" }}>
      <div className="stack stack--lg" style={{ alignItems: "center", textAlign: "center" }}>
        <div className={revealed ? "success__mark" : "success__mark"} aria-hidden="true">
          {revealed ? <Check size={40} strokeWidth={3} /> : <Shield size={34} />}
        </div>

        <div>
          <h1 style={{ fontSize: "var(--fs-display)", marginBottom: "var(--sp-3)" }}>
            {profile.name} is registered!
          </h1>
          <p className="muted" style={{ maxWidth: "44ch", marginInline: "auto" }}>
            Your pet now has a permanent Global Pet ID recognised across shelters, vets and
            borders worldwide.
          </p>
        </div>

        <div
          className="gpid-card"
          style={{
            width: "100%",
            opacity: revealed ? 1 : 0,
            transform: revealed ? "none" : "translateY(16px)",
            transition: "opacity var(--dur-slow) var(--ease), transform var(--dur-slow) var(--ease)",
          }}
        >
          <div className="row row--between row--top" style={{ marginBottom: "var(--sp-6)" }}>
            <div style={{ textAlign: "left" }}>
              <p
                className="text-2xs xbold"
                style={{ letterSpacing: "0.09em", textTransform: "uppercase", opacity: 0.55 }}
              >
                Global Pet ID
              </p>
              <p className="gpid-card__name">{profile.name}</p>
              <p className="text-sm" style={{ opacity: 0.65 }}>
                {profile.breed} · {profile.age}
              </p>
            </div>
            <img
              src={profile.photo}
              alt=""
              style={{
                width: 64,
                height: 64,
                borderRadius: "var(--r-md)",
                objectFit: "cover",
                border: "2px solid rgba(236,239,226,0.22)",
              }}
            />
          </div>
          <div className="row row--between">
            <GpidBadge gpid={profile.gpid} />
            <span className="row text-sm" style={{ gap: "var(--sp-2)", opacity: 0.8 }}>
              <span className="live-dot" aria-hidden="true" />
              Active
            </span>
          </div>
        </div>

        <div className="stack stack--sm" style={{ width: "100%", maxWidth: 420 }}>
          <Link className="btn btn--primary btn--lg btn--block" to="/onboarding/complete">
            Complete my profile <ArrowRight size={18} aria-hidden="true" />
          </Link>
          <Link className="btn btn--quiet btn--block" to="/home">
            Skip for now
          </Link>
        </div>
      </div>
    </div>
  );
}

/* ═══ Profile completion checklist ═════════════════════════════════════════ */

export function ProfileCompletePage() {
  usePageTitle("Complete your pet's profile");
  const { state } = useAppStore();
  const profile = state.petProfile;
  const sections = profileSections(profile);
  const filled = sections.filter((s) => s.filled).length;
  const pct = Math.round((filled / sections.length) * 100);

  return (
    <div className="container container--medium" style={{ paddingBlock: "var(--sp-6)" }}>
      <div className="stack stack--lg">
        <div>
          <h1 style={{ marginBottom: "var(--sp-2)" }}>Complete {profile.name}'s profile</h1>
          <p className="muted">A complete profile gets 3× more match requests.</p>
        </div>

        <div className="card card--pad">
          <div className="row row--between" style={{ marginBottom: "var(--sp-3)" }}>
            <span className="bold text-sm">
              {filled} of {sections.length} sections complete
            </span>
            <span
              className="xbold"
              style={{ color: pct === 100 ? "var(--trust)" : "var(--accent)" }}
            >
              {pct}%
            </span>
          </div>
          <ProgressBar value={pct} label="Profile completeness" tone={pct === 100 ? "trust" : undefined} />
        </div>

        <div className="card card--pad row row--wrap" style={{ gap: "var(--sp-4)" }}>
          <img
            src={profile.photo}
            alt=""
            style={{ width: 68, height: 68, borderRadius: "var(--r-md)", objectFit: "cover" }}
          />
          <div className="grow">
            <div className="row row--wrap" style={{ gap: "var(--sp-2)" }}>
              <span className="display" style={{ fontSize: "1.25rem" }}>
                {profile.name}
              </span>
              <span className="muted text-sm">
                {profile.gender} · {profile.age}
              </span>
            </div>
            <p className="muted text-sm">{profile.breed}</p>
            <div style={{ marginTop: "var(--sp-2)" }}>
              <GpidBadge gpid={profile.gpid} size="sm" />
            </div>
          </div>
          <Link className="btn btn--secondary btn--sm" to="/pet/edit">
            Edit details
          </Link>
        </div>

        <ul className="grid grid--2">
          {sections.map((section) => (
            <li key={section.key}>
              <Link
                className="card card--interactive card--pad row"
                to={`/pet/edit#${section.key}`}
                style={{ gap: "var(--sp-4)" }}
              >
                <span
                  aria-hidden="true"
                  style={{
                    display: "grid",
                    placeItems: "center",
                    width: 46,
                    height: 46,
                    borderRadius: "var(--r-md)",
                    background: section.filled ? "var(--trust-soft)" : "var(--bg-sunken)",
                    fontSize: "1.25rem",
                    flex: "0 0 auto",
                  }}
                >
                  {section.emoji}
                </span>
                <span className="grow">
                  <span className="bold" style={{ display: "block" }}>
                    {section.label}
                  </span>
                  <span className="muted text-xs">
                    {section.filled ? "Added" : section.desc}
                  </span>
                </span>
                {section.filled ? (
                  <span
                    aria-hidden="true"
                    style={{
                      display: "grid",
                      placeItems: "center",
                      width: 28,
                      height: 28,
                      borderRadius: "50%",
                      background: "var(--trust)",
                      color: "#fff",
                      flex: "0 0 auto",
                    }}
                  >
                    <Check size={14} strokeWidth={3} />
                  </span>
                ) : (
                  <span
                    aria-hidden="true"
                    style={{
                      display: "grid",
                      placeItems: "center",
                      width: 28,
                      height: 28,
                      borderRadius: "50%",
                      background: "var(--accent-soft)",
                      color: "var(--accent-text)",
                      flex: "0 0 auto",
                    }}
                  >
                    <Plus size={14} strokeWidth={2.5} />
                  </span>
                )}
                <span className="sr-only">
                  {section.filled ? "Complete" : "Not added yet"}
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <div className="row row--wrap" style={{ gap: "var(--sp-3)" }}>
          <Link className="btn btn--primary btn--lg grow" to="/pet/edit">
            Add these details
          </Link>
          <Link className="btn btn--ghost btn--lg" to="/home">
            Skip for now
          </Link>
        </div>
      </div>
    </div>
  );
}
