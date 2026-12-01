/// <reference types="node" />
import test from "node:test";
import assert from "node:assert/strict";
import { createPageHeader } from "./createPageHeader.js";
import { createFakeReact } from "../testing/fakeReact.js";

test("createPageHeader renders title and optional back control", () => {
  const ReactLike = createFakeReact();
  const PageHeader = createPageHeader(ReactLike);
  let backed = false;

  const element = PageHeader({
    title: "Billing",
    subtitle: "Wallet",
    onBack: () => {
      backed = true;
    },
    backLabel: "Back",
  });

  assert.equal(element.type, "div");
  assert.equal(element.props.className, "page-header");
  const left = element.children[0] as { children: Array<{ type: string; props?: { onClick?: () => void } }> };
  assert.equal(left.children[0].type, "button");
  left.children[0].props?.onClick?.();
  assert.equal(backed, true);
});
