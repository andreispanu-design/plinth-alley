"use client";

import { useState, useTransition } from "react";
import { setAlbumLayout, setAlbumVisibility } from "@/app/studio/actions";
import { DeleteAlbumButton } from "@/components/delete-album-button";
import { AlbumDetailsForm } from "@/components/edit-album-details";
import { PencilIcon } from "@/components/visibility-icons";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/components/ui/toast";
import type { AlbumLayout, Visibility } from "@/types";

/** Owner-only controls shown on an album's own page: visibility, layout, edit details, delete. */
export function AlbumOwnerControls({
  albumId,
  title,
  description,
  initialVisibility,
  initialLayout,
  hasMultipleImages,
  redirectOnDelete,
}: {
  albumId: string;
  title: string;
  description: string | null;
  initialVisibility: Visibility;
  initialLayout: AlbumLayout;
  hasMultipleImages: boolean;
  redirectOnDelete: string;
}) {
  const [visibility, setVisibility] = useState(initialVisibility);
  const [layout, setLayout] = useState(initialLayout);
  const [editing, setEditing] = useState(false);
  const [pendingVis, startVis] = useTransition();
  const [pendingLayout, startLayout] = useTransition();
  const { toast } = useToast();

  const onShowcase = visibility === "showcase";

  function toggleVisibility() {
    const next: Visibility = onShowcase ? "private" : "showcase";
    setVisibility(next);
    startVis(async () => {
      const res = await setAlbumVisibility(albumId, next);
      if (!res.ok) {
        setVisibility(onShowcase ? "showcase" : "private");
        toast({ message: res.error, tone: "error" });
        return;
      }
      toast({
        message:
          next === "showcase"
            ? "On show in your portfolio"
            : "Private again — only you can see it",
        tone: "success",
      });
    });
  }

  function pickLayout(next: AlbumLayout) {
    if (next === layout) return;
    const prev = layout;
    setLayout(next);
    startLayout(async () => {
      const res = await setAlbumLayout(albumId, next);
      if (!res.ok) {
        setLayout(prev);
        toast({ message: res.error, tone: "error" });
        return;
      }
      toast({ message: `Display set to ${next}`, tone: "success" });
    });
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={toggleVisibility}
          disabled={pendingVis}
          role="switch"
          aria-checked={onShowcase}
          className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50"
        >
          <Switch checked={onShowcase} />
          Show in portfolio
        </button>

        {hasMultipleImages ? (
          <div className="flex rounded-full border border-border p-0.5 text-xs font-medium">
            {(["slider", "grid"] as AlbumLayout[]).map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => pickLayout(opt)}
                disabled={pendingLayout}
                aria-pressed={layout === opt}
                className={`rounded-full px-3 py-1 capitalize transition-colors ${
                  layout === opt
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        ) : null}

        <button
          type="button"
          onClick={() => setEditing((v) => !v)}
          aria-expanded={editing}
          className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
        >
          <PencilIcon size={13} />
          Edit
        </button>

        <DeleteAlbumButton albumId={albumId} redirectTo={redirectOnDelete} />
      </div>

      {/* Takes its own full-width line in the parent's wrapping row. */}
      {editing ? (
        <AlbumDetailsForm
          albumId={albumId}
          initialTitle={title}
          initialDescription={description}
          onClose={() => setEditing(false)}
        />
      ) : null}
    </>
  );
}
