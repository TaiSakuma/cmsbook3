import { computed } from "vue";
import { useRoute } from "vue-router";

import { useConfig } from "@/utils/config";

import { useMarkdownSource } from "./markdown-source";
import { useParse } from "./parse";

export function useContent() {
  const { config } = useConfig();
  const route = useRoute();
  const pathToCurrentDir = computed(() => {
    // A section without a page uses its index. Keep the encoded section path.
    const path = route.path.replace(/\/$/, "");
    const directory = route.params.page?.length
      ? path.slice(0, path.lastIndexOf("/"))
      : path;
    return config.value.cmsbookUrl.replace(/\/$/, "") + directory + "/";
  });
  const { md } = useMarkdownSource();

  const { content } = useParse(md, pathToCurrentDir);

  return { content };
}
