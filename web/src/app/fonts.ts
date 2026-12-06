import { IBM_Plex_Mono, IBM_Plex_Sans_Arabic, Inter, Space_Grotesk } from "next/font/google";

/* Same families/weights as the static site's Google Fonts link; exposed as CSS
   variables consumed by --font-head / --font-body / --font-ar in tokens.css. */
export const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--nf-inter", display: "swap" });
export const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], weight: ["500", "600"], variable: "--nf-space-grotesk", display: "swap" });
export const plexArabic = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], weight: ["400", "500", "600"], variable: "--nf-plex-arabic", display: "swap" });
/** Figures only (stats, chart axis, step numbers): reads like a plant instrument display. */
export const plexMono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--nf-plex-mono", display: "swap" });
