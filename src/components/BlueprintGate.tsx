import { useEffect, useRef, useState } from "react";

/* ==========================================================================
   Blueprint email gate (Task A) — the soft capture in front of the Card 02
   PDF download (/work/healthcare-ai-blueprint, BlueprintCaseStudy.tsx).

   Flow: button -> inline form (Name + Email) -> POST to Web3Forms -> success
   copy + the PDF download fires automatically. No route change, no overlay,
   no backend: Web3Forms mails the submission straight to Rafiq's inbox.

   Web3Forms notes:
   - The access key is PUBLIC by design (it only routes mail to the owning
     address; it is documented as safe in client code).
   - `botcheck` is Web3Forms' honeypot: it must be present, empty, and hidden
     from humans. Bots fill it and Web3Forms silently drops those submissions.
   - No `message` field is sent, and no hCaptcha is wired in.

   Styling uses only existing tokens (oatmeal / oatmeal-deep / ink / teal /
   teal-deep / sage, Spectral via font-display, Hanken as the body default) so
   the gate reads as native to the case-study page. Verified at 375px.
   ========================================================================== */

const WEB3FORMS_ENDPOINT = "https://api.web3forms.com/submit";
const ACCESS_KEY = "16bd7836-8585-462c-a6c6-134b8d03ff60";
const SUBJECT = "New Blueprint download — rafiqworks.in";

// The exact file the old direct-download button served.
const PDF_PATH = "/assets/blueprint.pdf";
const PDF_FILENAME = "Blueprint.pdf";

// Deliberately permissive: catches the real typos (missing @, missing dot,
// trailing spaces) without rejecting valid-but-unusual addresses.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type Status = "idle" | "form" | "sending" | "success" | "error";

// Shared input treatment: oatmeal fill on the oatmeal-deep mat, ink text, a
// soft ink hairline that resolves to teal on focus. Overrides the browser
// default entirely (appearance-none + explicit ring).
const inputClass =
  "w-full appearance-none rounded-xl border border-ink/15 bg-oatmeal px-4 py-3 text-base text-ink " +
  "placeholder:text-ink/40 outline-none transition-colors duration-200 " +
  "focus:border-teal focus:ring-2 focus:ring-teal/30";

const labelClass =
  "block text-xs font-bold uppercase tracking-[0.18em] text-teal-deep";

function triggerDownload() {
  const a = document.createElement("a");
  a.href = PDF_PATH;
  a.download = PDF_FILENAME;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

export default function BlueprintGate() {
  const [status, setStatus] = useState<Status>("idle");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [emailTouched, setEmailTouched] = useState(false);
  const nameRef = useRef<HTMLInputElement | null>(null);

  // Move focus into the form when it opens, so keyboard readers land on the
  // first field rather than back at the top of the page.
  useEffect(() => {
    if (status === "form") nameRef.current?.focus();
  }, [status]);

  const nameValid = name.trim().length > 0;
  const emailValid = EMAIL_RE.test(email.trim());
  const canSubmit = nameValid && emailValid && status !== "sending";
  // Only nag once they have actually typed something and left the field.
  const showEmailHint = emailTouched && email.trim().length > 0 && !emailValid;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!canSubmit) return;
    setStatus("sending");

    const form = e.currentTarget;
    // Read `.checked`, NOT `.value` — an UNCHECKED checkbox still reports
    // value "on", which would mark every real submission as a bot and make
    // Web3Forms silently drop it. Only a filled-in (checked) honeypot is a bot.
    const botcheck = (form.elements.namedItem("botcheck") as HTMLInputElement | null)?.checked
      ? "on"
      : "";

    try {
      const res = await fetch(WEB3FORMS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: ACCESS_KEY,
          subject: SUBJECT,
          name: name.trim(),
          email: email.trim(),
          botcheck,
        }),
      });
      const data = (await res.json()) as { success?: boolean };
      if (!res.ok || !data.success) throw new Error("web3forms rejected the submission");
      setStatus("success");
      triggerDownload();
    } catch {
      setStatus("error");
    }
  }

  /* ---- Initial state: the original button, label and styling unchanged ---- */
  if (status === "idle") {
    return (
      <div className="pt-2">
        <button
          type="button"
          onClick={() => setStatus("form")}
          className="group inline-flex items-center justify-center gap-2 rounded-full bg-teal px-8 py-4 text-base font-semibold text-oatmeal shadow-lift transition-transform duration-300 hover:-translate-y-0.5"
        >
          Download the full blueprint (PDF)
          <span className="transition-transform duration-300 group-hover:translate-y-0.5">
            &darr;
          </span>
        </button>
      </div>
    );
  }

  /* ---- Success: confirmation copy + the manual fallback link ---- */
  if (status === "success") {
    return (
      <div className="pt-2">
        <div className="rounded-2xl border border-ink/10 bg-oatmeal-deep p-6 sm:p-7">
          <p className="font-display text-xl font-bold leading-tight text-ink sm:text-2xl">
            Thanks. Your download is starting.
          </p>
          <p className="mt-3 text-base leading-relaxed text-ink/70">
            If it doesn&rsquo;t start,{" "}
            <a
              href={PDF_PATH}
              download={PDF_FILENAME}
              className="font-semibold text-teal-deep underline underline-offset-4 transition-colors hover:text-ink"
            >
              click here
            </a>{" "}
            to get the PDF.
          </p>
        </div>
      </div>
    );
  }

  /* ---- Form (also the sending + error states) ---- */
  const sending = status === "sending";

  return (
    <div className="pt-2">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-2xl border border-ink/10 bg-oatmeal-deep p-6 sm:p-7"
      >
        <p className="font-display text-xl font-bold leading-tight text-ink sm:text-2xl">
          Almost there.
        </p>
        <p className="mt-2 text-base leading-relaxed text-ink/70">
          Fill in your details and the download starts.
        </p>

        {/* Honeypot: present, empty, and unreachable for humans. Web3Forms
            drops any submission that arrives with this filled. */}
        <input
          type="checkbox"
          name="botcheck"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="hidden"
        />

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass} htmlFor="bp-name">
              Name
            </label>
            <input
              id="bp-name"
              ref={nameRef}
              name="name"
              type="text"
              required
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={sending}
              placeholder="Your name"
              className={`mt-2 ${inputClass}`}
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="bp-email">
              Email
            </label>
            <input
              id="bp-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={() => setEmailTouched(true)}
              disabled={sending}
              placeholder="you@email.com"
              aria-invalid={showEmailHint || undefined}
              aria-describedby={showEmailHint ? "bp-email-hint" : undefined}
              className={`mt-2 ${inputClass} ${showEmailHint ? "border-brown" : ""}`}
            />
            {showEmailHint && (
              <p id="bp-email-hint" className="mt-2 text-sm text-brown">
                That email doesn&rsquo;t look complete yet.
              </p>
            )}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-4">
          <button
            type="submit"
            disabled={!canSubmit}
            // Fixed min-width so the label swap to "Sending..." cannot shift the row.
            className="group inline-flex min-w-[13.5rem] items-center justify-center gap-2 rounded-full bg-teal px-8 py-4 text-base font-semibold text-oatmeal shadow-lift transition-all duration-300 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0"
          >
            {sending ? (
              "Sending..."
            ) : (
              <>
                Get the blueprint
                <span className="transition-transform duration-300 group-hover:translate-x-1">
                  &rarr;
                </span>
              </>
            )}
          </button>
        </div>

        {status === "error" && (
          <p role="alert" className="mt-4 text-base text-brown">
            Something went wrong. Please try again.
          </p>
        )}
      </form>
    </div>
  );
}
