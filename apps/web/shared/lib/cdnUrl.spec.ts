import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { cdnUrl } from "./cdnUrl.ts";

describe("cdnUrl", () => {
  const previous = process.env.NEXT_PUBLIC_CDNURL;

  afterEach(() => {
    if (previous === undefined) {
      delete process.env.NEXT_PUBLIC_CDNURL;
    } else {
      process.env.NEXT_PUBLIC_CDNURL = previous;
    }
  });

  it("joins with one slash however the two sides are written", () => {
    for (const base of ["http://cdn.test", "http://cdn.test/"]) {
      process.env.NEXT_PUBLIC_CDNURL = base;
      assert.equal(cdnUrl("a/b.png"), "http://cdn.test/a/b.png");
      assert.equal(cdnUrl("/a/b.png"), "http://cdn.test/a/b.png");
    }
  });

  it("returns null when the CDN is not configured", () => {
    delete process.env.NEXT_PUBLIC_CDNURL;
    assert.equal(cdnUrl("a.png"), null);
  });
});
