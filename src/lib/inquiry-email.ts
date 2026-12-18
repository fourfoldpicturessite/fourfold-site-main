import { SITE_NAME } from "@/lib/constants";
import { EMAIL_LOGO_PNG_BASE64 } from "@/lib/email-logo";
import { DATES_UNDECIDED, INQUIRY_FIELDS } from "@/lib/inquiry";
import { colors } from "@/lib/theme";

type InquiryValues = Record<(typeof INQUIRY_FIELDS)[number][0], string>;

const INK = colors.ink;
const MIST = colors.mist;
const PAPER = colors.paper;
const SOFT = "rgba(10,10,10,0.55)";
const FAINT = "rgba(10,10,10,0.42)";
const RULE = "rgba(10,10,10,0.12)";

/** The wordmark travels inside the email (cid:), so it shows in every inbox without hosting. */
const LOGO_CID = "fourfold-logo";
export const INQUIRY_EMAIL_ATTACHMENTS = [
  {
    filename: "fourfold-pictures.png",
    content: EMAIL_LOGO_PNG_BASE64,
    content_id: LOGO_CID,
  },
];

/**
 * Gmail ignores web fonts, so every family ends in a close standard one: Georgia for the words,
 * Futura or Helvetica for the small caps. Apple Mail shows the site's own Silk Serif when the
 * live site can serve it.
 */
const FONT = {
  caps: `'FF Futura', Futura, 'Century Gothic', 'Helvetica Neue', Helvetica, Arial, sans-serif`,
  serif: `'FF Serif', Georgia, 'Times New Roman', serif`,
} as const;

function siteOrigin() {
  const site = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  return site?.startsWith("https://") ? site : null;
}

function escapeHtml(text: string) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** "2027-03-14" → { day: 14, month: "March", year: 2027 }; anything else is left as written. */
function parseDay(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  return { year: +match[1], month: MONTHS[+match[2] - 1], day: +match[3] };
}

/** "14 – 16 March 2027", "28 March – 2 April 2027", or "Still deciding". */
export function formatDates(from: string, to: string) {
  if (!from) return "";
  if (from === DATES_UNDECIDED) return DATES_UNDECIDED;
  const a = parseDay(from);
  const b = to ? parseDay(to) : null;
  if (!a) return [from, to].filter(Boolean).join(" – ");
  if (!b || to === from) return `${a.day} ${a.month} ${a.year}`;
  if (a.year !== b.year)
    return `${a.day} ${a.month} ${a.year} – ${b.day} ${b.month} ${b.year}`;
  if (a.month !== b.month)
    return `${a.day} ${a.month} – ${b.day} ${b.month} ${b.year}`;
  return `${a.day} – ${b.day} ${a.month} ${a.year}`;
}

function whatsappLink(phone: string) {
  const digits = phone.replace(/\D/g, "");
  return digits.length >= 8 ? `https://wa.me/${digits}` : null;
}

function instagramLink(handle: string) {
  const trimmed = handle.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  const name = trimmed.replace(/^@/, "").replace(/^(www\.)?instagram\.com\//i, "").replace(/\/$/, "");
  return /^[\w.]+$/.test(name) ? `https://instagram.com/${name}` : null;
}

const capsStyle = (size = 10, color = FAINT) =>
  `font-family:${FONT.caps};font-size:${size}px;line-height:1.4;font-weight:500;letter-spacing:0.22em;text-transform:uppercase;color:${color}`;

/** One cell of the at-a-glance grid at the top. */
function fact(label: string, value: string) {
  return `
    <td valign="top" width="50%" style="padding:18px 12px 18px 0;border-top:1px solid ${RULE}">
      <p style="margin:0 0 8px;${capsStyle(9)}">${escapeHtml(label)}</p>
      <p style="margin:0;font-family:${FONT.serif};font-size:18px;line-height:1.35;color:${INK}">${escapeHtml(value)}</p>
    </td>`;
}

/** A label-and-answer row in the details list; `html` is already safe. */
function detailRow(label: string, html: string) {
  return `
    <tr>
      <td valign="top" width="34%" style="padding:14px 12px 14px 0;border-top:1px solid ${RULE}">
        <p style="margin:0;${capsStyle(9)}">${escapeHtml(label)}</p>
      </td>
      <td valign="top" style="padding:12px 0;border-top:1px solid ${RULE}">
        <p style="margin:0;font-family:${FONT.serif};font-size:16px;line-height:1.45;color:${INK}">${html}</p>
      </td>
    </tr>`;
}

function link(href: string, text: string) {
  return `<a href="${escapeHtml(href)}" style="color:${INK};text-decoration:underline;text-decoration-color:${RULE};text-underline-offset:3px">${escapeHtml(text)}</a>`;
}

function button(href: string, text: string, solid: boolean) {
  const look = solid
    ? `background:${INK};color:${PAPER};border:1px solid ${INK}`
    : `background:${PAPER};color:${INK};border:1px solid ${INK}`;
  return `<a href="${escapeHtml(href)}" style="display:inline-block;padding:14px 22px;${look};text-decoration:none;${capsStyle(10, solid ? PAPER : INK)}">${escapeHtml(text)}</a>`;
}

function fontFaceCss(origin: string | null) {
  if (!origin) return "";
  return `
    @font-face { font-family: 'FF Futura'; src: url('${origin}/fonts/futura/futura-medium.ttf') format('truetype'); font-weight: 500; }
    @font-face { font-family: 'FF Serif'; src: url('${origin}/fonts/silk-serif/silk-serif-regular.woff2') format('woff2'); font-weight: 400; font-style: normal; }
    @font-face { font-family: 'FF Serif'; src: url('${origin}/fonts/silk-serif/silk-serif-italic.woff2') format('woff2'); font-weight: 400; font-style: italic; }`;
}

/**
 * The email the studio receives for each inquiry: the wordmark, who wrote in, the wedding at a
 * glance, one-tap ways to answer, their story, then the rest of their details. Built with tables
 * and inline styles so it holds together in Gmail, Apple Mail and Outlook, on phones too.
 */
export function buildInquiryEmailHtml(values: InquiryValues) {
  const origin = siteOrigin();
  const name = values.name || "A couple";
  const received = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(new Date());

  const dates = formatDates(values.dateFrom, values.dateTo);
  const facts = [
    ["Celebration", values.eventType],
    ["Dates", dates],
    ["Venue & city", values.venue],
    ["Coverage", values.coverage],
  ].filter(([, value]) => value) as [string, string][];
  const factRows: string[] = [];
  for (let i = 0; i < facts.length; i += 2) {
    const pair = facts.slice(i, i + 2);
    factRows.push(
      `<tr>${pair.map(([label, value]) => fact(label, value)).join("")}${pair.length === 1 ? `<td width="50%" style="border-top:1px solid ${RULE}"></td>` : ""}</tr>`,
    );
  }

  const whatsapp = values.phone ? whatsappLink(values.phone) : null;
  const instagram = values.instagram ? instagramLink(values.instagram) : null;
  const buttons = [
    values.email
      ? button(
          `mailto:${values.email}?subject=${encodeURIComponent(`Your ${values.eventType ? values.eventType.toLowerCase() : "inquiry"} · ${SITE_NAME}`)}`,
          "Reply by email",
          true,
        )
      : "",
    whatsapp ? button(whatsapp, "WhatsApp", false) : "",
  ].filter(Boolean);

  const details = [
    values.email ? detailRow("Email", link(`mailto:${values.email}`, values.email)) : "",
    values.phone
      ? detailRow("Phone", whatsapp ? link(whatsapp, values.phone) : escapeHtml(values.phone))
      : "",
    values.instagram
      ? detailRow("Instagram", instagram ? link(instagram, values.instagram) : escapeHtml(values.instagram))
      : "",
    values.location ? detailRow("Lives in", escapeHtml(values.location)) : "",
    values.role ? detailRow("Writing as", escapeHtml(values.role)) : "",
    values.heardFrom ? detailRow("Found us via", escapeHtml(values.heardFrom)) : "",
  ].join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <meta name="color-scheme" content="light only" />
  <meta name="supported-color-schemes" content="light only" />
  <title>New inquiry</title>
  <!--[if mso]><style>body,table,td,p,a{font-family:Georgia,serif!important}</style><![endif]-->
  <style type="text/css">
    ${fontFaceCss(origin)}
    @media (max-width: 520px) {
      .card { padding: 36px 22px 32px !important; }
      .headline { font-size: 38px !important; }
      .fact { display: block !important; width: 100% !important; }
      .btn { display: block !important; padding: 0 0 10px !important; }
      .btn a { display: block !important; text-align: center !important; }
    }
  </style>
</head>
<body style="margin:0;padding:0;background:${MIST};color:${INK};-webkit-font-smoothing:antialiased">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">
    ${escapeHtml([values.eventType, dates, values.venue].filter(Boolean).join(" · ") || `New inquiry from ${name}`)}&#8199;&#65279;&#847;&#8199;&#65279;&#847;
  </div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:${MIST}">
    <tr>
      <td align="center" style="padding:36px 14px">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" class="card" style="max-width:580px;background:${PAPER};padding:48px 44px 40px">
          <tr>
            <td align="center" style="padding:0 0 40px">
              <img src="cid:${LOGO_CID}" width="150" height="63" alt="${escapeHtml(SITE_NAME)}" style="display:block;width:150px;height:auto;border:0;outline:none" />
            </td>
          </tr>

          <tr>
            <td>
              <p style="margin:0 0 18px;${capsStyle(10)}">New inquiry &nbsp;·&nbsp; ${escapeHtml(received)}</p>
              <h1 class="headline" style="margin:0;font-family:${FONT.serif};font-size:46px;line-height:1.06;font-weight:400;color:${INK}">
                ${escapeHtml(name)}<br /><em style="font-style:italic;color:${SOFT}">wrote in.</em>
              </h1>
            </td>
          </tr>

          ${
            factRows.length
              ? `<tr><td style="padding:34px 0 0">
                  <table role="presentation" width="100%" cellspacing="0" cellpadding="0">${factRows.join("").replaceAll('<td valign="top" width="50%"', '<td class="fact" valign="top" width="50%"')}</table>
                </td></tr>`
              : ""
          }

          ${
            buttons.length
              ? `<tr><td style="padding:26px 0 0">
                  <table role="presentation" cellspacing="0" cellpadding="0"><tr>
                    ${buttons.map((b) => `<td class="btn" style="padding:0 10px 0 0">${b}</td>`).join("")}
                  </tr></table>
                </td></tr>`
              : ""
          }

          ${
            values.message
              ? `<tr><td style="padding:44px 0 0">
                  <p style="margin:0 0 16px;${capsStyle(10)}">Their story</p>
                  <p style="margin:0;padding:2px 0 2px 20px;border-left:2px solid ${INK};font-family:${FONT.serif};font-size:19px;line-height:1.55;font-style:italic;color:${INK};white-space:pre-wrap">${escapeHtml(values.message)}</p>
                </td></tr>`
              : ""
          }

          ${
            details
              ? `<tr><td style="padding:44px 0 0">
                  <p style="margin:0 0 6px;${capsStyle(10)}">Their details</p>
                  <table role="presentation" width="100%" cellspacing="0" cellpadding="0">${details}</table>
                </td></tr>`
              : ""
          }
        </table>

        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:580px">
          <tr>
            <td align="center" style="padding:22px 20px 0">
              <p style="margin:0;font-family:${FONT.serif};font-size:13px;line-height:1.6;color:${SOFT}">
                Sent from the inquiry form on ${escapeHtml(SITE_NAME)}.<br />Press reply to write straight back to ${escapeHtml(name)}.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
