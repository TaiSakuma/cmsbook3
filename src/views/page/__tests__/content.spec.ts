import { describe, expect, it, vi } from "vitest";
import { defineComponent, shallowRef } from "vue";
import { createMemoryHistory, createRouter } from "vue-router";
import { flushPromises, mount } from "@vue/test-utils";
import { injectionKey } from "@/utils/config/key";
import { useContent } from "../content";

vi.mock("axios", () => ({
  default: {
    get: async () => ({
      data: "[PDF](paper.pdf)\n\n![Figure](plot.png)",
    }),
  },
}));

describe("useContent()", () => {
  it.each([
    ["/foo/bar", "/foo/bar/"],
    ["/foo/bar/", "/foo/bar/", "/"],
    ["/foo/bar/index.md", "/foo/bar/"],
    ["/foo/bar/sub/page.md?mode=test#part", "/foo/bar/sub/"],
    ["/foo/part%201", "/foo/part%201/"],
  ])(
    "resolves links and images at %s",
    async (path, directory, suffix = "") => {
      const page = defineComponent({
        setup: () => useContent(),
        template: '<div v-html="content"></div>',
      });
      const router = createRouter({
        history: createMemoryHistory(),
        routes: [{ path: "/:chapter/:section/:page*", component: page }],
      });
      await router.push(path);
      const base = "https://example.org/book";
      const wrapper = mount(page, {
        global: {
          plugins: [router],
          provide: {
            [injectionKey]: shallowRef({
              cmsbookUrl: base + suffix,
              indexFilename: "index.md",
            }),
          },
        },
      });
      try {
        await flushPromises();
        expect(wrapper.get("a").attributes("href")).toBe(
          base + directory + "paper.pdf",
        );
        expect(wrapper.get("img").attributes("src")).toBe(
          base + directory + "plot.png",
        );
      } finally {
        wrapper.unmount();
      }
    },
  );
});
