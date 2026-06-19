export type Currency = "NGN" | "USD" | "GBP";

export interface Price {
  NGN: number;
  USD: number;
  GBP: number;
}

export type WarrantyCategory =
  | "controller"
  | "stand"
  | "hdmi"
  | "charging-cable"
  | "charging-dock"
  | "game"
  | "power";

export interface AccessoryOption {
  label: string;
  values: string[];
}

export interface Product {
  id: string;
  name: string;
  description: string;
  image: string;
  price: Price;
  category: WarrantyCategory;
  options?: AccessoryOption[];
  features?: string[];
}

export interface Game {
  id: string;
  name: string;
  genre: string;
  image: string;
  disc: Price;
  digital: Price;
}

const img = (q: string, seed: number) =>
  `https://images.unsplash.com/photo-${q}?auto=format&fit=crop&w=800&q=80&sig=${seed}`;

export const accessories: Product[] = [
  {
    id: "dualsense",
    name: "PS5 DualSense Wireless Controller",
    description:
      "Official PlayStation 5 DualSense controller with haptic feedback, adaptive triggers, and built-in microphone.",
    image: "https://images.unsplash.com/photo-1606318313846-f2a4f4e7d6f3?auto=format&fit=crop&w=900&q=80",
    price: { NGN: 48000, USD: 30, GBP: 24 },
    category: "controller",
    features: ["Haptic feedback", "Adaptive triggers", "Built-in microphone"],
    options: [{ label: "Color", values: ["White", "Midnight Black", "Cosmic Red", "Blue"] }],
  },
  {
    id: "dualsense-edge",
    name: "PS5 DualSense Edge Controller",
    description: "Professional gaming controller with adjustable triggers and custom profiles.",
    image: "https://images.unsplash.com/photo-1592840496694-26d035b52b48?auto=format&fit=crop&w=900&q=80",
    price: { NGN: 180000, USD: 115, GBP: 90 },
    category: "controller",
    features: ["Adjustable triggers", "Custom profiles", "Pro-grade build"],
  },
  {
    id: "usb-c-cable",
    name: "USB-C Charging Cable for Controllers",
    description: "High-speed USB-C cable for fast charging your DualSense controllers.",
    image: "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=900&q=80",
    price: { NGN: 8500, USD: 6, GBP: 5 },
    category: "charging-cable",
    options: [{ label: "Length", values: ["1m", "2m", "3m"] }],
  },
  {
    id: "charging-dock",
    name: "PS5 Charging Dock",
    description: "Dual charging dock with LED indicators for two DualSense controllers.",
    image: "https://images.unsplash.com/photo-1605901309584-818e25960a8f?auto=format&fit=crop&w=900&q=80",
    price: { NGN: 25000, USD: 16, GBP: 13 },
    category: "charging-dock",
    features: ["Dual charging", "LED charging indicators"],
  },
  {
    id: "power-adapter",
    name: "PS5 Power Adapter / Replacement Power Cable",
    description: "Replacement power cable compatible with PlayStation 5 consoles.",
    image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=900&q=80",
    price: { NGN: 12000, USD: 8, GBP: 6 },
    category: "power",
  },
  {
    id: "hdmi-cable",
    name: "HDMI 2.1 Ultra High-Speed Cable",
    description: "4K 120Hz, 8K compatible HDMI 2.1 cable with HDR support.",
    image: "https://images.unsplash.com/photo-1601944179066-29786cb9d32a?auto=format&fit=crop&w=900&q=80",
    price: { NGN: 15000, USD: 10, GBP: 8 },
    category: "hdmi",
    features: ["4K 120Hz", "8K Compatible", "HDR Support"],
    options: [{ label: "Length", values: ["1m", "2m", "3m"] }],
  },
  {
    id: "vertical-stand",
    name: "Vertical Console Stand",
    description: "Vertical stand with cooling vents for stable PS5 mounting.",
    image: "https://images.unsplash.com/photo-1607853202273-797f1c22a38e?auto=format&fit=crop&w=900&q=80",
    price: { NGN: 22000, USD: 14, GBP: 11 },
    category: "stand",
    features: ["Cooling vents", "Stable mounting"],
  },
  {
    id: "horizontal-stand",
    name: "Horizontal Console Stand",
    description: "Sleek horizontal stand for your PS5 with anti-slip pads.",
    image: "https://images.unsplash.com/photo-1622297845775-5ff3fef71d13?auto=format&fit=crop&w=900&q=80",
    price: { NGN: 18000, USD: 12, GBP: 9 },
    category: "stand",
  },
];

export const games: Game[] = [
  {
    id: "fc26",
    name: "EA Sports FC 26",
    genre: "Football",
    image: "https://images.unsplash.com/photo-1551958219-acbc608c6377?auto=format&fit=crop&w=900&q=80",
    disc: { NGN: 95000, USD: 60, GBP: 48 },
    digital: { NGN: 88000, USD: 55, GBP: 44 },
  },
  {
    id: "efootball26",
    name: "eFootball 2026 Premium Edition",
    genre: "Football",
    image: "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=900&q=80",
    disc: { NGN: 75000, USD: 47, GBP: 38 },
    digital: { NGN: 68000, USD: 43, GBP: 34 },
  },
  {
    id: "nba2k26",
    name: "NBA 2K26",
    genre: "Basketball",
    image: "https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=900&q=80",
    disc: { NGN: 95000, USD: 60, GBP: 48 },
    digital: { NGN: 88000, USD: 55, GBP: 44 },
  },
  {
    id: "gt7",
    name: "Gran Turismo 7",
    genre: "Racing",
    image: "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=900&q=80",
    disc: { NGN: 82000, USD: 52, GBP: 41 },
    digital: { NGN: 78000, USD: 49, GBP: 39 },
  },
  {
    id: "cod",
    name: "Call of Duty",
    genre: "Action",
    image: "https://images.unsplash.com/photo-1552820728-8b83bb6b773f?auto=format&fit=crop&w=900&q=80",
    disc: { NGN: 95000, USD: 60, GBP: 48 },
    digital: { NGN: 88000, USD: 55, GBP: 44 },
  },
  {
    id: "spiderman2",
    name: "Marvel Spider-Man 2",
    genre: "Action",
    image: "https://images.unsplash.com/photo-1635805737707-575885ab0820?auto=format&fit=crop&w=900&q=80",
    disc: { NGN: 90000, USD: 57, GBP: 45 },
    digital: { NGN: 84000, USD: 53, GBP: 42 },
  },
  {
    id: "gow-ragnarok",
    name: "God of War Ragnarok",
    genre: "Action",
    image: "https://images.unsplash.com/photo-1616249807402-9c39c2c98e90?auto=format&fit=crop&w=900&q=80",
    disc: { NGN: 88000, USD: 55, GBP: 44 },
    digital: { NGN: 82000, USD: 52, GBP: 41 },
  },
];

export const warrantyByCategory: Record<
  WarrantyCategory,
  { months: number; coverage: string[] }
> = {
  controller: { months: 24, coverage: ["Manufacturing defects", "Trigger faults", "Button faults"] },
  stand: { months: 12, coverage: ["Manufacturing defects"] },
  hdmi: { months: 12, coverage: ["Connectivity issues"] },
  "charging-cable": { months: 12, coverage: ["Manufacturing defects"] },
  "charging-dock": { months: 24, coverage: ["Charging failures", "Electrical faults"] },
  game: { months: 1, coverage: ["Damaged physical discs", "Download activation issues"] },
  power: { months: 12, coverage: ["Manufacturing defects"] },
};
