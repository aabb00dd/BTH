import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import axios from "axios";
import AddEditQuestion from "./AddEditQuestion";

vi.mock("axios");

test("loads reference data and submits a question template", async () => {
  axios.get.mockImplementation(path => {
    const records = {
      "/api/course/all": [{ course_code: "CS1001", course_name: "Practice" }],
      "/api/unit/all": [{ id: 1, ascii_name: "kg" }],
      "/api/qtype/all": [{ id: 2, name: "Arithmetic" }],
    };
    return Promise.resolve({ data: { records: records[path] } });
  });
  axios.post.mockResolvedValue({ data: { success: true, id: 8 } });
  render(<AddEditQuestion />);

  fireEvent.change(await screen.findByLabelText("Frågetext"), { target: { value: "Beräkna %%x%%." } });
  fireEvent.change(screen.getByLabelText("Svarsformel"), { target: { value: "x" } });
  fireEvent.change(screen.getByLabelText("Variabler (JSON-objekt)"), { target: { value: '{"x":[2]}' } });
  screen.getByRole("option", { name: "CS1001 · Practice" }).selected = true;
  fireEvent.change(screen.getByLabelText("Kurser"));
  fireEvent.change(screen.getByLabelText("Svarsenhet"), { target: { value: "1" } });
  fireEvent.change(screen.getByLabelText("Frågetyp"), { target: { value: "2" } });
  fireEvent.click(screen.getByRole("button", { name: "Spara fråga" }));

  await waitFor(() => expect(axios.post).toHaveBeenCalledWith(
    "/api/question/add",
    {
      question: "Beräkna %%x%%.", answer_formula: "x", answer_unit_id: 1, question_type_id: 2,
      course_codes: ["CS1001"], variating_values: { x: [2] }, hints: [],
    },
  ));
  expect(await screen.findByRole("status")).toHaveTextContent("Fråga 8 har lagts till.");
});
