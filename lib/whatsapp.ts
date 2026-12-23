import type { Product, ProductVariant } from "@/types/catalog";
import { formatINR } from "./utils";

// Build 11 / Matel Group WhatsApp Inquiry Number
export const WHATSAPP_NUMBER = "918530478239";

export function buildProductWhatsAppUrl(params: {
  product: Product;
  brandName: string;
  variant?: ProductVariant;
  quantity?: number;
  storeName?: string;
  customQuestion?: string;
}): string {
  const { product, brandName, variant, quantity = 1, storeName, customQuestion } = params;

  const lines = [
    `Hello Build 11 (Matel Group) Team,`,
    `I would like to inquire about:`,
    ``,
    `*Product:* ${product.name}`,
    `*Brand:* ${brandName}`,
  ];

  if (variant) {
    lines.push(`*Size / SKU:* ${variant.sku}`);
    if (variant.code) lines.push(`*Catalogue Code:* ${variant.code}`);
    if (variant.finish) lines.push(`*Finish:* ${variant.finish}`);
    if (variant.packing) lines.push(`*Packing:* ${variant.packing}`);
    lines.push(
      `*Catalogue MRP:* ${
        variant.mrp !== null ? formatINR(variant.mrp) : "As Per Requirement"
      }${variant.mrpNote ? ` (${variant.mrpNote})` : ""}`
    );
  }

  lines.push(`*Quantity Needed:* ${quantity}`);
  if (storeName) lines.push(`*Preferred Store:* ${storeName}`);
  if (customQuestion?.trim()) {
    lines.push(``, `*Question:* ${customQuestion.trim()}`);
  } else {
    lines.push(``, `Please share availability, best retail/dealer pricing, and delivery details.`);
  }

  const text = encodeURIComponent(lines.join("\n"));
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${text}`;
}

export function buildGeneralWhatsAppUrl(message?: string): string {
  const text = encodeURIComponent(
    message ||
      "Hello Build 11 (Matel Group) Team, I am looking for hardware/building products for my home project. Please assist me."
  );
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${text}`;
}
