"use client";

import { useQuery } from "@tanstack/react-query";
import { Globe2, MapPin } from "lucide-react";
import { getCities, getCountries } from "@/lib/api/services";
import { cn } from "@/lib/utils";

export function DestinationSelector({
  country,
  city,
  onCountry,
  onCity,
}: {
  country: string;
  city: string;
  onCountry: (c: string) => void;
  onCity: (c: string) => void;
}) {
  const countries = useQuery({ queryKey: ["countries"], queryFn: getCountries });

  const cities = useQuery({
    queryKey: ["cities", country],
    queryFn: () => getCities(country),
    enabled: !!country,
  });

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <label className="block">
        <span className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-ink">
          <Globe2 className="h-4 w-4 text-basil" /> Country
        </span>
        <select
          value={country}
          onChange={(e) => {
            onCountry(e.target.value);
            onCity("");
          }}
          disabled={countries.isLoading}
          className="field appearance-none"
        >
          <option value="">{countries.isLoading ? "Loading countries…" : "Choose a country"}</option>
          {countries.data?.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </label>

      <label className={cn("block", !country && "opacity-60")}>
        <span className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-ink">
          <MapPin className="h-4 w-4 text-basil" /> City
        </span>
        <select
          value={city}
          onChange={(e) => onCity(e.target.value)}
          disabled={!country || cities.isLoading}
          className="field appearance-none"
        >
          <option value="">
            {!country ? "Choose a country first" : cities.isLoading ? "Loading cities…" : "Choose a city"}
          </option>
          {cities.data?.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </label>
    </div>
  );
}
