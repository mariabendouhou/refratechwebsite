/* Legal pages (cookie policy, privacy notice) (was styles/pages/legal.css): a readable single column of text.
   The text rules sit on the column as descendant variants, as the old ones did
   (.legal__body h2 / p / a), so they keep outranking the class on each element. */
export const LEGAL = "py-section bg-surface";
export const BODY =
  "w-full mx-auto px-gutter max-w-[860px] rtl:[font-family:var(--font-ar)] " +
  "[&_h2]:mt-12 [&_h2]:mb-3 [&_h2]:font-heading [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:tracking-[-0.01em] [&_h2]:text-text " +
  "[&_h2]:before:inline-block [&_h2]:before:size-[10px] [&_h2]:before:me-3 [&_h2]:before:bg-red [&_h2]:before:rounded-[2px] [&_h2]:before:align-[0.12em] " +
  "[&_p]:mb-4 [&_p]:leading-body [&_p]:text-text " +
  "[&_a:not(.btn)]:text-red-deep [&_a:not(.btn)]:underline [&_a:not(.btn)]:underline-offset-[3px]";
export const UPDATED = "text-sm text-text-muted";
