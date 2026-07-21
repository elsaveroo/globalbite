"use client";

import { FLAVOR_TAGS } from "@/lib/utils";
import type { FlavorTag } from "@/lib/types";
import { FlavorPill } from "./score-badge";

export function TagSelector({
  selected,
  onChange,
  min = 3,
  tags = FLAVOR_TAGS,
}: {
  selected: FlavorTag[];
  onChange: (tags: FlavorTag[]) => void;
  min?: number;
  tags?: FlavorTag[];
}) {
  const toggle = (tag: FlavorTag) =>
    onChange(
      selected.includes(tag) ? selected.filter((t) => t !== tag) : [...selected, tag],
    );

  const remaining = Math.max(0, min - selected.length);

  return (
    <div>
      <div role="group" aria-label="Choose your flavor preferences" className="flex flex-wrap gap-2.5">
        {tags.map((tag) => (
          <FlavorPill key={tag} tag={tag} size="md" active={selected.includes(tag)} onClick={() => toggle(tag)} />
        ))}
      </div>
      <p className="mt-4 text-sm" aria-live="polite">
        {remaining > 0 ? (
          <span className="text-muted">
            Pick <strong className="text-ink">{remaining}</strong> more (minimum {min}).
          </span>
        ) : (
          <span className="font-medium text-basil">✓ {selected.length} flavors selected — your taste profile is ready.</span>
        )}
      </p>
    </div>
  );
}
