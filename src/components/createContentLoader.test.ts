/// <reference types="node" />
import test from "node:test";
import assert from "node:assert/strict";
import { createContentLoader } from "./createContentLoader.js";
import { createFakeReact } from "../testing/fakeReact.js";

test("createContentLoader returns children when not loading", () => {
  const ReactLike = createFakeReact();
  const ContentLoader = createContentLoader(ReactLike);
  const child = ReactLike.createElement("span", null, "ready");
  const element = ContentLoader({ loading: false, children: child });
  assert.equal(element, child);
});

test("createContentLoader shows overlay when loading", () => {
  const ReactLike = createFakeReact();
  const ContentLoader = createContentLoader(ReactLike);
  const element = ContentLoader({
    loading: true,
    message: "Loading billing...",
    children: ReactLike.createElement("span", null, "hidden"),
  });
  assert.equal(element.type, "div");
  assert.equal(element.props.className, "content-loader-wrapper");
});
