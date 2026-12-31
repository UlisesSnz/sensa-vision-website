"use client";

/**
 * This configuration is used to for the Sanity Studio that’s mounted on the `/app/studio/[[...tool]]/page.tsx` route
 */

import { visionTool } from "@sanity/vision";
import { codeInput } from "@sanity/code-input";
import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { presentationTool } from "sanity/presentation";
import { documentInternationalization } from "@sanity/document-internationalization";

// Go to https://www.sanity.io/docs/api-versioning to learn how API versioning works
import { apiVersion, dataset, projectId } from "./sanity/env";
import { schema } from "./sanity/schema";
import { resolve } from "@/sanity/presentation/resolve";
import { structure } from "./sanity/structure";
import { SANITY_LANGUAGES, TRANSLATED_SCHEMA_TYPES } from "./sanity/i18n";

export default defineConfig({
  basePath: "/studio",
  projectId,
  dataset,
  auth: {
    loginMethod: "token",
  },
  document: {
    // Keep new editorial comments visible if Studio is rolled back to v6.
    comments: { legacy: true },
  },
  // Add and edit the content schema in the './sanity/schema' folder
  schema,
  plugins: [
    codeInput(),
    documentInternationalization({
      supportedLanguages: SANITY_LANGUAGES,
      schemaTypes: [...TRANSLATED_SCHEMA_TYPES],
      languageField: "language",
      allowCreateMetaDoc: true,
    }),
    structureTool({ structure }),
    presentationTool({
      previewUrl: {
        previewMode: {
          enable: "/api/draft-mode/enable",
        },
      },
      resolve,
    }),
    // Vision is a tool that lets you query your content with GROQ in the studio
    // https://www.sanity.io/docs/the-vision-plugin
    visionTool({ defaultApiVersion: apiVersion }),
  ],
});
