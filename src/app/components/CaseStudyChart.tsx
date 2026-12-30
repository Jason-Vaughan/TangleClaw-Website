import type { CaseStudyChartSpec } from "@/data/case-studies";
import css from "./CaseStudyVisuals.module.css";

interface CaseStudyChartProps {
  chart: CaseStudyChartSpec;
  headingLevel?: "h2" | "h3";
}

/**
 * Format a numeric bar value according to chart unit (`ratio`, `percent`, or `count`).
 *
 * @param {number} val - Raw numeric value.
 * @param {CaseStudyChartSpec["unit"]} unit - Unit descriptor.
 * @returns {string} Formatted tabular label.
 */
function formatValue(val: number, unit?: CaseStudyChartSpec["unit"]): string {
  if (unit === "percent") return `${Math.round(val)}%`;
  if (unit === "count") return String(val);
  return val.toFixed(2);
}

/**
 * Lightweight, zero-dependency, accessible horizontal/grouped comparison bar chart
 * styled exclusively with TangleClaw Obsidian, Acid, Emerald, and Gold tokens.
 *
 * @param {CaseStudyChartProps} props - Validated chart specification.
 */
export default function CaseStudyChart({
  chart,
  headingLevel = "h2",
}: CaseStudyChartProps) {
  const maxVal =
    chart.unit === "ratio"
      ? 1
      : chart.unit === "percent"
        ? 100
        : Math.max(
            1,
            ...chart.series.flatMap((s) =>
              s.secondaryValue !== undefined ? [s.value, s.secondaryValue] : [s.value],
            ),
          );

  const isGrouped =
    chart.type === "grouped-bar" || chart.series.some((s) => s.secondaryValue !== undefined);
  const primaryLegend =
    chart.primaryLabel ?? (chart.unit === "count" ? "Answerable Right / 60" : "Answer Accuracy");
  const secondaryLegend =
    chart.secondaryLabel ??
    (chart.unit === "count" ? "Unanswerable Refused / 30" : "Abstains When Absent");

  return (
    <figure className={css.chartCard} aria-label={chart.title}>
      <div className={css.chartHead}>
        <div>
          <small>BENCHMARK CHART</small>
          {headingLevel === "h3" ? <h3>{chart.title}</h3> : <h2>{chart.title}</h2>}
          {chart.subtitle && <p className={css.chartSub}>{chart.subtitle}</p>}
        </div>
        {isGrouped && (
          <div className={css.chartLegend}>
            <span>
              <i className={css.swatchAcid} aria-hidden="true" />
              {primaryLegend}
            </span>
            <span>
              <i className={css.swatchEmerald} aria-hidden="true" />
              {secondaryLegend}
            </span>
          </div>
        )}
      </div>

      <div className={css.chartRows}>
        {chart.series.map((row) => {
          const pct1 = Math.max(2, Math.min(100, (row.value / maxVal) * 100));
          const pct2 =
            row.secondaryValue !== undefined
              ? Math.max(row.secondaryValue === 0 ? 0 : 2, Math.min(100, (row.secondaryValue / maxVal) * 100))
              : null;
          const isSelf = row.badge?.toLowerCase().includes("self");

          return (
            <div
              key={row.label}
              className={`${css.chartRow} ${row.highlight ? css.chartRowHi : ""}`}
            >
              <div className={css.chartLabelCol}>
                <span className={css.chartLabel}>{row.label}</span>
                {row.badge && (
                  <span className={isSelf ? css.miniGold : css.miniAcid}>{row.badge}</span>
                )}
              </div>
              <div className={css.chartBarsCol}>
                <div className={css.barLine}>
                  <div className={css.barTrack}>
                    <div
                      className={row.highlight ? css.barFillAcid : css.barFillMuted}
                      style={{ width: `${pct1}%` }}
                    />
                  </div>
                  <span className={css.barVal}>{formatValue(row.value, chart.unit)}</span>
                </div>
                {pct2 !== null && row.secondaryValue !== undefined && (
                  <div className={css.barLine}>
                    <div className={css.barTrack}>
                      <div
                        className={row.highlight ? css.barFillGold : css.barFillEmerald}
                        style={{ width: `${pct2}%` }}
                      />
                    </div>
                    <span className={css.barVal}>
                      {formatValue(row.secondaryValue, chart.unit)}
                    </span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {chart.footnote && <figcaption className={css.chartFoot}>{chart.footnote}</figcaption>}
    </figure>
  );
}
