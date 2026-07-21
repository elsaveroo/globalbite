export type Country = string;
export type City = string;

export type FlavorTag =
  | "spicy" | "savory" | "sweet" | "sour" | "bitter" | "tangy" | "umami"
  | "mild" | "creamy" | "crispy" | "rich" | "soft" | "buttery" | "smoky"
  | "earthy" | "fragrant" | "herbal" | "nutty" | "bold" | "warming"
  | "refreshing" | "fresh" | "fruity";

export interface Merchant {
  merchant_name: string;
  merchant_address?: string;
  merchant_avg_rating?: number | string; 
  merchant_review_count?: number | string;
  price_min?: number | string;            
  price_max?: number | string;          
  opening_time?: string;                 
  closing_time?: string;                  
  city_name?: string;
  country_name?: string;
  image_url?: string;
}

export interface Menu {
  id?: string;
  menu_name: string;
  menu_category: string;
  menu_description?: string;
  menu_image_url?: string;
  menu_avg_rating?: number;
  menu_review_count?: number;
  flavor_tags?: FlavorTag[];
  price_range?: string;
  city_name: string;
  country_name: string;
  currency_code?: string;
  currency_symbol?: string;
  tag_match_score?: number;
  similarity_score?: number;
  popularity_score?: number;
  final_score?: number;
  merchant?: Merchant;
}

export type RecommendationMode = "by-tags" | "cross-city" | "top";

export interface MenuDetail extends Menu {
  merchants?: Merchant[];
  total_merchants?: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface ByTagsParams {
  tags: FlavorTag[];
  country?: string;
  city?: string;
  limit?: number;
}

export interface CrossCityParams {
  favorites: string[];
  country?: string;
  city?: string;
  limit?: number;
}

export interface TopParams {
  country?: string;
  city?: string;
  limit?: number;
}