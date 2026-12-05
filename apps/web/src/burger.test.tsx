import { describe, expect, test } from "bun:test";
import { RouterProvider, createMemoryHistory, createRootRoute, createRouter } from "@tanstack/react-router";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { Route as IndexRoute } from "./routes/index";
import { RootScreensContext } from "./root-screens";
import type { RootScreens } from "./root-screens";

const source: RootScreens = {
  resolveLocale: () => "de",
  texts: () => ({ lang: "de", dir: "ltr" }) as never,
};

describe("burger menu", () => {
  test("opens the menu sheet on click", async () => {
    const Home = IndexRoute.options.component!;
    const router = createRouter({
      routeTree: createRootRoute({ component: Home }),
      history: createMemoryHistory(),
    });
    const wrapper = ({ children }: { children: ReactNode }) => (
      <RootScreensContext value={source}>{children}</RootScreensContext>
    );
    render(<RouterProvider router={router} />, { wrapper });
    const burger = await screen.findByRole("button", { name: "Menü öffnen" });
    fireEvent.click(burger);
    await screen.findByRole("dialog", { name: "Menü" });
    expect(screen.getByText("Rezepte verwalten")).toBeTruthy();
    cleanup();
  });
});
