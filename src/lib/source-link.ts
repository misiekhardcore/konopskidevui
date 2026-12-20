/** A linked page, as `inline-citation` and `sources` show it. */
export type SourceLink = {
  url: string;
  title?: string;
  description?: string;
};

/** The readable host name; a malformed URL falls back to the raw string. */
export function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}
