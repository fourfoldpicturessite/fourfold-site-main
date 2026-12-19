import { cache } from "react";
import {
  fetchOrNull,
  imageSize,
  imageUrl,
  originalUrl,
  pick,
  pickList,
  type SanityImageRef,
} from "@/lib/cms";
import type { FaqPhoto } from "@/lib/faq";
import {
  DEFAULT_ABOUT,
  DEFAULT_FAQ,
  DEFAULT_INQUIRE,
  DEFAULT_TESTIMONIALS,
  type AboutContent,
  type FaqContent,
  type InquireContent,
  type TestimonialsContent,
} from "@/lib/page-content";
import { DEFAULT_SITE_SETTINGS, type SiteSettings } from "@/lib/site-settings";

/* ---------------------------- Contact & footer ---------------------------- */

type SanitySiteSettings = {
  email?: string | null;
  inquiryEmail?: string | null;
  phone?: string | null;
  whatsapp?: string | null;
  basedIn?: string | null;
  timeZone?: string | null;
  bookingLine?: string | null;
  socialLinks?: { name?: string | null; url?: string | null }[] | null;
  pressLogos?:
    | (NonNullable<SanityImageRef> & {
        name?: string | null;
        scale?: number | null;
        previews?: SanityImageRef[] | null;
        previewVideoUrl?: string | null;
      })[]
    | null;
  notFound?: {
    headingTop?: string | null;
    headingItalic?: string | null;
    body?: string | null;
  } | null;
};

/** Contact details and social links from the CMS, falling back field by field. */
/** A press logo's hover preview: its photos (and film, if any), or nothing. */
function pressPreview(
  images: SanityImageRef[] | null | undefined,
  videoUrl: string | null | undefined,
) {
  const photos = (images ?? []).flatMap((image) => {
    const size = imageSize(image);
    return size
      ? [{ src: imageUrl(image, "", 900), ratio: size.height / size.width }]
      : [];
  });
  const video = videoUrl?.trim() || undefined;
  return photos.length > 0 || video ? { photos, video } : undefined;
}

export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  // Contact details, press logos and the 404 live in three CMS documents; one request reads them.
  const result = await fetchOrNull<{
    settings: SanitySiteSettings | null;
    pressLogos: SanitySiteSettings["pressLogos"];
    notFound: SanitySiteSettings["notFound"];
    coupleCount: number | null;
  }>(
    `{"settings": *[_id == "siteSettings"][0], "pressLogos": *[_id == "pressLogos"][0].logos[]{..., "previewVideoUrl": previewVideo.asset->url}, "notFound": *[_id == "notFoundPage"][0], "coupleCount": count(*[_type == "couple" && defined(slug.current)])}`,
  );
  const doc: SanitySiteSettings | null = result
    ? {
        ...result.settings,
        pressLogos: result.pressLogos,
        notFound: result.notFound,
      }
    : null;
  if (!doc) return DEFAULT_SITE_SETTINGS;
  const d = DEFAULT_SITE_SETTINGS;
  const pressLogos = (doc.pressLogos ?? []).flatMap((item) => {
    const size = imageSize(item);
    if (!size || !item.name?.trim()) return [];
    return [
      {
        name: item.name.trim(),
        src: imageUrl(item, "", 800),
        ratio: size.width / size.height,
        scale: item.scale && item.scale > 0 ? item.scale : 1,
        preview: pressPreview(item.previews, item.previewVideoUrl),
      },
    ];
  });
  const socialLinks = (doc.socialLinks ?? [])
    .filter((link) => link.name?.trim() && link.url?.trim())
    .map((link) => ({ name: link.name!.trim(), href: link.url!.trim() }));
  return {
    email: pick(doc.email, DEFAULT_SITE_SETTINGS.email),
    inquiryEmail: doc.inquiryEmail?.trim() ?? "",
    phone: pick(doc.phone, DEFAULT_SITE_SETTINGS.phone),
    whatsapp: doc.whatsapp?.trim() ?? "",
    basedIn: pick(doc.basedIn, DEFAULT_SITE_SETTINGS.basedIn),
    timeZone: pick(doc.timeZone, DEFAULT_SITE_SETTINGS.timeZone),
    // An emptied booking line hides it, so only fall back when the field was never set.
    bookingLine:
      doc.bookingLine == null
        ? DEFAULT_SITE_SETTINGS.bookingLine
        : doc.bookingLine.trim(),
    socialLinks:
      socialLinks.length > 0 ? socialLinks : DEFAULT_SITE_SETTINGS.socialLinks,
    pressLogos: pressLogos.length > 0 ? pressLogos : d.pressLogos,
    coupleCount: result?.coupleCount || d.coupleCount,
    notFound: {
      headingTop: pick(doc.notFound?.headingTop, d.notFound.headingTop),
      headingItalic: pick(
        doc.notFound?.headingItalic,
        d.notFound.headingItalic,
      ),
      body: pick(doc.notFound?.body, d.notFound.body),
    },
  };
});

/* ------------------------------ Testimonials ------------------------------ */

type SanityTestimonials = {
  headingTop?: string | null;
  headingItalic?: string | null;
  featuredQuote?: string | null;
  featuredBy?: string | null;
  testimonials?:
    | {
        name?: string | null;
        quote?: string | null;
        review?: (string | null)[] | null;
      }[]
    | null;
};

/** The testimonials page from the CMS, falling back field by field. */
export const getTestimonials = cache(async (): Promise<TestimonialsContent> => {
  const doc = await fetchOrNull<SanityTestimonials>(
    `*[_id == "testimonialsPage"][0]`,
  );
  if (!doc) return DEFAULT_TESTIMONIALS;
  const testimonials = (doc.testimonials ?? [])
    .filter((item) => item.name?.trim() && item.quote?.trim())
    .map((item) => ({
      name: item.name!.trim(),
      quote: item.quote!.trim(),
      review: pickList(item.review, [item.quote!.trim()]),
    }));
  return {
    headingTop: pick(doc.headingTop, DEFAULT_TESTIMONIALS.headingTop),
    headingItalic: pick(doc.headingItalic, DEFAULT_TESTIMONIALS.headingItalic),
    featuredQuote: pick(doc.featuredQuote, DEFAULT_TESTIMONIALS.featuredQuote),
    featuredBy: pick(doc.featuredBy, DEFAULT_TESTIMONIALS.featuredBy),
    testimonials:
      testimonials.length > 0
        ? testimonials
        : DEFAULT_TESTIMONIALS.testimonials,
  };
});

/* ------------------------- Captioned photographs -------------------------- */

type SanityCaptionedPhoto = NonNullable<SanityImageRef> & {
  couple?: string | null;
  place?: string | null;
};

/** CMS photographs with their couple, as the FAQ and inquiry panels use them (1800 wide). */
export function captionedPhotos(
  photos: SanityCaptionedPhoto[] | null | undefined,
): FaqPhoto[] {
  return (photos ?? []).flatMap((photo) => {
    const size = imageSize(photo);
    if (!size) return [];
    return [
      {
        src: imageUrl(photo, "", 1800),
        height: Math.round((1800 * size.height) / size.width),
        couple: photo.couple?.trim() || "",
        place: photo.place?.trim() || undefined,
      },
    ];
  });
}

/* ----------------------------------- FAQ ---------------------------------- */

type SanityFaq = {
  headingTop?: string | null;
  headingItalic?: string | null;
  intro?: string | null;
  groups?:
    | {
        title?: string | null;
        items?:
          | {
              question?: string | null;
              answer?: string | null;
              onInquire?: boolean | null;
            }[]
          | null;
      }[]
    | null;
  photos?: SanityCaptionedPhoto[] | null;
};

/** The FAQ page from the CMS, falling back field by field. */
export const getFaq = cache(async (): Promise<FaqContent> => {
  const doc = await fetchOrNull<SanityFaq>(`*[_id == "faqPage"][0]`);
  if (!doc) return DEFAULT_FAQ;
  const groups = (doc.groups ?? [])
    .map((group) => ({
      title: group.title?.trim() ?? "",
      items: (group.items ?? []).filter(
        (item) => item.question?.trim() && item.answer?.trim(),
      ),
    }))
    .filter((group) => group.title && group.items.length > 0);
  const photos = captionedPhotos(doc.photos);
  const clean = (item: {
    question?: string | null;
    answer?: string | null;
  }) => ({
    question: item.question!.trim(),
    answer: item.answer!.trim(),
  });
  const inquire = groups.flatMap((group) =>
    group.items.filter((item) => item.onInquire).map(clean),
  );
  return {
    headingTop: pick(doc.headingTop, DEFAULT_FAQ.headingTop),
    headingItalic: pick(doc.headingItalic, DEFAULT_FAQ.headingItalic),
    intro: pick(doc.intro, DEFAULT_FAQ.intro),
    groups:
      groups.length > 0
        ? groups.map((group) => ({
            title: group.title,
            items: group.items.map(clean),
          }))
        : DEFAULT_FAQ.groups,
    inquireQuestions:
      inquire.length > 0 ? inquire : DEFAULT_FAQ.inquireQuestions,
    // Five different couples are drawn per visit, so keep the built-in set until there are enough.
    photos: photos.length >= 5 ? photos : DEFAULT_FAQ.photos,
  };
});

/* --------------------------------- Inquire -------------------------------- */

type SanityInquire = {
  headingTop?: string | null;
  headingItalic?: string | null;
  intro?: string | null;
  foundersPhoto?: SanityImageRef;
  noteHeadingTop?: string | null;
  noteHeadingItalic?: string | null;
  noteBody?: string | null;
  signature?: string | null;
  thanksMessage?: string | null;
  photos?: SanityCaptionedPhoto[] | null;
};

/** The inquiry page from the CMS (its questions come from the FAQ), falling back field by field. */
export const getInquire = cache(async (): Promise<InquireContent> => {
  const [doc, faq] = await Promise.all([
    fetchOrNull<SanityInquire>(`*[_id == "inquirePage"][0]`),
    getFaq(),
  ]);
  const d = DEFAULT_INQUIRE;
  const photos = captionedPhotos(doc?.photos);
  return {
    headingTop: pick(doc?.headingTop, d.headingTop),
    headingItalic: pick(doc?.headingItalic, d.headingItalic),
    intro: pick(doc?.intro, d.intro),
    foundersPhoto: imageUrl(doc?.foundersPhoto, d.foundersPhoto, 1600),
    noteHeadingTop: pick(doc?.noteHeadingTop, d.noteHeadingTop),
    noteHeadingItalic: pick(doc?.noteHeadingItalic, d.noteHeadingItalic),
    noteBody: pick(doc?.noteBody, d.noteBody),
    signature: pick(doc?.signature, d.signature),
    thanksMessage: pick(doc?.thanksMessage, d.thanksMessage),
    // Eight photographs from different couples are drawn per visit.
    photos: photos.length >= 8 ? photos : d.photos,
    questions: faq.inquireQuestions,
  };
});

/* ---------------------------------- About --------------------------------- */

type SanityAbout = {
  foundersPhoto?: SanityImageRef;
  namesVertical?: string | null;
  story?: (string | null)[] | null;
  signature?: string | null;
  ambassadorLine?: string | null;
  ambassadorLogo?: SanityImageRef;
  recognitionCover?: SanityImageRef;
  recognitionLabel?: string | null;
  recognitionHeading?: string | null;
  recognitionLead?: string | null;
  recognitionQuote?: string | null;
  awardLabel?: string | null;
  awardTitle?: string | null;
  awardBody?: string | null;
  awards?:
    | {
        from?: string | null;
        title?: string | null;
        year?: string | null;
        badge?: SanityImageRef;
        href?: string | null;
      }[]
    | null;
  statement?: string | null;
  statementBy?: string | null;
  coverStories?:
    | {
        name?: string | null;
        publication?: string | null;
        issue?: string | null;
        videoUrl?: string | null;
        poster?: SanityImageRef;
        film?: string | null;
        blurb?: string | null;
        credits?: { role?: string | null; who?: string | null }[] | null;
        photos?:
          (NonNullable<SanityImageRef> & { alt?: string | null })[] | null;
        photosCredit?: string | null;
      }[]
    | null;
  pressIntro?: string | null;
  press?: (NonNullable<SanityImageRef> & { name?: string | null })[] | null;
  articles?:
    | {
        publication?: string | null;
        note?: string | null;
        date?: string | null;
        headline?: string | null;
        href?: string | null;
      }[]
    | null;
};

/** "vogue.in" from "https://www.vogue.in/...". */
function siteOf(href: string) {
  try {
    return new URL(href).hostname.replace(/^www\./, "");
  } catch {
    return href;
  }
}

/** The about page from the CMS, falling back field by field. */
export const getAbout = cache(async (): Promise<AboutContent> => {
  const doc = await fetchOrNull<SanityAbout>(
    `*[_id == "aboutPage"][0]{..., coverStories[]{..., "videoUrl": video.asset->url}}`,
  );
  const d = DEFAULT_ABOUT;
  if (!doc) return d;
  const coverStories = (doc.coverStories ?? []).flatMap((story) =>
    story.name?.trim() && story.videoUrl
      ? [
          {
            name: story.name.trim(),
            publication: story.publication?.trim() ?? "",
            issue: story.issue?.trim() ?? "",
            video: story.videoUrl,
            poster: imageUrl(story.poster, "", 1200) || undefined,
            film: story.film?.trim() ?? "",
            blurb: story.blurb?.trim() || undefined,
            photos: (story.photos ?? []).flatMap((photo, photoIndex) =>
              photo.asset
                ? [
                    {
                      src: imageUrl(photo, "", 1800),
                      alt:
                        photo.alt?.trim() ||
                        `${story.name?.trim()}, photograph ${photoIndex + 1}`,
                    },
                  ]
                : [],
            ),
            photosCredit: story.photosCredit?.trim() || undefined,
            credits: (story.credits ?? []).flatMap((credit) =>
              credit.role?.trim() && credit.who?.trim()
                ? [[credit.role.trim(), credit.who.trim()] as const]
                : [],
            ),
          },
        ]
      : [],
  );
  const awards = (doc.awards ?? []).flatMap((award) =>
    award.from?.trim() && award.title?.trim()
      ? [
          {
            from: award.from.trim(),
            title: award.title.trim(),
            year: award.year?.trim() || undefined,
            badge: originalUrl(award.badge) || undefined,
            href: award.href?.trim() || undefined,
          },
        ]
      : [],
  );
  const press = (doc.press ?? []).flatMap((feature) =>
    feature.asset && feature.name?.trim()
      ? [{ name: feature.name.trim(), src: imageUrl(feature, "", 1400) }]
      : [],
  );
  const articles = (doc.articles ?? []).flatMap((article) =>
    article.headline?.trim() && article.href?.trim()
      ? [
          {
            publication: article.publication?.trim() ?? "",
            note: article.note?.trim() || undefined,
            date: article.date?.trim() ?? "",
            headline: article.headline.trim(),
            href: article.href.trim(),
            site: siteOf(article.href.trim()),
          },
        ]
      : [],
  );
  return {
    foundersPhoto: imageUrl(doc.foundersPhoto, d.foundersPhoto),
    namesVertical: pick(doc.namesVertical, d.namesVertical),
    story: pickList(doc.story, d.story),
    signature: pick(doc.signature, d.signature),
    // An empty line in the CMS is a deliberate "hide"; only a missing field falls back.
    ambassadorLine:
      doc.ambassadorLine === undefined || doc.ambassadorLine === null
        ? d.ambassadorLine
        : doc.ambassadorLine.trim(),
    ambassadorLogo: originalUrl(doc.ambassadorLogo) || d.ambassadorLogo,
    recognitionCover: imageUrl(doc.recognitionCover, d.recognitionCover),
    recognitionLabel: pick(doc.recognitionLabel, d.recognitionLabel),
    recognitionHeading: pick(doc.recognitionHeading, d.recognitionHeading),
    recognitionLead: pick(doc.recognitionLead, d.recognitionLead),
    recognitionQuote: pick(doc.recognitionQuote, d.recognitionQuote),
    awardLabel: pick(doc.awardLabel, d.awardLabel),
    awardTitle: pick(doc.awardTitle, d.awardTitle),
    awardBody: pick(doc.awardBody, d.awardBody),
    awards: awards.length > 0 ? awards : d.awards,
    statement: pick(doc.statement, d.statement),
    statementBy: pick(doc.statementBy, d.statementBy),
    coverStories: coverStories.length > 0 ? coverStories : d.coverStories,
    pressIntro: pick(doc.pressIntro, d.pressIntro),
    press: press.length > 0 ? press : d.press,
    articles: articles.length > 0 ? articles : d.articles,
  };
});
