export type GoogleSheetFormType = 'rsvp' | 'wish';

interface SubmitPayload {
  formType: GoogleSheetFormType;
  name: string;
  attending?: string;
  message?: string;
}

// Google Apps Script web app (see code.gs) that writes to the Upeksha & Madushan sheet.
// Hard-coded on purpose so an old NEXT_PUBLIC_GOOGLE_SCRIPT_URL in .env / Vercel can't send RSVPs elsewhere.
const GOOGLE_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbx-f8RcxhHx3wh9UFsg7kZBYIRelNo9-0A523nLJnRwxJgjZF4HZg0QyGmB9nAY-5H1/exec';

export async function submitToGoogleSheets(payload: SubmitPayload): Promise<void> {
  const scriptUrl = GOOGLE_SCRIPT_URL;

  await fetch(scriptUrl, {
    method: 'POST',
    mode: 'no-cors',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8',
    },
    body: JSON.stringify({
      ...payload,
      submittedAt: new Date().toISOString(),
      source: 'wedding-site',
    }),
  });
}
