import { useEffect, useState } from "react";
import axios from "axios";
import { API_BASE_URL } from "./helpers/fetchHelpers";
import "../css/AddQuestion.css";

const emptyQuestion = {
  question: "",
  answer_formula: "",
  answer_unit_id: "",
  question_type_id: "",
  course_codes: [],
  variating_values: "{}",
  hints: "[]",
};

export default function AddEditQuestion() {
  const [form, setForm] = useState(emptyQuestion);
  const [reference, setReference] = useState(null);
  const [loadId, setLoadId] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    Promise.all(["course", "unit", "qtype"].map(endpoint =>
      axios.get(`${API_BASE_URL}/${endpoint}/all`, { signal: controller.signal })
    )).then(([courses, units, types]) => {
      setReference({ courses: courses.data.records, units: units.data.records, types: types.data.records });
    }).catch(() => {
      if (!controller.signal.aborted) setError("Det gick inte att läsa kurser, enheter och frågetyper.");
    });

    return () => controller.abort();
  }, []);

  const setField = (field, value) => setForm(previous => ({ ...previous, [field]: value }));

  async function loadQuestion(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const { data } = await axios.get(`${API_BASE_URL}/question/questions/${Number(loadId)}`);
      setForm({
        ...data,
        variating_values: JSON.stringify(data.variating_values, null, 2),
        hints: JSON.stringify(data.hints, null, 2),
      });
      setEditingId(data.id);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Det gick inte att läsa frågan.");
    } finally {
      setBusy(false);
    }
  }

  async function saveQuestion(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    let payload;
    try {
      payload = {
        question: form.question,
        answer_formula: form.answer_formula,
        answer_unit_id: Number(form.answer_unit_id),
        question_type_id: Number(form.question_type_id),
        course_codes: form.course_codes,
        variating_values: JSON.parse(form.variating_values),
        hints: JSON.parse(form.hints),
      };
    } catch {
      setError("Variabler och ledtrådar måste ha giltigt JSON-format.");
      return;
    }
    setBusy(true);
    try {
      if (editingId) {
        await axios.put(`${API_BASE_URL}/question/questions/${editingId}`, payload);
        setMessage(`Fråga ${editingId} har uppdaterats.`);
      } else {
        const { data } = await axios.post(`${API_BASE_URL}/question/add`, payload);
        setForm(emptyQuestion);
        setMessage(`Fråga ${data.id} har lagts till.`);
      }
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Det gick inte att spara frågan.");
    } finally {
      setBusy(false);
    }
  }

  function reset() {
    setEditingId(null);
    setLoadId("");
    setForm(emptyQuestion);
    setMessage("");
    setError("");
  }

  return (
    <section className="add-question">
      <h2>{editingId ? `Ändra fråga ${editingId}` : "Lägg till fråga"}</h2>
      <form className="load-section" onSubmit={loadQuestion}>
        <label htmlFor="question-id">Befintligt fråge-ID</label>
        <input id="question-id" type="number" min="1" value={loadId} onChange={event => setLoadId(event.target.value)} required />
        <button type="submit" disabled={busy || !reference}>Ladda fråga</button>
        {editingId && <button type="button" onClick={reset} disabled={busy}>Ny fråga</button>}
      </form>

      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}
      {!reference && !error && <p role="status">Läser in formuläret…</p>}

      {reference && (
        <form onSubmit={saveQuestion}>
          <fieldset disabled={busy}>
            <legend>Fråga och beräkning</legend>
            <label htmlFor="question-text">Frågetext</label>
            <textarea id="question-text" rows="3" required value={form.question} onChange={event => setField("question", event.target.value)} />
            <label htmlFor="answer-formula">Svarsformel</label>
            <input id="answer-formula" required value={form.answer_formula} onChange={event => setField("answer_formula", event.target.value)} />
            <label htmlFor="question-variables">Variabler (JSON-objekt)</label>
            <textarea id="question-variables" rows="3" required value={form.variating_values} onChange={event => setField("variating_values", event.target.value)} />
            <label htmlFor="question-hints">Ledtrådar (JSON-lista)</label>
            <textarea id="question-hints" rows="2" required value={form.hints} onChange={event => setField("hints", event.target.value)} />
          </fieldset>
          <fieldset disabled={busy}>
            <legend>Kurs och enhet</legend>
            <label htmlFor="question-courses">Kurser</label>
            <select id="question-courses" multiple required value={form.course_codes}
              onChange={event => setField("course_codes", Array.from(event.target.selectedOptions, option => option.value))}>
              {reference.courses.map(course => <option key={course.course_code} value={course.course_code}>{course.course_code} · {course.course_name}</option>)}
            </select>
            <label htmlFor="answer-unit">Svarsenhet</label>
            <select id="answer-unit" required value={form.answer_unit_id} onChange={event => setField("answer_unit_id", event.target.value)}>
              <option value="">Välj enhet</option>
              {reference.units.map(unit => <option key={unit.id} value={unit.id}>{unit.ascii_name}</option>)}
            </select>
            <label htmlFor="question-type">Frågetyp</label>
            <select id="question-type" required value={form.question_type_id} onChange={event => setField("question_type_id", event.target.value)}>
              <option value="">Välj frågetyp</option>
              {reference.types.map(type => <option key={type.id} value={type.id}>{type.name}</option>)}
            </select>
          </fieldset>
          <button type="submit" disabled={busy}>Spara fråga</button>
        </form>
      )}
    </section>
  );
}
