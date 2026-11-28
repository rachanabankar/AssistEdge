import React, { useCallback, useState, useEffect } from "react";
import "./Analytics.css";
import { analyticsApi } from "../services/api";

/* ------------------------------------------------------------------ */
/* Palette — change colors here, everything below uses these tokens.   */
/*   indigo / violet : brand + primary data                            */
/*   sky             : Manual mode                                     */
/*   green           : positive / good                                 */
/*   slate           : neutral                                         */
/*   amber           : needs attention                                 */
/*   rose            : negative / escalations                          */
/* ------------------------------------------------------------------ */
const THEME_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Manrope:wght@600;700;800&display=swap');

.analytics-page {
  --ink: #1e1b4b;
  --text: #374063;
  --muted: #64688a;
  --faint: #9498b4;
  --border: #e6e5f4;
  --surface: #ffffff;
  --soft: #f4f3fc;

  --indigo: #4f46e5;
  --indigo-2: #6366f1;
  --violet: #7c3aed;
  --sky: #0ea5e9;
  --sky-2: #38bdf8;
  --green: #10b981;
  --green-2: #34d399;
  --green-dark: #047857;
  --slate: #64748b;
  --slate-2: #94a3b8;
  --amber: #f59e0b;
  --amber-dark: #b45309;
  --rose: #f43f5e;
  --rose-2: #fb7185;
  --rose-dark: #be123c;
}

.analytics-page,
.analytics-page * {
  font-family: 'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif;
}
.analytics-page h1,
.analytics-page h2,
.analytics-page h3,
.analytics-page .donut-center strong {
  font-family: 'Manrope', 'Inter', system-ui, sans-serif;
}

/* Title */
.analytics-page .analytics-heading h1 {
  font-size: 42px;
  font-weight: 800;
  letter-spacing: -0.02em;
  line-height: 1.15;
  margin: 0 0 6px;
  color: var(--ink);
  background: linear-gradient(90deg, var(--ink) 0%, var(--indigo) 65%, var(--violet) 100%);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}
.analytics-page .analytics-heading p {
  margin: 0;
  font-size: 16px;
  color: var(--muted);
  font-weight: 400;
}

/* Date filter */
.analytics-page .date-filter {
  transition: box-shadow .18s ease, border-color .18s ease;
}
.analytics-page .date-filter:hover {
  border-color: #c7c6ea !important;
  box-shadow: 0 6px 16px rgba(79, 70, 229, 0.14) !important;
}

/* Stat cards */
.analytics-page .stat-card {
  transition: transform .2s ease, box-shadow .2s ease;
}
.analytics-page .stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 24px rgba(79, 70, 229, 0.12) !important;
}

/* Main cards */
.analytics-page .analytics-card {
  position: relative;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 22px;
  box-shadow: 0 6px 20px rgba(60, 60, 120, 0.06);
  transition: box-shadow .2s ease;
}
.analytics-page .analytics-card:hover {
  box-shadow: 0 10px 26px rgba(79, 70, 229, 0.10);
}
.analytics-page .analytics-card::before {
  content: "";
  position: absolute;
  top: 0;
  left: 28px;
  right: 28px;
  height: 3px;
  border-radius: 0 0 6px 6px;
  background: linear-gradient(90deg, var(--indigo), var(--violet));
  opacity: 0.9;
  pointer-events: none;
}
.analytics-page .sessions-card::before { background: linear-gradient(90deg, var(--indigo), var(--indigo-2)); }
.analytics-page .mode-card::before { background: linear-gradient(90deg, var(--indigo), var(--sky)); }
.analytics-page .sentiment-card::before { background: linear-gradient(90deg, var(--green), var(--green-2)); }
.analytics-page .escalation-card::before { background: linear-gradient(90deg, var(--rose), var(--rose-2)); }
.analytics-page .insights-card::before { background: linear-gradient(90deg, var(--violet), #a78bfa); }

.analytics-page .card-header h3 {
  font-size: 16.5px;
  font-weight: 700;
  letter-spacing: -0.01em;
  color: var(--ink);
  margin: 0;
}
.analytics-page .small-period {
  font-size: 12px;
  font-weight: 500;
  color: var(--muted);
  background: var(--soft);
  padding: 4px 10px;
  border-radius: 999px;
}
.analytics-page .card-header select {
  font-size: 13px;
  font-weight: 500;
  color: var(--indigo);
  background: var(--soft);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 8px 12px;
  outline: none;
  cursor: pointer;
}
.analytics-page .card-header select:focus {
  border-color: #a5a4ee;
  box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.12);
}

/* Line chart */
.analytics-page .chart-y-axis span,
.analytics-page .chart-dates span {
  font-size: 12px;
  font-weight: 400;
  color: var(--faint);
}

/* Donut + legend */
.analytics-page .donut-center strong {
  font-size: 28px;
  font-weight: 800;
  color: var(--ink);
}
.analytics-page .donut-center span {
  font-size: 12px;
  font-weight: 500;
  color: var(--faint);
}
.analytics-page .purple-dot { background: var(--indigo) !important; }
.analytics-page .blue-dot { background: var(--sky) !important; }
.analytics-page .green-dot { background: var(--violet) !important; }
.analytics-page .mode-legend strong {
  font-size: 14px;
  font-weight: 600;
  color: var(--ink);
}
.analytics-page .mode-legend p {
  font-size: 13px;
  color: var(--muted);
  margin: 2px 0 0;
}
.analytics-page .replay-views-note {
  font-size: 13px;
  font-weight: 500;
  color: var(--muted);
}
.analytics-page .replay-views-note strong {
  color: var(--ink);
}

/* Sentiment */
.analytics-page .sentiment-title span:last-child {
  font-size: 14px;
  font-weight: 500;
  color: var(--text);
}
.analytics-page .sentiment-row strong {
  font-size: 14px;
  font-weight: 700;
  color: var(--ink);
}
.analytics-page .sentiment-card .progress {
  border-radius: 999px;
  background: #eeedf8;
  overflow: hidden;
}
.analytics-page .progress-fill {
  height: 100%;
  border-radius: 999px;
  transition: width .6s ease;
}
.analytics-page .green-fill { background: linear-gradient(90deg, var(--green), var(--green-2)); }
.analytics-page .blue-fill { background: linear-gradient(90deg, var(--slate), var(--slate-2)); }
.analytics-page .orange-fill { background: linear-gradient(90deg, var(--rose), var(--rose-2)); }

/* Sentiment icons */
.analytics-page .positive-icon { background: #d1fae5 !important; color: var(--green-dark) !important; }
.analytics-page .neutral-icon { background: #e2e8f0 !important; color: var(--slate) !important; }
.analytics-page .negative-icon { background: #ffe4e6 !important; color: var(--rose-dark) !important; }

/* Escalation bars */
.analytics-page .bar {
  background: linear-gradient(180deg, var(--rose-2) 0%, var(--rose) 100%);
  border-radius: 8px 8px 0 0;
  transition: height .5s ease;
}
.analytics-page .bar-value {
  font-size: 10px;
  font-weight: 600;
  color: var(--text);
}
.analytics-page .bar-column > span {
  font-size: 9px;
  font-weight: 400;
  color: var(--faint);
}
.analytics-page .total-escalations {
  font-size: 13px;
  font-weight: 500;
  color: var(--muted);
}
.analytics-page .total-escalations strong {
  margin-left: 6px;
  font-size: 15px;
  font-weight: 700;
}

/* Insights */
.analytics-page .insight {
  padding: 10px 12px;
  border-radius: 14px;
  transition: background .15s ease;
}
.analytics-page .insight:hover {
  background: var(--soft);
}
.analytics-page .insight strong {
  font-size: 14px;
  font-weight: 600;
  color: var(--ink);
}
.analytics-page .insight p {
  font-size: 12.5px;
  line-height: 1.45;
  color: var(--muted);
  margin: 2px 0 0;
}
.analytics-page .green-insight  { background: #d1fae5 !important; color: var(--green-dark) !important; }
.analytics-page .blue-insight   { background: #e0f2fe !important; color: #0369a1 !important; }
.analytics-page .purple-insight { background: #ede9fe !important; color: var(--violet) !important; }
.analytics-page .amber-insight  { background: #fef3c7 !important; color: var(--amber-dark) !important; }
.analytics-page .rose-insight   { background: #ffe4e6 !important; color: var(--rose-dark) !important; }

/* Footer note + warning */
.analytics-page .analytics-info {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-top: 20px;
  padding: 10px 16px;
  border-radius: 999px;
  background: var(--soft);
  color: var(--muted);
  font-size: 12.5px;
  font-weight: 400;
}
.analytics-page .analytics-refresh-warning {
  margin-bottom: 16px;
  padding: 10px 16px;
  border-radius: 12px;
  background: #fffbeb;
  border: 1px solid #fde68a;
  color: var(--amber-dark);
  font-size: 13px;
  font-weight: 500;
}
`;

function formatDate(d) {
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

// Build the ISO date string from local date parts (avoids the UTC shift
// that toISOString() causes for users ahead of UTC, e.g. IST).
function toISODate(d) {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Selected range persists across unmount/remount (navigating to other pages).
const RANGE_STORAGE_KEY = "assistedge_analytics_range";

function loadStoredRange() {
  try {
    const raw = localStorage.getItem(RANGE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;

    if (parsed.customRange && parsed.customRange.start && parsed.customRange.end) {
      const start = new Date(`${parsed.customRange.start}T00:00:00`);
      const end = new Date(`${parsed.customRange.end}T00:00:00`);
      if (isNaN(start) || isNaN(end)) return { rangeDays: parsed.rangeDays, customRange: null };
      return { rangeDays: parsed.rangeDays, customRange: { start, end } };
    }
    return { rangeDays: parsed.rangeDays, customRange: null };
  } catch {
    return null;
  }
}

// Small formatters for the stat cards. They tolerate missing/odd values
// so a field-name mismatch shows "—" instead of crashing the page.
function formatPercent(v) {
  if (typeof v !== "number" || isNaN(v)) return "—";
  return `${Math.round(v)}%`;
}

function formatAvgTime(v) {
  if (v == null) return "—";
  if (typeof v === "string") return v;
  if (typeof v !== "number" || isNaN(v)) return "—";
  // Assumes seconds. If your backend sends minutes, change to v * 60.
  const m = Math.floor(v / 60);
  const s = Math.round(v % 60);
  return `${m}m ${String(s).padStart(2, "0")}s`;
}

function getInsights(analyticsData) {
  const insights = [];
  const totalSessionsDelta = analyticsData.deltas?.totalSessions;
  const avgSessionTimeDelta = analyticsData.deltas?.avgSessionTime;
  const resolutionRateDelta = analyticsData.deltas?.resolutionRate;
  const avgResolutionScoreDelta = analyticsData.deltas?.avgResolutionScore;

  // Slot 1: session volume
  if (totalSessionsDelta?.isNew) {
    insights.push({
      icon: "↑",
      color: "green",
      title: "Session activity is new this period",
      body: "No sessions were recorded in the previous period to compare against.",
    });
  } else if (totalSessionsDelta) {
    const up = totalSessionsDelta.value >= 0;
    insights.push({
      icon: up ? "↑" : "↓",
      color: up ? "green" : "amber",
      title: up ? "Session volume increased" : "Session volume decreased",
      body: up
        ? "More users are actively using the coaching platform."
        : "Fewer sessions were run than in the previous period.",
    });
  }

  // Slot 2: average session time
  if (avgSessionTimeDelta?.isNew) {
    insights.push({
      icon: "◷",
      color: "blue",
      title: "Session time — new this period",
      body: "No prior period data to compare average session time against.",
    });
  } else if (avgSessionTimeDelta) {
    const up = avgSessionTimeDelta.value >= 0;
    insights.push({
      icon: "◷",
      color: up ? "blue" : "amber",
      title: up ? "Average session time is improving" : "Average session time is dropping",
      body: up
        ? "Users are spending more time during coaching sessions."
        : "Sessions are wrapping up faster than in the previous period.",
    });
  }

  // Slot 3: resolution score compared with the immediately preceding period.
  const strong = avgResolutionScoreDelta?.isNew || avgResolutionScoreDelta?.value >= 0;
  insights.push({
    icon: strong ? "✓" : "!",
    color: strong ? "green" : "rose",
    title: avgResolutionScoreDelta?.isNew ? "Resolution score is new this period"
      : avgResolutionScoreDelta?.value === 0 ? "Resolution score is unchanged"
      : strong ? "Resolution score improved" : "Resolution score declined",
    body: avgResolutionScoreDelta?.isNew
      ? "No prior period score to compare against."
      : "Average resolution score compared with the previous period of the same length.",
  });

  // Slot 4: resolution rate trend
  const resolutionRate = analyticsData.resolutionRate;
  const delta = resolutionRateDelta?.value;
  if (analyticsData.totalSessions === 0) {
    insights.push({
      icon: "↗",
      color: "purple",
      title: "Resolution rate",
      body: "Not enough scored sessions to calculate a resolution rate.",
    });
  } else if (resolutionRateDelta?.isNew) {
    insights.push({
      icon: "↗",
      color: "purple",
      title: "Resolution rate: new this period",
      body: "No prior period rate to compare against.",
    });
  } else if (resolutionRate === 0 && analyticsData.avgResolutionScore === 0) {
    // The response reports zero for both unscored periods and all-zero scores.
    insights.push({
      icon: "↗",
      color: "purple",
      title: "Resolution rate",
      body: "The resolution rate is unavailable.",
    });
  } else if (delta > 0) {
    insights.push({
      icon: "↗",
      color: "purple",
      title: "Resolution rate improved",
      body: `${resolutionRate}% of scored sessions reached 70+, up from the previous period.`,
    });
  } else if (delta < 0) {
    insights.push({
      icon: "↘",
      color: "rose",
      title: "Resolution rate declined",
      body: `${resolutionRate}% of scored sessions reached 70+, down from the previous period.`,
    });
  } else if (delta === 0) {
    insights.push({
      icon: "↗",
      color: "purple",
      title: "Resolution rate unchanged",
      body: `${resolutionRate}% of scored sessions reached 70+ in both periods.`,
    });
  }

  return insights;
}

const labelStyle = {
  display: "flex",
  flexDirection: "column",
  gap: 6,
  fontSize: 12,
  fontWeight: 700,
  color: "#4f46e5",
  textTransform: "uppercase",
  letterSpacing: "0.05em",
};

const dateInputStyle = {
  width: "100%",
  boxSizing: "border-box",
  padding: "10px 12px",
  borderRadius: 12,
  border: "1px solid #e6e5f4",
  background: "#f4f3fc",
  color: "#1e1b4b",
  fontSize: 14,
  fontWeight: 500,
  textTransform: "none",
  letterSpacing: 0,
  fontFamily: "inherit",
};

function Analytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [fetchedRange, setFetchedRange] = useState({ start: null, end: null });
  const [escalationChartWidth, setEscalationChartWidth] = useState(0);
  const measureEscalationChart = useCallback((chart) => {
    if (!chart) return;
    setEscalationChartWidth(chart.clientWidth);
    const observer = new ResizeObserver(([entry]) => setEscalationChartWidth(entry.contentRect.width));
    observer.observe(chart);
    return () => observer.disconnect();
  }, []);

  const [customRange, setCustomRange] = useState(() => {
    const stored = loadStoredRange();
    if (stored?.customRange) return stored.customRange;
    const end = new Date();
    const start = new Date(end);
    // Preserve the default from older saved settings without a card-level control.
    start.setDate(end.getDate() - ((stored?.rangeDays ?? 7) - 1));
    return { start, end };
  });
  const startDate = toISODate(customRange.start);
  const endDate = toISODate(customRange.end);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [draftStart, setDraftStart] = useState("");
  const [draftEnd, setDraftEnd] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(
        RANGE_STORAGE_KEY,
        JSON.stringify({
          customRange: customRange
            ? { start: toISODate(customRange.start), end: toISODate(customRange.end) }
            : null,
        })
      );
    } catch {
      // Storage unavailable — not persisting is fine.
    }
  }, [customRange]);

  useEffect(() => {
    let cancelled = false;

    async function fetchAnalytics() {
      setLoading(true);
      setError(null);
      try {
        const res = await analyticsApi.getOverview(startDate, endDate);

        if (!cancelled) {
          setData(res.data);
          setFetchedRange({ start: new Date(`${startDate}T00:00:00`), end: new Date(`${endDate}T00:00:00`) });
        }
      } catch (err) {
        if (!cancelled) setError(err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchAnalytics();
    return () => {
      cancelled = true;
    };
  }, [startDate, endDate]);

  if (loading && !data) {
    return (
      <main className="analytics-page">
        <style>{THEME_CSS}</style>
        <p>Loading analytics...</p>
      </main>
    );
  }

  if (error && !data) {
    return (
      <main className="analytics-page">
        <style>{THEME_CSS}</style>
        <p>Failed to load analytics. Please try again.</p>
      </main>
    );
  }

  const analyticsData = data;
  const sentiment = analyticsData.sentiment;
  const sentimentSegments = [
    { label: "Positive", value: sentiment.positive, color: "#10b981" },
    { label: "Neutral", value: sentiment.neutral, color: "#94a3b8" },
    { label: "Negative", value: sentiment.negative, color: "#f43f5e" },
  ];
  const sentimentTotal = sentimentSegments.reduce((total, { value }) => total + value, 0);
  const dominantMood = sentimentSegments.reduce((highest, segment) =>
    segment.value > highest.value ? segment : highest
  );
  const visibleSentimentSegments = sentimentSegments.filter(({ value }) => value > 0);

  const modeSimulator = analyticsData.modes.simulator || 0;
  const modeManual = analyticsData.modes.manual || 0;

  const totalModes = modeSimulator + modeManual;

  const simulatorPercent = totalModes ? (modeSimulator / totalModes) * 100 : 0;
  const manualPercent = totalModes ? (modeManual / totalModes) * 100 : 0;

  const totalEscalations = analyticsData.totalEscalations;
  const { dates, escalations } = analyticsData;
  const peakCount = Math.max(0, ...escalations);
  const peakDate = dates[escalations.indexOf(peakCount)];
  const escalationTickStep = Math.max(4, Math.ceil((36 * escalations.length) / (escalationChartWidth || 200)));

  const sessionsMax = Math.max(...analyticsData.sessions, 1);
  const yAxisMax = Math.max(20, Math.ceil(sessionsMax / 4) * 4);
  const chartWidth = 700;
  const chartHeight = 250;

  const points = analyticsData.sessions.map((value, index) => {
    const x =
      analyticsData.sessions.length > 1
        ? (index / (analyticsData.sessions.length - 1)) * chartWidth
        : 0;
    const y = chartHeight * (1 - value / yAxisMax);
    return [x, y];
  });

  // A one-day range still needs a visible line, including when its count is zero.
  const linePoints = points.length === 1
    ? [points[0], [chartWidth, points[0][1]]]
    : points;
  const polylinePoints = linePoints.map(([x, y]) => `${x},${y}`).join(" ");
  const polygonPoints = `${polylinePoints} ${chartWidth},${chartHeight} 0,${chartHeight}`;

  // Keep labels aligned to their data points and cap density for long ranges.
  const tickCount = Math.min(analyticsData.dates.length, 5);
  const dateTicks = Array.from({ length: tickCount }, (_, tick) => {
    const index = tickCount > 1
      ? Math.round(tick * (analyticsData.dates.length - 1) / (tickCount - 1))
      : 0;
    return { index, label: analyticsData.dates[index] };
  });

  const yAxisLabels = Array.from(
    { length: yAxisMax / 4 + 1 },
    (_, index) => yAxisMax - index * 4
  );
  const tickPosition = (value) => `calc((100% - 28px) * ${1 - value / yAxisMax})`;

  const rangeStart = fetchedRange.start;
  const rangeEnd = fetchedRange.end;

  function openPicker() {
    setDraftStart(toISODate(rangeStart));
    setDraftEnd(toISODate(rangeEnd));
    setPickerOpen(true);
  }

  function applyCustomRange() {
    if (!draftStart || !draftEnd) return;
    const s = new Date(`${draftStart}T00:00:00`);
    const e = new Date(`${draftEnd}T00:00:00`);
    if (s > e) return;
    setCustomRange({ start: s, end: e });
    setPickerOpen(false);
  }

  const insights = getInsights(analyticsData);

  // Stat cards. Field names other than avgResolutionScore, deltas.* and the
  // ones already used elsewhere in this file are assumed — a card shows "—"
  // if the backend field name differs.
  const statCards = [
    {
      key: "sessions",
      label: "Total Sessions",
      value: analyticsData.totalSessions ?? "—",
      delta: analyticsData.deltas?.totalSessions,
      icon: "▤",
      tint: "linear-gradient(135deg, #e0e7ff, #c7d2fe)",
      iconColor: "#4f46e5",
    },
    {
      key: "time",
      label: "Avg Session Time",
      value: formatAvgTime(analyticsData.avgSessionTime),
      delta: analyticsData.deltas?.avgSessionTime,
      icon: "◷",
      tint: "linear-gradient(135deg, #e0f2fe, #bae6fd)",
      iconColor: "#0284c7",
    },
    {
      key: "score",
      label: "Avg Resolution Score",
      value:
        typeof analyticsData.avgResolutionScore === "number"
          ? Math.round(analyticsData.avgResolutionScore)
          : "—",
      delta: analyticsData.deltas?.avgResolutionScore,
      icon: "★",
      tint: "linear-gradient(135deg, #fef3c7, #fde68a)",
      iconColor: "#b45309",
      sub: "out of 100",
    },
    {
      key: "rate",
      label: "Resolution Rate",
      value: formatPercent(analyticsData.resolutionRate),
      delta: analyticsData.deltas?.resolutionRate,
      icon: "↗",
      tint: "linear-gradient(135deg, #d1fae5, #a7f3d0)",
      iconColor: "#047857",
      sub: "of scored sessions",
    },
  ];

  return (
    <main className="analytics-page">
      <style>{THEME_CSS}</style>

      {error && data && (
        <div className="analytics-refresh-warning">
          Couldn't refresh analytics — showing the last loaded data.
        </div>
      )}

      {/* PAGE TITLE + DATE PICKER
          zIndex 10 keeps the popover above content and below the header menus. Aligning the
          row to the bottom keeps the button clear of the header's bell/avatar. */}
      <section
        className="analytics-heading"
        style={{
          position: "relative",
          zIndex: 10,
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 16,
          paddingTop: 56,
          marginBottom: 24,
        }}
      >
        <div>
          <h1>Analytics Overview</h1>
          <p>Track performance, monitor trends, and improve coaching outcomes</p>
        </div>

        <div style={{ position: "relative" }}>
          <button
            className="date-filter"
            onClick={() => (pickerOpen ? setPickerOpen(false) : openPicker())}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              height: 46,
              padding: "0 18px",
              borderRadius: 999,
              border: "1px solid #e6e5f4",
              background: "#ffffff",
              color: "#1e1b4b",
              fontSize: 14,
              fontWeight: 600,
              cursor: "pointer",
              boxShadow: "0 6px 18px rgba(79, 70, 229, 0.10)",
              whiteSpace: "nowrap",
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#4f46e5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="3" />
              <path d="M16 2v4M8 2v4M3 10h18" />
            </svg>
            {formatDate(rangeStart)} – {formatDate(rangeEnd)}
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#64688a"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ transform: pickerOpen ? "rotate(180deg)" : "none", transition: "transform .15s" }}
            >
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>

          {pickerOpen && (
            <>
              {/* Invisible backdrop: click outside to close */}
              <div
                onClick={() => setPickerOpen(false)}
                style={{ position: "fixed", inset: 0, zIndex: 40 }}
              />

              <div
                style={{
                  position: "absolute",
                  top: "calc(100% + 10px)",
                  right: 0,
                  width: "min(92vw, 310px)",
                  background: "#ffffff",
                  border: "1px solid #e6e5f4",
                  borderRadius: 20,
                  padding: 20,
                  boxShadow: "0 24px 48px rgba(30, 27, 75, 0.20)",
                  zIndex: 60,
                  display: "flex",
                  flexDirection: "column",
                  gap: 14,
                  boxSizing: "border-box",
                }}
              >
                <label style={labelStyle}>
                  Start date
                  <input
                    type="date"
                    value={draftStart}
                    max={draftEnd || toISODate(new Date())}
                    onChange={(e) => setDraftStart(e.target.value)}
                    style={dateInputStyle}
                  />
                </label>

                <label style={labelStyle}>
                  End date
                  <input
                    type="date"
                    value={draftEnd}
                    min={draftStart}
                    max={toISODate(new Date())}
                    onChange={(e) => setDraftEnd(e.target.value)}
                    style={dateInputStyle}
                  />
                </label>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "flex-end",
                    gap: 8,
                    marginTop: 2,
                  }}
                >
                  <button
                    onClick={() => setPickerOpen(false)}
                    style={{
                      padding: "9px 16px",
                      borderRadius: 12,
                      border: "1px solid #e6e5f4",
                      background: "#fff",
                      color: "#374063",
                      fontSize: 13,
                      fontWeight: 600,
                      cursor: "pointer",
                      fontFamily: "inherit",
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={applyCustomRange}
                    disabled={!draftStart || !draftEnd || draftStart > draftEnd}
                    style={{
                      padding: "9px 18px",
                      borderRadius: 12,
                      border: "none",
                      background: "linear-gradient(90deg, #4f46e5, #7c3aed)",
                      color: "#fff",
                      fontSize: 13,
                      fontWeight: 700,
                      cursor: "pointer",
                      fontFamily: "inherit",
                      boxShadow: "0 8px 18px rgba(79, 70, 229, 0.30)",
                      opacity: !draftStart || !draftEnd || draftStart > draftEnd ? 0.5 : 1,
                    }}
                  >
                    Apply
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </section>

      {/* STAT CARDS — zIndex 1 < heading's 10, so the popover opens on top. */}
      <section
        style={{
          position: "relative",
          zIndex: 1,
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
          gap: 18,
          marginBottom: 22,
        }}
      >
        {statCards.map((card) => (
          <div
            key={card.key}
            className="stat-card"
            style={{
              background: "#ffffff",
              borderRadius: 22,
              padding: "22px 24px",
              display: "flex",
              alignItems: "center",
              gap: 16,
              boxShadow: "0 6px 20px rgba(60, 60, 120, 0.06)",
              border: "1px solid #e6e5f4",
              minWidth: 0,
              minHeight: 128,
            }}
          >
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: 18,
                background: card.tint,
                color: card.iconColor,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 24,
                fontWeight: 700,
                flexShrink: 0,
                position: "relative",
                zIndex: 1,
              }}
            >
              {card.icon}
            </div>

            <div
              style={{
                minWidth: 0,
                display: "flex",
                flexDirection: "column",
                gap: 2,
                position: "relative",
                zIndex: 1,
              }}
            >
              <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: "#64688a" }}>
                {card.label}
              </p>
              <h2
                style={{
                  margin: 0,
                  fontSize: 32,
                  fontWeight: 800,
                  letterSpacing: "-0.02em",
                  color: "#1e1b4b",
                  lineHeight: 1.15,
                }}
              >
                {card.value}
              </h2>
              <div
                style={{
                  minHeight: 24,
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  flexWrap: "wrap",
                  marginTop: 2,
                }}
              >
                {card.sub && (
                  <span style={{ fontSize: 12, fontWeight: 500, color: "#9498b4" }}>
                    {card.sub}
                  </span>
                )}
                {card.delta &&
                  (card.delta.isNew ? (
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 800,
                        letterSpacing: "0.04em",
                        color: "#4338ca",
                        background: "#e0e7ff",
                        padding: "3px 9px",
                        borderRadius: 999,
                      }}
                    >
                      NEW
                    </span>
                  ) : (
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 800,
                        padding: "3px 9px",
                        borderRadius: 999,
                        color: card.delta.value >= 0 ? "#047857" : "#be123c",
                        background: card.delta.value >= 0 ? "#d1fae5" : "#ffe4e6",
                      }}
                    >
                      {card.delta.value >= 0 ? "↑" : "↓"} {Math.abs(card.delta.value).toFixed(1)}%
                    </span>
                  ))}
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* MAIN CHART ROW */}
      <section className="analytics-grid-large" style={{ position: "relative", zIndex: 1 }}>
        {/* SESSIONS OVER TIME */}
        <div className="analytics-card sessions-card">
          <div className="card-header">
            <h3>Sessions Over Time</h3>

          </div>

          <div className="line-chart">
            <div className="chart-y-axis">
              {yAxisLabels.map((label) => (
                <span key={label} style={{ position: "absolute", right: 0, top: tickPosition(label), transform: "translateY(-50%)" }}>{label}</span>
              ))}
            </div>

            <div className="chart-area">
              {yAxisLabels.map((label) => (
                <div key={label} className="grid-line" style={{ top: tickPosition(label) }} />
              ))}

              <svg
                className="sessions-svg"
                viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient id="sessionGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
                  </linearGradient>
                  <linearGradient id="sessionLine" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#4f46e5" />
                    <stop offset="100%" stopColor="#7c3aed" />
                  </linearGradient>
                </defs>

                <polygon points={polygonPoints} fill="url(#sessionGradient)" />

                <polyline
                  points={polylinePoints}
                  fill="none"
                  stroke="url(#sessionLine)"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                />

                {points.map(([x, y], index) => (
                  <circle
                    key={index}
                    cx={x}
                    cy={y}
                    r="4.5"
                    fill="#ffffff"
                    stroke="#4f46e5"
                    strokeWidth="2.5"
                    vectorEffect="non-scaling-stroke"
                  />
                ))}
              </svg>

              <div className="chart-dates">
                {dateTicks.map(({ index, label }, tick) => {
                  const month = label.slice(3);
                  const previousMonth = dateTicks[tick - 1]?.label.slice(3);
                  return (
                    <span
                      key={index}
                      style={{
                        position: "absolute",
                        left: `${analyticsData.dates.length > 1 ? index / (analyticsData.dates.length - 1) * 100 : 0}%`,
                        bottom: 0,
                        transform: tick === 0 ? "none" : tick === tickCount - 1 ? "translateX(-100%)" : "translateX(-50%)",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {month === previousMonth ? label.slice(0, 2) : label}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* SESSIONS BY MODE */}
        <div className="analytics-card mode-card">
          <div className="card-header">
            <h3>Sessions by Mode</h3>
          </div>

          <div className="mode-content">
            <div
              className="donut-chart"
              style={{
                background: `conic-gradient(
                  #4f46e5 0 ${simulatorPercent}%,
                  #0ea5e9 ${simulatorPercent}% 100%
                )`,
              }}
            >
              <div className="donut-center">
                <strong>{totalModes}</strong>
                <span>Total</span>
              </div>
            </div>

            <div className="mode-legend">
              <div className="legend-item">
                <span className="legend-dot purple-dot"></span>
                <div>
                  <strong>Simulator Mode</strong>
                  <p>
                    {modeSimulator} ({simulatorPercent.toFixed(1)}%)
                  </p>
                </div>
              </div>

              <div className="legend-item">
                <span className="legend-dot blue-dot"></span>
                <div>
                  <strong>Manual Mode</strong>
                  <p>
                    {modeManual} ({manualPercent.toFixed(1)}%)
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="replay-views-note">
            <span className="legend-dot green-dot"></span>
            Replay Views: <strong>{analyticsData.replayViews}</strong>
          </div>
        </div>
      </section>

      {/* BOTTOM ROW */}
      <section className="analytics-grid-bottom" style={{ position: "relative", zIndex: 1 }}>
        {/* SENTIMENT */}
        <div className="analytics-card sentiment-card flex h-full min-h-0 flex-col overflow-hidden">
          <div className="card-header">
            <h3>Sentiment Overview</h3>
          </div>

          <div className="flex min-h-0 flex-1 items-center gap-2 px-2 min-[1450px]:gap-5">
            <svg
              className="block h-auto max-w-[calc(100%-9rem)] shrink-0"
              width="140"
              height="140"
              viewBox="0 0 140 140"
              aria-hidden="true"
            >
              <g fill="none" strokeWidth="12" transform="rotate(-90 70 70)">
                <circle cx="70" cy="70" r="62" stroke="#eef0f8" />
                {visibleSentimentSegments.map(({ label, value, color }, index) => {
                  const precedingTotal = visibleSentimentSegments
                    .slice(0, index)
                    .reduce((total, segment) => total + segment.value, 0);
                  const length = (value / sentimentTotal) * 100;
                  const offset = (precedingTotal / sentimentTotal) * 100;
                  return (
                    <circle
                      key={label}
                      cx="70"
                      cy="70"
                      r="62"
                      pathLength="100"
                      stroke={color}
                      strokeDasharray={`${length} ${100 - length}`}
                      strokeDashoffset={-offset}
                    />
                  );
                })}
              </g>
              <text x="70" y="69" textAnchor="middle" fill="var(--ink)" fontSize="23" fontWeight="800">
                {sentiment.positive}%
              </text>
              <text x="70" y="88" textAnchor="middle" fill="var(--muted)" fontSize="12" fontWeight="600">
                Positive
              </text>
            </svg>

            <div className="sentiment-list gap-4 gap-x-1">
              <div className="sentiment-row">
                <div className="sentiment-title w-20">
                  <span className="sentiment-icon positive-icon">↑</span>
                  <span>Positive</span>
                </div>

                <div className="progress h-2.5">
                  <div
                    className="progress-fill green-fill"
                    style={{ width: `${analyticsData.sentiment.positive}%` }}
                  ></div>
                </div>

                <strong>{analyticsData.sentiment.positive}%</strong>
              </div>

              <div className="sentiment-row">
                <div className="sentiment-title w-20">
                  <span className="sentiment-icon neutral-icon">—</span>
                  <span>Neutral</span>
                </div>

                <div className="progress h-2.5">
                  <div
                    className="progress-fill blue-fill"
                    style={{ width: `${analyticsData.sentiment.neutral}%` }}
                  ></div>
                </div>

                <strong>{analyticsData.sentiment.neutral}%</strong>
              </div>

              <div className="sentiment-row">
                <div className="sentiment-title w-20">
                  <span className="sentiment-icon negative-icon">↓</span>
                  <span>Negative</span>
                </div>

                <div className="progress h-2.5">
                  <div
                    className="progress-fill orange-fill"
                    style={{ width: `${analyticsData.sentiment.negative}%` }}
                  ></div>
                </div>

                <strong>{analyticsData.sentiment.negative}%</strong>
              </div>
            </div>
          </div>

          <p className="mx-3 mt-auto border-t border-[var(--border)] pt-3 pb-3 text-sm text-[var(--muted)]">
            Dominant mood:{" "}
            <strong className="font-semibold text-[var(--ink)]">
              {sentimentTotal > 0 ? dominantMood.label : "—"}
            </strong>
          </p>
        </div>

        {/* ESCALATIONS */}
        <div className="analytics-card escalation-card flex h-full min-h-0 flex-col overflow-hidden">
          <div className="card-header">
            <h3>Escalations Over Time</h3>
          </div>

          <div
            ref={measureEscalationChart}
            className="bar-chart flex min-h-0 flex-1"
            style={{ "--day-count": escalations.length || 1 }}
          >
            {escalations.map((value, index) => (
              <div className="bar-column min-w-0 flex-1" key={index} title={`${dates[index]}: ${value}`}>
                {value > 0 ? (
                  <div className="bar" style={{ height: `${(value / peakCount) * 100}%` }}>
                    <span className="bar-value">{value}</span>
                  </div>
                ) : (
                  <div className="bar-stub" />
                )}
                {index % escalationTickStep === 0 && <span className="bar-date">{dates[index]}</span>}
              </div>
            ))}
          </div>

          <div className="total-escalations">
            <span>
              Total Escalations:
              <strong style={{ color: totalEscalations > 0 ? "#be123c" : "#047857" }}>
                {totalEscalations}
              </strong>
            </span>
            {peakDate && <span>Peak day: {peakDate} ({peakCount})</span>}
          </div>
        </div>

        {/* KEY INSIGHTS */}
        <div className="analytics-card insights-card">
          <div className="card-header">
            <h3>Key Insights</h3>
          </div>

          {insights.map((insight, i) => (
            <div className="insight" key={i}>
              <div className={`insight-icon ${insight.color}-insight`}>{insight.icon}</div>
              <div>
                <strong>{insight.title}</strong>
                <p>{insight.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="analytics-info">
        <span>ⓘ</span>
        Analytics are updated in real-time. All times are shown in your local timezone.
      </div>
    </main>
  );
}

export default Analytics;
