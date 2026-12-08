// Single source of truth for this invitation's couple + guest-name helpers.

export const WEDDING = {
  brideName: 'Upeksha',
  groomName: 'Madushan',
} as const;

export const GUEST_PREFIXES = ['Mr.', 'Mrs.', 'Miss', 'Mr. & Mrs.', 'Family', 'Dear'] as const;
export type GuestPrefix = (typeof GUEST_PREFIXES)[number];

const clean = (s: string) => s.replace(/\s+/g, ' ').trim();

/** Combine prefix + name into the name shown to the guest. "Dear" adds nothing here. */
export function formatDisplayName(prefix: GuestPrefix, rawName: string): string {
  const name = clean(rawName);
  if (!name) return '';
  switch (prefix) {
    case 'Family':
      return `${name} and Family`;
    case 'Dear':
      return name.replace(/^dear\s+/i, '');
    default:
      return `${prefix} ${name}`;
  }
}

/** "Dear {displayName} ❤️" without ever producing "Dear Dear …". */
export function greetingFor(displayName: string): string {
  const name = clean(displayName).replace(/^dear\s+/i, '');
  return `Dear ${name} ❤️`;
}

export function invitationLink(baseUrl: string, displayName: string): string {
  return `${baseUrl.replace(/\/+$/, '')}/${encodeURIComponent(clean(displayName))}`;
}

export function invitationMessage(displayName: string, link: string): string {
  return `${greetingFor(displayName)}

With joyful hearts, we warmly invite you to celebrate one of the most special days of our lives as we begin our journey together.

Please view our wedding invitation and all the event details through the link below 🌐:

${link}

Your presence would truly mean the world to us, and we would be honored to celebrate this beautiful moment together.

With love,
❤️ ${WEDDING.groomName} & ${WEDDING.brideName}`;
}

/** Decode a guest name from a URL path segment; tolerant of already-decoded or malformed input. */
export function decodeGuestSegment(segment: string | undefined | null): string {
  if (!segment) return '';
  let value = segment;
  try {
    value = decodeURIComponent(segment);
  } catch {
    /* keep raw */
  }
  return clean(value).slice(0, 80);
}
