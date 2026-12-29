import type { CSSProperties } from "react";

// Why less stock arrived than expected. Several reasons can apply, each with its own quantity.
export const DISCREPANCY_REASONS = ["Damage in transit", "Damage in storage", "Lost in transit"] as const;
export type DiscrepancyReason = (typeof DISCREPANCY_REASONS)[number];
/** Selected reasons and the quantity entered for each. */
export type ReasonQuantities = Partial<Record<DiscrepancyReason, string>>;

const totalOf = (v: ReasonQuantities) =>
  Object.values(v).reduce((sum, q) => sum + (q && Number.isFinite(Number(q)) ? Number(q) : 0), 0);

/** Valid when at least one reason is ticked, each has a quantity above 0, and they add up to the shortfall. */
export function reasonsValid(v: ReasonQuantities, shortfall: number) {
  const entries = Object.entries(v);
  if (entries.length === 0) return false;
  const allFilled = entries.every(([, q]) => q != null && q.trim() !== "" && Number(q) > 0);
  return allFilled && totalOf(v) === shortfall;
}

type Props = {
  shortfall: number;
  unit: string;
  value: ReasonQuantities;
  onChange: (next: ReasonQuantities) => void;
  labelStyle: CSSProperties;
  required?: boolean;
};

const text = { fontFamily: "Roboto, sans-serif" };
const inputStyle = { ...text, fontSize: "16px", color: "#0b0c0c" };

export function ReasonBreakdown({ shortfall, unit, value, onChange, labelStyle, required }: Props) {
  const toggle = (r: DiscrepancyReason) => {
    const next = { ...value };
    if (r in next) delete next[r];
    else next[r] = "";
    onChange(next);
  };
  const total = totalOf(value);
  const anyTicked = Object.keys(value).length > 0;
  const allFilled = Object.values(value).every((q) => q != null && q.trim() !== "");
  const mismatch = anyTicked && allFilled && total !== shortfall;

  return (
    <fieldset className="flex flex-col gap-[4px] border-0 p-0 m-0 min-w-0">
      <legend className="p-0" style={labelStyle}>
        Reason for Discrepancy{required && <span style={{ color: "#b91900" }}> *</span>}
      </legend>
      <span style={{ ...text, fontSize: "12px", color: "#505a5f" }}>
        Select all that apply and enter the quantity for each.
      </span>

      <div className="flex flex-col">
        {DISCREPANCY_REASONS.map((r) => {
          const on = r in value;
          const q = value[r] ?? "";
          return (
            <div key={r} className="flex flex-col">
              <label className="flex items-center gap-[12px] py-[10px] cursor-pointer">
                <input
                  type="checkbox"
                  checked={on}
                  onChange={() => toggle(r)}
                  className="size-[20px] shrink-0 cursor-pointer"
                  style={{ accentColor: "#c84c0e" }}
                />
                <span style={{ ...text, fontSize: "16px", color: "#0b0c0c" }}>{r}</span>
              </label>
              {on && (
                <label className="flex flex-col gap-[4px] bg-[#f5f5f5] rounded-[4px] p-[12px] mb-[8px] ml-[32px]">
                  <span style={{ ...text, fontWeight: 500, fontSize: "14px", color: "#0b0c0c" }}>
                    Quantity ({unit})<span style={{ color: "#b91900" }}> *</span>
                  </span>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={1}
                    value={q}
                    onChange={(e) => onChange({ ...value, [r]: e.target.value })}
                    placeholder="0"
                    className={`bg-white border rounded-[2px] px-[10px] py-[8px] outline-none focus:border-[#0b4b66] ${mismatch ? "border-[#b91900]" : "border-[#505a5f]"}`}
                    style={inputStyle}
                  />
                </label>
              )}
            </div>
          );
        })}
      </div>

      {anyTicked && (
        <span role="status" style={{ ...text, fontSize: "12px", color: mismatch ? "#b91900" : "#505a5f" }}>
          {mismatch
            ? `Quantities must add up to ${shortfall.toLocaleString()} ${unit} (now ${total.toLocaleString()}).`
            : `${total.toLocaleString()} of ${shortfall.toLocaleString()} ${unit} accounted for.`}
        </span>
      )}
    </fieldset>
  );
}
