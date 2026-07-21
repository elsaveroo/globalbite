"use client";

import Image from "next/image";
import { useState } from "react";
import { UtensilsCrossed } from "lucide-react";
import { cn } from "@/lib/utils";

export function DishImage({
  src,
  alt,
  name,
  category,
  sizes,
  priority,
  className,
}: {
  src?: string | null;
  alt: string;
  name: string;
  category?: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return <FallbackArt name={name} category={category} />;
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      className={className}
      onError={() => setFailed(true)}
    />
  );
}

const GRADIENTS = [
  "from-[#FF8A65] via-[#FF5A36] to-[#E03E1C]",     // sunset coral
  "from-[#34B3B0] via-[#0E7C7B] to-[#0A5B5A]",     // lagoon
  "from-[#FFC75F] via-[#FFB627] to-[#E89C0E]",     // golden sun
  "from-[#F2789F] via-[#D84A77] to-[#B53560]",     // dragonfruit
  "from-[#5AA9D6] via-[#1A6E96] to-[#125070]",     // deep sea
];

export function FallbackArt({ name, category }: { name: string; category?: string }) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  const gradient = GRADIENTS[hash % GRADIENTS.length];

  return (
    <div
      aria-hidden
      className={cn(
        "relative flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br text-white",
        gradient,
      )}
    >
      <span className="grid h-12 w-12 place-items-center rounded-full bg-white/20 backdrop-blur-sm">
        <UtensilsCrossed className="h-6 w-6" />
      </span>
      <span className="px-4 text-center font-display text-xl font-semibold drop-shadow-sm">
        {name}
      </span>
      {category && (
        <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-medium backdrop-blur-sm">
          {category}
        </span>
      )}
    </div>
  );
}