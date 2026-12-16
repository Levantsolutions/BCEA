/**
 * Renders schema.org JSON-LD safely (escapes `<` to prevent script injection).
 * See node_modules/next/dist/docs/app/guides/json-ld.md
 */
export function JsonLd({ data }: { data: Record<string, unknown> | Record<string, unknown>[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
