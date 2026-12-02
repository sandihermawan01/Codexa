import { describe, expect, it } from "vitest";
import { parseLinkHeader } from "@/services/github/client/parseLinkHeader";

describe("parseLinkHeader", () => {
  it("parsing header dengan next dan last", () => {
    const header =
      '<https://api.github.com/repos/o/r/commits?page=2>; rel="next", <https://api.github.com/repos/o/r/commits?page=5>; rel="last"';

    expect(parseLinkHeader(header)).toEqual({
      next: "https://api.github.com/repos/o/r/commits?page=2",
      last: "https://api.github.com/repos/o/r/commits?page=5",
    });
  });

  it("header null -> object kosong", () => {
    expect(parseLinkHeader(null)).toEqual({});
  });

  it("tidak ada rel=next (halaman terakhir)", () => {
    const header = '<https://api.github.com/repos/o/r/commits?page=1>; rel="prev"';
    expect(parseLinkHeader(header).next).toBeUndefined();
  });
});
