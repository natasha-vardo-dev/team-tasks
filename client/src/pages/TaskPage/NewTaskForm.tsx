import { useState, type SubmitEvent } from "react";

import { errorMessage } from "../../api";
import type { NewTaskInput, User } from "../../types";

import "./NewTaskForm.css";

interface Props {
  members: User[];
  onCreate: (input: NewTaskInput) => Promise<void>;
  onCancel: () => void;
}

const TITLE_MAX = 200;

export default function NewTaskForm({ members, onCreate, onCancel }: Props) {
  // One state per field: the inputs are "controlled" — React owns their values.
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [assigneeId, setAssigneeId] = useState("");
  const [dueDate, setDueDate] = useState("");
  // Show errors only after the first submit attempt, not while typing.
  const [submitted, setSubmitted] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const trimmedTitle = title.trim();
  const titleError =
    trimmedTitle === ""
      ? "Title is required"
      : trimmedTitle.length > TITLE_MAX
        ? `Title must be at most ${TITLE_MAX} characters`
        : null;

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault(); // stop the browser from reloading the page
    setSubmitted(true);
    if (titleError || isSaving) return;

    setIsSaving(true);
    setSaveError(null);
    try {
      await onCreate({
        title: trimmedTitle,
        description: description.trim() || null, // "" -> null
        assigneeId: assigneeId || null,
        dueDate: dueDate || null,
      });
      // On success the page closes the form, so nothing else to do here.
    } catch (err) {
      setSaveError(errorMessage(err));
      setIsSaving(false);
    }
  }

  const showTitleError = submitted && titleError !== null;

  return (
    <section className="new-task" aria-labelledby="new-task-heading">
      <h2 id="new-task-heading" className="new-task__title">
        New task
      </h2>

      {/* noValidate: we show our own error messages instead of the browser's */}
      <form className="form" onSubmit={handleSubmit} noValidate>
        <label className="field">
          <span>
            Title <span className="field__required" aria-hidden="true">*</span>
          </span>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="What needs to be done?"
            aria-invalid={showTitleError}
            aria-describedby={showTitleError ? "title-error" : undefined}
            autoFocus
          />
        </label>
        {showTitleError && (
          <p id="title-error" className="field__error" role="alert">
            {titleError}
          </p>
        )}

        <label className="field">
          <span>Description</span>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional"
          />
        </label>

        <div className="form__row">
          <label className="field">
            <span>Assignee</span>
            <select value={assigneeId} onChange={(e) => setAssigneeId(e.target.value)}>
              <option value="">Unassigned</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Due date</span>
            <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          </label>
        </div>

        <div className="form__actions">
          <button type="submit" className="btn btn--primary form__submit" disabled={isSaving}>
            {isSaving ? "Creating…" : "Create task"}
          </button>
          <button type="button" className="btn btn--secondary" onClick={onCancel}>
            Cancel
          </button>
        </div>

        {saveError && (
          <p className="field__error" role="alert">
            {saveError}
          </p>
        )}

        <p className="muted">
          New tasks start as <strong>To do</strong>.
        </p>
      </form>
    </section>
  );
}
