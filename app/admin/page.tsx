'use client';

import { useEffect, useMemo, useState } from 'react';
import { Copy, Link as LinkIcon, MessageSquareText, Sparkles, Check, Send } from 'lucide-react';
import {
  WEDDING,
  GUEST_PREFIXES,
  type GuestPrefix,
  formatDisplayName,
  invitationLink,
  invitationMessage,
} from '@/lib/wedding';

type Generated = { prefix: GuestPrefix; name: string; displayName: string; link: string; message: string };

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return;
  } catch {
    // Fallback for non-secure contexts (e.g. opening the admin page over LAN http)
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
  }
}

/** Turn a typed phone number into wa.me format (country code, digits only). '' = none, null = invalid. */
function normalizeWhatsAppNumber(input: string): string | null {
  let d = input.replace(/[^\d+]/g, '');
  if (!d) return '';
  if (d.startsWith('+')) d = d.slice(1);
  else if (d.startsWith('00')) d = d.slice(2);
  else if (d.startsWith('0')) d = '94' + d.slice(1); // Sri Lankan local format 07X XXX XXXX
  else if (d.length === 9) d = '94' + d; // 7X XXX XXXX without the leading 0
  d = d.replace(/\D/g, '');
  return d.length >= 10 && d.length <= 15 ? d : null;
}

function whatsAppUrl(message: string, number: string) {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export default function AdminPage() {
  const [prefix, setPrefix] = useState<GuestPrefix>('Mr.');
  const [name, setName] = useState('');
  const [generated, setGenerated] = useState<Generated | null>(null);
  const [toast, setToast] = useState('');
  const [phone, setPhone] = useState('');
  const waNumber = normalizeWhatsAppNumber(phone);

  const [origin, setOrigin] = useState('');
  useEffect(() => setOrigin(window.location.origin), []);

  const displayName = useMemo(() => formatDisplayName(prefix, name), [prefix, name]);
  // Live full-message preview, updated as the prefix / name change.
  const previewMessage = useMemo(
    () => (displayName && origin ? invitationMessage(displayName, invitationLink(origin, displayName)) : ''),
    [displayName, origin]
  );
  // If the inputs change after generating, the shown link no longer matches them.
  const isStale = !!generated && (generated.prefix !== prefix || generated.name !== name.trim());
  const canCopy = !!generated && !isStale;

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 1800);
    return () => clearTimeout(t);
  }, [toast]);

  const generate = () => {
    if (!displayName) return;
    const link = invitationLink(window.location.origin, displayName);
    setGenerated({ prefix, name: name.trim(), displayName, link, message: invitationMessage(displayName, link) });
  };

  const copy = async (text: string, label: string) => {
    await copyText(text);
    setToast(label);
  };

  return (
    <div className="min-h-screen bg-[#EEEAE6] text-[#3A0A17]">
      <div className="mx-auto max-w-5xl px-5 py-12 md:py-16">
        <header className="mb-10 text-center">
          <img src="/monogram-um.png" alt="" className="mx-auto mb-4 h-20 w-20 object-contain" />
          <h1 className="font-serif text-3xl md:text-4xl font-semibold text-[#5C0A1E]">Invitation Link Generator</h1>
          <p className="mt-2 text-sm text-[#7A5560]">
            {WEDDING.brideName} &amp; {WEDDING.groomName} · personalized links and WhatsApp messages
          </p>
        </header>

        <div className="grid gap-6 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          {/* Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              generate();
            }}
            className="h-fit rounded-2xl border border-[#E6CFD6] bg-white p-6 shadow-sm"
          >
            <label htmlFor="prefix" className="mb-2 block text-xs font-bold uppercase tracking-widest text-[#6E2140]">
              Select Prefix
            </label>
            <select
              id="prefix"
              value={prefix}
              onChange={(e) => setPrefix(e.target.value as GuestPrefix)}
              className="mb-5 w-full cursor-pointer rounded-xl border border-[#E6CFD6] bg-[#FBF7F8] px-4 py-3 outline-none focus:border-[#8A0A2A]"
            >
              {GUEST_PREFIXES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>

            <label htmlFor="guest" className="mb-2 block text-xs font-bold uppercase tracking-widest text-[#6E2140]">
              Guest Name
            </label>
            <input
              id="guest"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Sanjaya"
              autoComplete="off"
              className="mb-3 w-full rounded-xl border border-[#E6CFD6] bg-[#FBF7F8] px-4 py-3 outline-none placeholder:text-[#B79AA3] focus:border-[#8A0A2A]"
            />
            <p className="mb-5 min-h-5 text-sm text-[#7A5560]">
              {displayName ? (
                <>
                  Shown as: <span className="font-semibold text-[#5C0A1E]">{displayName}</span>
                </>
              ) : (
                'Enter a name to preview'
              )}
            </p>

            <label htmlFor="phone" className="mb-2 block text-xs font-bold uppercase tracking-widest text-[#6E2140]">
              WhatsApp Number <span className="font-normal normal-case tracking-normal text-[#7A5560]">(optional)</span>
            </label>
            <input
              id="phone"
              type="tel"
              inputMode="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. 077 123 4567"
              autoComplete="off"
              className="mb-2 w-full rounded-xl border border-[#E6CFD6] bg-[#FBF7F8] px-4 py-3 outline-none placeholder:text-[#B79AA3] focus:border-[#8A0A2A]"
            />
            <p className={`mb-6 min-h-5 text-xs ${waNumber === null ? 'text-[#8A0A2A]' : 'text-[#7A5560]'}`}>
              {waNumber === null
                ? 'This number looks incomplete — check it, or leave it empty to choose the contact in WhatsApp.'
                : waNumber
                  ? `Opens a chat with +${waNumber}`
                  : 'Leave empty to choose the contact inside WhatsApp.'}
            </p>

            <button
              type="submit"
              disabled={!displayName}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#8A0A2A] px-6 py-3.5 font-semibold text-white transition hover:bg-[#6E2140] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Sparkles className="h-4 w-4" />
              Generate Link
            </button>
          </form>

          {/* Result */}
          <section className="rounded-2xl border border-[#E6CFD6] bg-white p-6 shadow-sm">
            <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#6E2140]">
              <LinkIcon className="h-4 w-4" /> Generated Link
            </div>
            <div className="mb-1 min-h-12 break-all rounded-xl border border-[#E6CFD6] bg-[#FBF7F8] px-4 py-3 font-mono text-sm">
              {generated ? (
                <a href={generated.link} target="_blank" rel="noreferrer" className="text-[#8A0A2A] underline-offset-2 hover:underline">
                  {generated.link}
                </a>
              ) : (
                <span className="text-[#B79AA3]">Click “Generate Link” to create the link</span>
              )}
            </div>
            <p className="mb-5 min-h-5 text-xs text-[#8A0A2A]">
              {isStale && 'Prefix or name changed — click Generate Link again to update.'}
            </p>

            <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#6E2140]">
              <MessageSquareText className="h-4 w-4" /> Message Preview
            </div>
            <pre className="mb-6 max-h-[22rem] overflow-auto whitespace-pre-wrap rounded-xl border border-[#E6CFD6] bg-[#FBF7F8] px-4 py-3 font-sans text-sm leading-relaxed">
              {previewMessage || <span className="text-[#B79AA3]">The full personalized message will appear here as you type.</span>}
            </pre>

            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                disabled={!canCopy}
                onClick={() => generated && copy(generated.link, 'Link copied!')}
                className="flex items-center justify-center gap-2 rounded-xl border border-[#8A0A2A]/40 px-5 py-3 font-semibold text-[#8A0A2A] transition hover:bg-[#8A0A2A]/5 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Copy className="h-4 w-4" /> Copy Link Only
              </button>
              <button
                type="button"
                disabled={!canCopy}
                onClick={() => generated && copy(generated.message, 'Message copied!')}
                className="flex items-center justify-center gap-2 rounded-xl bg-[#6E2140] px-5 py-3 font-semibold text-white transition hover:bg-[#5C0A1E] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Copy className="h-4 w-4" /> Copy Full Message
              </button>
            </div>

            {canCopy && generated && waNumber !== null ? (
              <a
                href={whatsAppUrl(generated.message, waNumber)}
                target="_blank"
                rel="noreferrer"
                onClick={() => setToast('Opening WhatsApp…')}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-5 py-3.5 font-semibold text-white transition hover:bg-[#1EBE5A]"
              >
                <Send className="h-4 w-4" /> Share Full Message on WhatsApp
              </a>
            ) : (
              <button
                type="button"
                disabled
                className="mt-3 flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-[#25D366] px-5 py-3.5 font-semibold text-white opacity-40"
              >
                <Send className="h-4 w-4" /> Share Full Message on WhatsApp
              </button>
            )}
          </section>
        </div>
      </div>

      {/* Toast */}
      <div
        role="status"
        aria-live="polite"
        className={`fixed bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#3A0A17] px-5 py-2.5 text-sm text-white shadow-lg transition-all duration-300 ${
          toast ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0'
        }`}
      >
        <Check className="h-4 w-4" /> {toast}
      </div>
    </div>
  );
}
