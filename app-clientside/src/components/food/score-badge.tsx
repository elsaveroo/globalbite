import { flavorStyle, cn } from "@/lib/utils";

export function FlavorPill({
  tag,
  active,
  onClick,
  size = "sm",
}: {
  tag: string;
  active?: boolean;
  onClick?: () => void;
  size?: "sm" | "md";
}) {
  const s = flavorStyle(tag);
  const interactive = !!onClick;
  const Comp = interactive ? "button" : "span";
  return (
    <Comp
      onClick={onClick}
      type={interactive ? "button" : undefined}
      aria-pressed={interactive ? active : undefined}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full font-medium ring-1 transition-all",
        size === "sm" ? "px-2.5 py-1 text-xs" : "px-3.5 py-2 text-sm",
        active ? "bg-ink text-white ring-ink" : cn(s.bg, s.text, s.ring),
        interactive && "active:scale-95 hover:shadow-soft",
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", active ? "bg-saffron" : s.dot)} />
      {tag}
    </Comp>
  );
}
