// tests/unit/components/Pagination.test.tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Pagination } from "@/components/ui/Pagination";

describe("Pagination", () => {
  it("renders nothing when totalPages is 1", () => {
    const { container } = render(
      <Pagination page={1} totalPages={1} basePath="/posts" />
    );
    expect(container.firstChild).toBeNull();
  });

  it("renders page numbers", () => {
    render(<Pagination page={1} totalPages={5} basePath="/posts" />);
    expect(screen.getByText("1")).toBeInTheDocument();
    expect(screen.getByText("2")).toBeInTheDocument();
    expect(screen.getByText("5")).toBeInTheDocument();
  });

  it("marks current page with aria-current", () => {
    render(<Pagination page={3} totalPages={5} basePath="/posts" />);
    const current = screen.getByRole("link", { name: "3" });
    expect(current).toHaveAttribute("aria-current", "page");
  });

  it("renders Previous button as disabled on first page", () => {
    render(<Pagination page={1} totalPages={5} basePath="/posts" />);
    const prevBtn = screen.getByLabelText("Previous page");
    expect(prevBtn.closest("a")).toBeNull(); // rendered as span, not link
  });

  it("renders Next button as disabled on last page", () => {
    render(<Pagination page={5} totalPages={5} basePath="/posts" />);
    const nextBtn = screen.getByLabelText("Next page");
    expect(nextBtn.closest("a")).toBeNull();
  });

  it("builds correct href for page links", () => {
    render(<Pagination page={1} totalPages={3} basePath="/posts" />);
    const page2 = screen.getByRole("link", { name: "2" });
    expect(page2).toHaveAttribute("href", "/posts?page=2");
  });

  it("includes searchParams in href", () => {
    render(
      <Pagination
        page={1}
        totalPages={3}
        basePath="/search"
        searchParams={{ q: "typescript" }}
      />
    );
    const page2 = screen.getByRole("link", { name: "2" });
    expect(page2.getAttribute("href")).toContain("q=typescript");
    expect(page2.getAttribute("href")).toContain("page=2");
  });

  it("shows ellipsis for many pages", () => {
    render(<Pagination page={5} totalPages={20} basePath="/posts" />);
    expect(screen.getAllByText("…").length).toBeGreaterThan(0);
  });
});
