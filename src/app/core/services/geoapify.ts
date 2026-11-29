import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';

export interface GeoSuggestion {
  label: string;
  lat: number;
  lon: number;
}

@Injectable({ providedIn: 'root' })
export class GeoapifyService {
  private key = environment.geoapifyKey;

  async autocomplete(text: string): Promise<GeoSuggestion[]> {
    if (text.trim().length < 3) return [];
    const url =
      `https://api.geoapify.com/v1/geocode/autocomplete` +
      `?text=${encodeURIComponent(text)}&limit=5&lang=fr&apiKey=${this.key}`;
    const res = await fetch(url);
    if (!res.ok) return [];
    const data = await res.json();
    return data.features.map((f: any) => ({
      label: f.properties.formatted,
      lat: f.properties.lat,
      lon: f.properties.lon,
    }));
  }

  /** Image de carte statique avec un marqueur */
  staticMapUrl(lat: number, lon: number): string {
    return (
      `https://maps.geoapify.com/v1/staticmap?style=osm-bright` +
      `&width=600&height=300&zoom=14&center=lonlat:${lon},${lat}` +
      `&marker=lonlat:${lon},${lat};color:%234f46e5;size:large` +
      `&apiKey=${this.key}`
    );
  }
}