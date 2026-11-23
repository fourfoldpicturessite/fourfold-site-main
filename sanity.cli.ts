import { defineCliConfig } from "sanity/cli";
import { dataset, projectId } from "./src/sanity/env";

export default defineCliConfig({
  api: {
    projectId: projectId || "placeholder",
    dataset,
  },
  studioHost: "fourfold",
});
