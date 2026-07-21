"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth/auth-context";

export function AuthAwareLink({
  authedHref,
  guestHref,
  className,
  children,
  ...rest
}: {
  authedHref: string;
  guestHref: string;
  className?: string;
  children: React.ReactNode;
} & Omit<React.ComponentProps<typeof Link>, "href">) {
  const { isAuthenticated, isLoading } = useAuth();
  const href = !isLoading && isAuthenticated ? authedHref : guestHref;

  return (
    <Link href={href} className={className} {...rest}>
      {children}
    </Link>
  );
}