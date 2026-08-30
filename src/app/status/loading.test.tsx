import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { describe, expect, it } from "vitest";

import StatusLoading from "./loading";

describe("StatusLoading", () => {
  it("announces a status-shaped loading surface", () => {
    const { container } = render(<StatusLoading />);

    expect(screen.getByRole("status")).toHaveTextContent(
      "Loading repair status",
    );
    expect(container.querySelectorAll(".h-80")).toHaveLength(2);
  });
});
