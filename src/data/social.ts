export type SocialId = "facebook" | "tiktok" | "whatsapp";

export interface SocialLink {
  id: SocialId;
  label: string;
  handle: string;
  href: string;
}

/**
 * Official Info Hub Zimbabwe social channels. Single source of truth for the
 * footer, contact page and structured data (`sameAs`).
 *
 * WhatsApp uses click-to-chat with the international number in `wa.me` format
 * (no `+`, spaces or leading zero).
 */
export const SOCIAL_LINKS: SocialLink[] = [
  {
    id: "facebook",
    label: "Facebook",
    handle: "Info Hub Zim",
    href: "https://www.facebook.com/p/Info-Hub-Zim-61557726527414/",
  },
  {
    id: "tiktok",
    label: "TikTok",
    handle: "@infohubzim",
    href: "https://www.tiktok.com/@infohubzim",
  },
  {
    id: "whatsapp",
    label: "WhatsApp",
    handle: "+263 71 444 8210",
    href: "https://wa.me/263714448210",
  },
];

export const WHATSAPP_LINK =
  SOCIAL_LINKS.find((link) => link.id === "whatsapp")?.href ?? "https://wa.me/263714448210";
