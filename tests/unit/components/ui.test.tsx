// tests/unit/components/ui.test.tsx
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Badge }  from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";

// ── Badge ─────────────────────────────────────────────────────────────────────

describe("Badge", () => {
  it("renders children", () => {
    render(<Badge>Published</Badge>);
    expect(screen.getByText("Published")).toBeInTheDocument();
  });

  it("applies variant styles", () => {
    const { container } = render(<Badge variant="success">OK</Badge>);
    expect(container.firstChild).toHaveClass("bg-emerald-50");
  });

  it("renders a dot when dot=true", () => {
    const { container } = render(<Badge dot variant="success">Live</Badge>);
    const dot = container.querySelector(".w-1\\.5");
    expect(dot).toBeInTheDocument();
  });

  it("applies sm size", () => {
    const { container } = render(<Badge size="sm">Small</Badge>);
    expect(container.firstChild).toHaveClass("text-[11px]");
  });
});

// ── Button ────────────────────────────────────────────────────────────────────

describe("Button", () => {
  it("renders children", () => {
    render(<Button>Click me</Button>);
    expect(screen.getByRole("button", { name: "Click me" })).toBeInTheDocument();
  });

  it("calls onClick when clicked", () => {
    const fn = vi.fn();
    render(<Button onClick={fn}>Go</Button>);
    fireEvent.click(screen.getByRole("button"));
    expect(fn).toHaveBeenCalledOnce();
  });

  it("is disabled when disabled=true", () => {
    render(<Button disabled>Disabled</Button>);
    expect(screen.getByRole("button")).toBeDisabled();
  });

  it("shows spinner when loading=true", () => {
    const { container } = render(<Button loading>Loading</Button>);
    const spinner = container.querySelector(".animate-spin");
    expect(spinner).toBeInTheDocument();
    expect(screen.getByRole("button")).toBeDisabled();
  });

  it("applies secondary variant styles", () => {
    const { container } = render(<Button variant="secondary">Secondary</Button>);
    expect(container.firstChild).toHaveClass("bg-gray-100");
  });

  it("applies danger variant styles", () => {
    const { container } = render(<Button variant="danger">Delete</Button>);
    expect(container.firstChild).toHaveClass("bg-red-500");
  });
});

// ── Avatar ─────────────────────────────────────────────────────────────────────

describe("Avatar", () => {
  it("shows initial when no src", () => {
    render(<Avatar name="Jane Doe" />);
    expect(screen.getByText("J")).toBeInTheDocument();
  });

  it("shows ? for missing name", () => {
    render(<Avatar />);
    expect(screen.getByText("?")).toBeInTheDocument();
  });

  it("renders img when src is provided", () => {
    render(<Avatar src="https://example.com/avatar.jpg" name="Jane" />);
    const img = screen.getByRole("img");
    expect(img).toHaveAttribute("alt", "Jane");
  });

  it("applies ring class when ring=true", () => {
    const { container } = render(<Avatar name="Test" ring />);
    expect(container.firstChild).toHaveClass("ring-2");
  });

  it("applies size classes", () => {
    const { container } = render(<Avatar name="T" size="xl" />);
    expect(container.firstChild).toHaveClass("w-16");
  });
});
