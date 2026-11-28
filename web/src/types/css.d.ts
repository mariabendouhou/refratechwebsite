import "react";

/* Allow CSS custom properties in inline styles (style={{ "--reveal-delay": "80ms" }}). */
declare module "react" {
  interface CSSProperties {
    [key: `--${string}`]: string | number | undefined;
  }
}
