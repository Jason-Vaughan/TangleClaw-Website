interface JsonLdProps {
  data: Record<string, unknown>;
}

/**
 * Render an XSS-safe `<script type="application/ld+json">` tag by escaping `<`
 * characters as `\u003c` so user/content strings can never break out of the script element.
 *
 * @param {JsonLdProps} props - Structured data object.
 */
export default function JsonLd({ data }: JsonLdProps) {
  const safeJson = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJson }} />;
}
