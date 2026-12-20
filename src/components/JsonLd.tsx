/**
 * Structured data for search engines and AI assistants: a machine-readable
 * note in the page saying who this site belongs to or what a film is. It is
 * invisible to visitors. "<" is escaped so no text in the data can ever
 * break out of the script tag.
 */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
