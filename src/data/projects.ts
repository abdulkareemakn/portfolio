import type { ImageMetadata } from "astro";
import ayakPreview from "../assets/projects/ayak-preview.png";
import cursusPreview from "../assets/projects/cursus.png";

export type Project = {
  name: string;
  tagline: string;
  summary: string;
  description: string;
  href: string;
  image: ImageMetadata;
  alt: string;
};

export const projects: Project[] = [
  {
    name: "Ayak",
    tagline: "Edge-native ecommerce for handmade jewelry",
    summary:
      "Cloudflare Workers + D1 + R2 powering storefront, checkout, and order workflows.",
    description:
      "Storefront, checkout, and order workflows running on Cloudflare Workers, with D1 holding the data and R2 serving product media.",
    href: "https://ayak.abdulkareem.me",
    image: ayakPreview,
    alt: "Ayak storefront dashboard preview",
  },
  {
    name: "Cursus",
    tagline: "Keep your academic life in order",
    summary:
      "TanStack Start + React on Cloudflare Workers, with D1 powering timetable sync, attendance, and grade tracking.",
    description:
      "Timetable sync, attendance, and grade tracking in one place, built with TanStack Start and React on Cloudflare Workers.",
    href: "https://getcursus.cc",
    image: cursusPreview,
    alt: "Cursus timetable dashboard preview",
  },
];
