import { describe, expect, it, vi } from "vitest";
import { supabase } from "./supabase";

describe("العميل الخفيف", () => {
  it("يحتفظ بسطح الجلسات والبيانات نفسه", () => {
    for (const m of ["getSession", "onAuthStateChange", "signInWithPassword", "signUp", "signInWithOtp", "signInWithOAuth", "resetPasswordForEmail", "signOut"] as const) {
      expect(typeof supabase.auth[m]).toBe("function");
    }
    expect(typeof supabase.from).toBe("function");
    expect(typeof supabase.rpc).toBe("function");
  });

  it("يرسل apikey وAuthorization في طلبات RPC", async () => {
    const fetchMock = vi.fn(async () => new Response("null", { status: 200, headers: { "content-type": "application/json" } }));
    vi.stubGlobal("fetch", fetchMock);
    await supabase.rpc("khatma_get", { p_code: "x" });
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toContain("/rest/v1/rpc/khatma_get");
    const headers = new Headers(init.headers);
    expect(headers.get("apikey")).toBeTruthy();
    expect(headers.get("Authorization")).toMatch(/^Bearer /);
    vi.unstubAllGlobals();
  });
});
