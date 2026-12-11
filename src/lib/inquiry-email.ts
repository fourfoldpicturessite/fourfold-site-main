import { SITE_NAME, SITE_SHORT_NAME } from "@/lib/constants";
import { INQUIRY_FIELDS } from "@/lib/inquiry";
import { colors } from "@/lib/theme";

const INK = colors.ink;
const MUTED = colors.muted;
const MIST = colors.mist;
const PAPER = colors.paper;

/**
 * The live site's address, which serves the fonts and feather to mail clients. Localhost can't be
 * reached from an inbox, so until the site is live the email falls back to standard fonts.
 */
function siteOrigin() {
  const site = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  return site?.startsWith("https://") ? site : null;
}

/** The site's own type: Abril Fatface wordmark, Futura small caps, Silk Serif for the words. */
const FONT = {
  brand: `'Abril Fatface', Didot, 'Bodoni 72', Georgia, serif`,
  caps: `'FF Futura', Futura, 'Century Gothic', 'Helvetica Neue', Arial, sans-serif`,
  serif: `'FF Serif', Georgia, 'Times New Roman', serif`,
} as const;

/** Form chapters — same grouping as the inquire page. */
const CHAPTERS: {
  title: string;
  fields: readonly (typeof INQUIRY_FIELDS)[number][0][];
}[] = [
  {
    title: "About you",
    fields: ["name", "email", "phone", "location", "role"],
  },
  {
    title: "Your celebration",
    fields: ["eventType", "dateFrom", "dateTo", "venue", "coverage"],
  },
  {
    title: "Your story",
    fields: ["heardFrom", "instagram", "message"],
  },
];

const LABELS = Object.fromEntries(INQUIRY_FIELDS) as Record<
  (typeof INQUIRY_FIELDS)[number][0],
  string
>;

function escapeHtml(text: string) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function fieldBlock(label: string, value: string) {
  return `
    <tr>
      <td style="padding:20px 0 0;border-top:1px solid rgba(10,10,10,0.15)">
        <p style="margin:0 0 10px;font-family:${FONT.caps};font-size:10px;line-height:1;font-weight:500;letter-spacing:0.22em;text-transform:uppercase;color:rgba(10,10,10,0.45)">${escapeHtml(label)}</p>
        <p style="margin:0;font-family:${FONT.serif};font-size:19px;line-height:1.45;color:${INK};white-space:pre-wrap">${escapeHtml(value)}</p>
      </td>
    </tr>`;
}

function fontFaceCss(origin: string | null) {
  if (!origin) return "";
  return `
    @font-face {
      font-family: 'FF Futura';
      src: url('${origin}/fonts/futura/futura-medium.ttf') format('truetype');
      font-weight: 500;
      font-style: normal;
    }
    @font-face {
      font-family: 'FF Serif';
      src: url('${origin}/fonts/silk-serif/silk-serif-regular.woff2') format('woff2');
      font-weight: 400;
      font-style: normal;
    }
    @font-face {
      font-family: 'FF Serif';
      src: url('${origin}/fonts/silk-serif/silk-serif-italic.woff2') format('woff2');
      font-weight: 400;
      font-style: italic;
    }
  `;
}

/**
 * The email the studio receives for each inquiry, dressed like the site: the Fourfold wordmark
 * with its feather, the inquiry page's headline, then the couple's answers chapter by chapter.
 * Apple Mail and iOS show the site's fonts; Gmail falls back to close standard ones.
 */
export function buildInquiryEmailHtml(
  values: Record<(typeof INQUIRY_FIELDS)[number][0], string>,
) {
  const origin = siteOrigin();
  const chapters = CHAPTERS.map((chapter) => {
    const rows = chapter.fields
      .filter((name) => values[name])
      .map((name) => fieldBlock(LABELS[name], values[name]))
      .join("");
    if (!rows) return "";
    return `
      <tr>
        <td style="padding:40px 0 4px">
          <p style="margin:0;font-family:${FONT.serif};font-size:26px;line-height:1.1;color:${INK}">${chapter.title.replace(/^(\S+) (.*)$/, '$1 <em style="font-style:italic">$2</em>')}</p>
        </td>
      </tr>
      ${rows}`;
  }).join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>New inquiry</title>
  <!--[if mso]><style>body,table,td{font-family:Arial,sans-serif!important}</style><![endif]-->
  <link href="https://fonts.googleapis.com/css2?family=Abril+Fatface&display=swap" rel="stylesheet" />
  <style type="text/css">${fontFaceCss(origin)}</style>
</head>
<body style="margin:0;padding:0;background:${MIST};color:${INK};-webkit-font-smoothing:antialiased">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0">
    New inquiry from ${escapeHtml(values.name || "a couple")} · ${escapeHtml(SITE_NAME)}
  </div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:${MIST};padding:40px 16px">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:${PAPER};padding:48px 36px 40px">
          <tr>
            <td align="center" style="padding:0 0 44px">
              <table role="presentation" cellspacing="0" cellpadding="0" align="center"><tr><td style="position:relative">
                ${origin ? `<img src="${origin}/images/brand/feather-ink.png" width="34" alt="" style="display:block;margin:0 0 -10px auto;opacity:0.9" />` : ""}
                <p style="margin:0;font-family:${FONT.brand};font-size:34px;line-height:1;letter-spacing:0.01em;color:${INK}">${escapeHtml(SITE_SHORT_NAME)}</p>
                <p style="margin:6px 0 0;text-align:center;font-family:${FONT.caps};font-size:9px;line-height:1;font-weight:500;letter-spacing:0.4em;text-transform:uppercase;color:${INK}">Pictures</p>
              </td></tr></table>
            </td>
          </tr>

          <tr>
            <td>
              <p style="margin:0 0 20px;font-family:${FONT.caps};font-size:10px;line-height:1;font-weight:500;letter-spacing:0.24em;text-transform:uppercase;color:rgba(10,10,10,0.45)">
                New inquiry
              </p>
              <h1 style="margin:0;font-family:${FONT.serif};font-size:48px;line-height:1.05;font-weight:400;color:${INK}">
                ${escapeHtml(values.name || "A couple")}
                <span style="display:block;padding-top:0.08em;font-style:italic">wrote in.</span>
              </h1>
              <p style="margin:24px 0 0;font-family:${FONT.serif};font-size:19px;line-height:1.45;color:rgba(10,10,10,0.7)">
                Every wedding we photograph begins with a conversation. Here is how theirs begins.
              </p>
              ${
                values.email
                  ? `<p style="margin:32px 0 0"><a href="mailto:${escapeHtml(values.email)}" style="display:inline-block;padding:14px 22px;background:${INK};color:${PAPER};text-decoration:none;font-family:${FONT.caps};font-size:10px;line-height:1;font-weight:500;letter-spacing:0.24em;text-transform:uppercase">Write back to them &rarr;</a></p>`
                  : ""
              }
            </td>
          </tr>

          ${chapters}

          <tr>
            <td style="padding:40px 0 0;border-top:1px solid rgba(10,10,10,0.15)">
              <p style="margin:0;font-family:${FONT.caps};font-size:10px;line-height:1.7;font-weight:500;letter-spacing:0.2em;text-transform:uppercase;color:${MUTED}">
                Sent from the inquiry form on ${escapeHtml(SITE_NAME)}. Replying to this email writes straight back to ${escapeHtml(values.name || "the couple")}.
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
