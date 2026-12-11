import type { SchemaTypeDefinition } from "sanity";
import { aboutPage } from "./aboutPage";
import { couple } from "./couple";
import { faqPage } from "./faqPage";
import { inquirePage } from "./inquirePage";
import { notFoundPage } from "./notFoundPage";
import { pressLogos } from "./pressLogos";
import { siteSettings } from "./siteSettings";
import { testimonialsPage } from "./testimonialsPage";

export const schemaTypes: SchemaTypeDefinition[] = [
  couple,
  aboutPage,
  inquirePage,
  testimonialsPage,
  faqPage,
  notFoundPage,
  siteSettings,
  pressLogos,
];
