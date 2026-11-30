import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import App from "./App";

test("shows the dosage practice landing page and its start action", () => {
  localStorage.clear();
  render(<MemoryRouter><App /></MemoryRouter>);

  expect(screen.getByRole("heading", { name: "Välkommen till Läkemedelsberäkningar" })).toBeVisible();
  expect(screen.getByRole("button", { name: "Börja Nu" })).toBeEnabled();
});
