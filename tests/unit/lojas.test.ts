import { describe, expect, test } from "vitest";
import { LOJAS } from "@/lib/lojas";

describe("LOJAS", () => {
  test.each(Object.entries(LOJAS))("%s tem código válido e links https sem repetição", (codigo, s) => {
    expect(codigo).toMatch(/^[A-Z]\d{3}$/);
    expect(s.ofertas.length > 0 || !!s.dica).toBe(true);
    const urls = s.ofertas.map((o) => o.url);
    for (const u of urls) expect(new URL(u).protocol).toBe("https:");
    expect(new Set(urls).size).toBe(urls.length);
  });
});
