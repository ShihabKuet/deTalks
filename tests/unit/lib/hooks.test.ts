// tests/unit/lib/hooks.test.ts
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useDebounce } from "@/hooks/useDebounce";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";
import { useLocalStorage } from "@/hooks/useLocalStorage";

// ── useDebounce ───────────────────────────────────────────────────────────────

describe("useDebounce", () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(()  => { vi.useRealTimers(); });

  it("returns initial value immediately", () => {
    const { result } = renderHook(() => useDebounce("hello", 300));
    expect(result.current).toBe("hello");
  });

  it("delays update until after delay", () => {
    const { result, rerender } = renderHook(
      ({ val }: { val: string }) => useDebounce(val, 300),
      { initialProps: { val: "initial" } }
    );

    rerender({ val: "updated" });
    expect(result.current).toBe("initial");

    act(() => { vi.advanceTimersByTime(300); });
    expect(result.current).toBe("updated");
  });

  it("only fires once for rapid changes", () => {
    const { result, rerender } = renderHook(
      ({ val }: { val: string }) => useDebounce(val, 300),
      { initialProps: { val: "a" } }
    );

    rerender({ val: "b" });
    rerender({ val: "c" });
    rerender({ val: "d" });

    act(() => { vi.advanceTimersByTime(300); });
    expect(result.current).toBe("d");
  });

  it("uses default delay of 300ms", () => {
    const { result, rerender } = renderHook(
      ({ val }: { val: string }) => useDebounce(val),
      { initialProps: { val: "old" } }
    );

    rerender({ val: "new" });
    act(() => { vi.advanceTimersByTime(299); });
    expect(result.current).toBe("old");

    act(() => { vi.advanceTimersByTime(1); });
    expect(result.current).toBe("new");
  });
});

// ── useCopyToClipboard ────────────────────────────────────────────────────────

describe("useCopyToClipboard", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    Object.assign(navigator, {
      clipboard: { writeText: vi.fn().mockResolvedValue(undefined) },
    });
  });
  afterEach(() => { vi.useRealTimers(); });

  it("returns copied=false initially", () => {
    const { result } = renderHook(() => useCopyToClipboard());
    expect(result.current.copied).toBe(false);
  });

  it("sets copied=true after copying", async () => {
    const { result } = renderHook(() => useCopyToClipboard());
    await act(async () => { await result.current.copy("hello"); });
    expect(result.current.copied).toBe(true);
  });

  it("resets copied after delay", async () => {
    const { result } = renderHook(() => useCopyToClipboard(1000));
    await act(async () => { await result.current.copy("text"); });
    expect(result.current.copied).toBe(true);

    act(() => { vi.advanceTimersByTime(1000); });
    expect(result.current.copied).toBe(false);
  });

  it("calls clipboard.writeText with the correct text", async () => {
    const { result } = renderHook(() => useCopyToClipboard());
    await act(async () => { await result.current.copy("copy me"); });
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith("copy me");
  });
});

// ── useLocalStorage ───────────────────────────────────────────────────────────

describe("useLocalStorage", () => {
  beforeEach(() => { localStorage.clear(); });

  it("returns initial value when key is absent", () => {
    const { result } = renderHook(() => useLocalStorage("test-key", "default"));
    expect(result.current[0]).toBe("default");
  });

  it("stores and retrieves a value", () => {
    const { result } = renderHook(() => useLocalStorage("test-key", "default"));
    act(() => { result.current[1]("updated"); });
    expect(result.current[0]).toBe("updated");
    expect(localStorage.getItem("test-key")).toBe('"updated"');
  });

  it("removes the value when remove() is called", () => {
    const { result } = renderHook(() => useLocalStorage("test-key", "hello"));
    act(() => { result.current[1]("stored"); });
    act(() => { result.current[2](); });
    expect(result.current[0]).toBe("hello"); // back to default
    expect(localStorage.getItem("test-key")).toBeNull();
  });

  it("accepts updater function", () => {
    const { result } = renderHook(() => useLocalStorage("count", 0));
    act(() => { result.current[1]((n) => n + 1); });
    act(() => { result.current[1]((n) => n + 1); });
    expect(result.current[0]).toBe(2);
  });
});
