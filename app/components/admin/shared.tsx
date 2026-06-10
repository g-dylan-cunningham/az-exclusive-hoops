import type { ReactNode } from "react";

export function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="metric">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

export function Spinner() {
  return <span className="button-spinner" aria-hidden="true" />;
}

export function FormTitle({
  title,
  onReset,
  isResetBusy,
}: {
  title: string;
  onReset: () => void;
  isResetBusy?: boolean;
}) {
  return (
    <div className="form-title-row">
      <h2>{title}</h2>
      <button type="button" className="text-button" onClick={onReset} disabled={isResetBusy}>
        {isResetBusy ? <Spinner /> : null}
        <span>New</span>
      </button>
    </div>
  );
}

export function Field(props: {
  label: string;
  value?: string;
  type?: string;
  required?: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <label>
      <span>{props.label}</span>
      <input
        required={props.required}
        type={props.type || "text"}
        value={props.value || ""}
        onChange={(event) => props.onChange(event.target.value)}
      />
    </label>
  );
}

export function Select(props: {
  label: string;
  value?: string;
  options: string[];
  optionLabels?: Record<string, string | undefined>;
  required?: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <label>
      <span>{props.label}</span>
      <select
        required={props.required}
        value={props.value || ""}
        onChange={(event) => props.onChange(event.target.value)}
      >
        <option value="">Select one</option>
        {props.options
          .filter((option) => option !== "")
          .map((option) => (
            <option key={option} value={option}>
              {props.optionLabels?.[option] || option}
            </option>
          ))}
      </select>
    </label>
  );
}

export function TextArea(props: {
  label: string;
  value?: string;
  required?: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <label>
      <span>{props.label}</span>
      <textarea
        required={props.required}
        value={props.value || ""}
        onChange={(event) => props.onChange(event.target.value)}
      />
    </label>
  );
}

export function SubmitRow({
  label,
  onDelete,
  isSubmitting,
  isDeleting,
}: {
  label: string;
  onDelete?: () => void;
  isSubmitting?: boolean;
  isDeleting?: boolean;
}) {
  return (
    <div className="submit-row">
      <button type="submit" disabled={isSubmitting || isDeleting}>
        {isSubmitting ? <Spinner /> : null}
        <span>{label}</span>
      </button>
      {onDelete ? (
        <button
          type="button"
          className="danger-button"
          onClick={onDelete}
          disabled={isSubmitting || isDeleting}
        >
          {isDeleting ? <Spinner /> : null}
          <span>Delete</span>
        </button>
      ) : null}
    </div>
  );
}

export function TextBlock({ title, value }: { title: string; value: string }) {
  return (
    <div className="text-block">
      <h3>{title}</h3>
      <pre>{value}</pre>
    </div>
  );
}

export function CheckItem({ done, label }: { done: boolean; label: string }) {
  return (
    <div className={done ? "check-item done" : "check-item"}>
      <span>{done ? "Done" : "Needs work"}</span>
      {label}
    </div>
  );
}

export function RecordList(props: {
  title: string;
  headers: string[];
  rows: Array<{ id: string; cells: Array<ReactNode> }>;
}) {
  return (
    <div className="admin-list">
      <div className="list-header">
        <h2>{props.title}</h2>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>{props.headers.map((header) => <th key={header}>{header}</th>)}</tr>
          </thead>
          <tbody>
            {props.rows.map((row) => (
              <tr key={row.id}>
                {row.cells.map((cell, index) => (
                  <td key={`${row.id}-${index}`}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
