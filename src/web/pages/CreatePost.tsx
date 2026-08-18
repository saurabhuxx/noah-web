import React, { useState } from "react";
import { Link, useNavigate } from "react-router";
import { Image as ImageIcon } from "lucide-react";

import { OWNER_PETS, POST_PHOTO_OPTIONS } from "../../app/data";
import type { FeedPost } from "../../app/types";
import { useAppStore } from "../store/AppStore";
import { PageHeader, usePageTitle } from "../components/layout/PageHeader";
import { Avatar, Badge } from "../components/ui/Primitives";
import { Button } from "../components/ui/Button";
import { ChipGroup, SelectField, TextAreaField } from "../components/ui/Field";
import { useToast } from "../hooks/useToast";

const TAG_OPTIONS = [
  "Park",
  "Beach",
  "Training",
  "Grooming",
  "Adventure",
  "Cuddles",
  "Food",
  "Nap time",
].map((t) => ({ value: t, label: t }));

const CAPTION_MAX = 280;

export function CreatePostPage() {
  usePageTitle("New post");
  const { state, dispatch } = useAppStore();
  const navigate = useNavigate();
  const toast = useToast();

  const ownerPets = state.ownerPets.length > 0 ? state.ownerPets : OWNER_PETS;

  const [photo, setPhoto] = useState<string | null>(null);
  const [caption, setCaption] = useState("");
  const [tag, setTag] = useState("");
  const [petId, setPetId] = useState<number>(ownerPets[0]?.id ?? 1);
  const [attempted, setAttempted] = useState(false);
  const [posting, setPosting] = useState(false);

  const activePet = ownerPets.find((p) => p.id === petId) ?? ownerPets[0];
  const photoError = photo ? undefined : "Choose a photo for your post";

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    setAttempted(true);
    if (!photo) {
      document.getElementById("photo-picker")?.scrollIntoView({ block: "center" });
      return;
    }

    setPosting(true);
    const post: FeedPost = {
      id: Date.now(),
      type: "photo",
      petId: 0,
      ownerPetId: activePet?.id ?? 1,
      petName: activePet?.name ?? state.petProfile.name,
      petPhoto: activePet?.photo ?? state.petProfile.photo,
      breed: activePet?.breed ?? state.petProfile.breed,
      image: photo,
      caption: caption.trim() || "🐾",
      likes: 0,
      comments: 0,
      fires: 0,
      saves: 0,
      time: "just now",
      tags: tag ? [tag] : [],
    };

    dispatch({ type: "ADD_POST", post });
    toast.success("Post published", "It's now on the community feed.");
    navigate("/discover?tab=feed");
  };

  return (
    <div className="container container--medium">
      <PageHeader
        title="New post"
        subtitle="Share a moment from your pet's day"
        crumbs={[{ label: "Discover", to: "/discover?tab=feed" }, { label: "New post" }]}
      />

      <form className="form-layout" onSubmit={submit} noValidate>
        <div className="stack stack--lg">
          {/* Posting as */}
          <div className="card card--pad row">
            <Avatar src={activePet?.photo} name={activePet?.name ?? "Pet"} />
            <div className="grow">
              <p className="muted text-xs bold">Posting as</p>
              <p className="bold">{activePet?.name}</p>
            </div>
            {ownerPets.length > 1 && (
              <div style={{ minWidth: 160 }}>
                <SelectField
                  label="Choose which pet is posting"
                  value={String(petId)}
                  onChange={(e) => setPetId(Number(e.target.value))}
                >
                  {ownerPets.map((pet) => (
                    <option key={pet.id} value={pet.id}>
                      {pet.name}
                    </option>
                  ))}
                </SelectField>
              </div>
            )}
          </div>

          <TextAreaField
            label="Caption"
            optionalNote
            rows={4}
            maxLength={CAPTION_MAX}
            placeholder={`What's ${activePet?.name ?? "your pet"} up to? ✨`}
            value={caption}
            adornment={
              <span className="text-xs muted">
                {caption.length} / {CAPTION_MAX}
              </span>
            }
            onChange={(e) => setCaption(e.target.value)}
          />

          <ChipGroup
            label="Tag"
            options={TAG_OPTIONS}
            value={tag}
            onChange={(v) => setTag(tag === v ? "" : v)}
            hint="Tags help others find posts like yours."
          />

          {/* Photo picker */}
          <fieldset className="field" id="photo-picker">
            <legend className="field__label">
              Choose a photo
              <span aria-hidden="true" style={{ color: "var(--danger-text)" }}>
                {" *"}
              </span>
            </legend>
            {attempted && photoError && (
              <p className="field__error" role="alert">
                {photoError}
              </p>
            )}
            <div className="grid grid--gallery" role="radiogroup" aria-label="Choose a photo">
              {POST_PHOTO_OPTIONS.map((url, i) => (
                <button
                  key={url}
                  type="button"
                  role="radio"
                  aria-checked={photo === url}
                  aria-label={`Photo option ${i + 1}`}
                  className="detail-hero__thumb"
                  aria-current={photo === url}
                  onClick={() => setPhoto(photo === url ? null : url)}
                >
                  <img src={url} alt="" loading="lazy" />
                </button>
              ))}
            </div>
            <p className="field__hint">
              Uploads aren't available in this demo — pick one of the sample photos.
            </p>
          </fieldset>
        </div>

        {/* Live preview */}
        <aside className="form-layout__aside stack">
          <div className="card card--flush">
            <div className="card__header">
              <ImageIcon size={16} className="muted" aria-hidden="true" />
              <span className="card__title">Preview</span>
            </div>

            {photo ? (
              <>
                <div className="post__head">
                  <Avatar src={activePet?.photo} name={activePet?.name ?? "Pet"} size="sm" ring />
                  <div className="grow">
                    <div className="row" style={{ gap: "var(--sp-2)" }}>
                      <span className="bold text-sm">{activePet?.name}</span>
                      <Badge tone="accent">Yours</Badge>
                    </div>
                    <span className="muted text-xs">
                      {activePet?.breed} · just now
                    </span>
                  </div>
                  {tag && <Badge tone="trust">#{tag}</Badge>}
                </div>
                <div className="media media--portrait">
                  <img src={photo} alt="Selected post photo" />
                </div>
                <div className="card__body">
                  <p className="text-sm">
                    <strong>{activePet?.name}</strong> {caption || "🐾"}
                  </p>
                </div>
              </>
            ) : (
              <div className="card__body">
                <div
                  className="media media--portrait"
                  style={{
                    display: "grid",
                    placeItems: "center",
                    borderRadius: "var(--r-md)",
                    border: "2px dashed var(--border-strong)",
                  }}
                >
                  <p className="muted text-sm" style={{ textAlign: "center", padding: "var(--sp-4)" }}>
                    Pick a photo to see how your post will look.
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="stack stack--sm">
            <Button type="submit" size="lg" block loading={posting} aria-disabled={!photo}>
              Publish post
            </Button>
            <Link className="btn btn--quiet btn--block" to="/discover?tab=feed">
              Cancel
            </Link>
          </div>
        </aside>
      </form>
    </div>
  );
}
