import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const config = [
  ...nextVitals,
  ...nextTs,
  {
    ignores: [
      ".next/**", "node_modules/**", "public/**", "next-env.d.ts",
      // local builds used by scripts/visual-check (baseline copy + reports)
      ".visual-baseline/**", ".visual-check/**",
      // canvas/WebGL engines ported verbatim from the static site (assets/js/*.js)
      "src/components/home/*-engine.js",
      // carbon calculator kit test, kept as delivered (CommonJS, run with plain node)
      "tests/carbon/test.js",
    ],
  },
];

export default config;
