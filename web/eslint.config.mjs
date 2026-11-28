import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const config = [
  ...nextVitals,
  ...nextTs,
  {
    ignores: [
      ".next/**", "node_modules/**", "public/**", "next-env.d.ts",
      // canvas/WebGL engines ported verbatim from the static site (assets/js/*.js)
      "src/components/home/*-engine.js",
    ],
  },
];

export default config;
