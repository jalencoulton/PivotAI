import { useMemo, type CSSProperties } from "react";
import { jsPDF } from "jspdf";

// Renders the optimizer's plain-text resume as an A4 page that matches the
// reference resume exactly: Times 10pt body, 18pt bold centered name, 34pt side
// margins, 0.75pt rules under the contact line and each section heading, bold
// company with italic title and a right-aligned date, and hanging-indent bullets.
// The same layout feeds the on-screen preview and the PDF download, so they match.

const PAGE_W = 595.28;
const PAGE_H = 841.89;
const MARGIN_X = 34;
const CONTENT_RIGHT = PAGE_W - MARGIN_X;
const BULLET_INDENT = 11;
const BODY_SIZE = 10;
const NAME_SIZE = 18;
const TOP_BASELINE = 38.8;
const BOTTOM_LIMIT = PAGE_H - 30;
const RULE_WIDTH = 0.75;

// Baseline-to-baseline spacing measured from the reference PDF.
const PITCH = 12.6;
const PARAGRAPH_PITCH = 11.57;
const RULE_BELOW_BASELINE = 3.6;
const AFTER_RULE = 11.7;
const BEFORE_HEADING = 21.9;
const BEFORE_ROLE = 13.9;
const ROLE_TO_BULLET = 12.3;
const PARAGRAPH_TO_LABEL = 18.2;

type Style = "normal" | "bold" | "italic";
type Run = { text: string; style: Style };

type Block =
  | { kind: "name"; text: string }
  | { kind: "contact"; text: string }
  | { kind: "heading"; text: string }
  | { kind: "role"; runs: Run[]; date: string }
  | { kind: "bullet"; runs: Run[] }
  | { kind: "labeled"; runs: Run[] }
  | { kind: "paragraph"; runs: Run[] };

export type LaidOutLine = {
  page: number;
  baseline: number;
  x: number;
  size: number;
  align: "left" | "center" | "right";
  runs: Run[];
};
export type LaidOutRule = { page: number; y: number };
export type ResumeLayout = { pages: number; lines: LaidOutLine[]; rules: LaidOutRule[] };

const DATE_SEGMENT = /^(?:(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s+)?(?:19|20)\d{2}(?:\s*(?:-|–|—|to)\s*(?:(?:(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s+)?(?:19|20)\d{2}|present|current))?$/i;

function isHeading(line: string): boolean {
  return line.length <= 50 && /^[A-Z][A-Z0-9 &/,'()-]+$/.test(line) && /[A-Z]{3}/.test(line);
}

function splitDate(line: string): { body: string; date: string } | null {
  const idx = line.lastIndexOf(" | ");
  if (idx < 0) return null;
  const date = line.slice(idx + 3).trim();
  if (!DATE_SEGMENT.test(date)) return null;
  // The reference resume sets date ranges with an en dash ("Jun 2026 – Present").
  return { body: line.slice(0, idx).trim(), date: date.replace(/\s+(?:-|—)\s+/, " – ") };
}

export function parseResume(text: string): Block[] {
  const lines = text
    .replace(/\r/g, "")
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !/^[-_=]{3,}$/.test(l));

  const blocks: Block[] = [];
  let section = "";
  lines.forEach((line, i) => {
    if (i === 0) {
      blocks.push({ kind: "name", text: line });
      return;
    }
    if (i === 1 && /@|\||\d{3}.?\d{3}.?\d{4}|linkedin/i.test(line)) {
      blocks.push({ kind: "contact", text: line });
      return;
    }
    if (isHeading(line)) {
      section = line;
      blocks.push({ kind: "heading", text: line });
      return;
    }
    const bullet = line.match(/^[-•*▪●]\s+(.*)$/);
    if (bullet) {
      blocks.push({ kind: "bullet", runs: [{ text: bullet[1], style: "normal" }] });
      return;
    }
    const dated = splitDate(line);
    if (dated && section) {
      if (/EDUCATION/.test(section)) {
        const cut = dated.body.indexOf(" - ");
        const runs: Run[] =
          cut > 0
            ? [
                { text: dated.body.slice(0, cut), style: "bold" },
                { text: dated.body.slice(cut), style: "normal" }
              ]
            : [{ text: dated.body, style: "bold" }];
        blocks.push({ kind: "role", runs, date: dated.date });
        return;
      }
      const parts = dated.body.split(" | ");
      const runs: Run[] = [{ text: parts[0], style: "bold" }];
      if (parts.length > 1) {
        runs.push({ text: " | ", style: "normal" });
        runs.push({ text: parts.slice(1).join(" | "), style: "italic" });
      }
      blocks.push({ kind: "role", runs, date: dated.date });
      return;
    }
    const labeled = line.match(/^([A-Z][^:|]{1,45}:)\s+(.+)$/);
    if (labeled) {
      blocks.push({
        kind: "labeled",
        runs: [
          { text: labeled[1], style: "bold" },
          { text: " " + labeled[2], style: "normal" }
        ]
      });
      return;
    }
    blocks.push({ kind: "paragraph", runs: [{ text: line, style: "normal" }] });
  });
  return blocks;
}

// jsPDF's built-in Times has no glyphs outside WinAnsi; map the common ones.
function pdfSafe(s: string): string {
  return s
    .replace(/[\u2010\u2011\u2012]/g, "-")
    .replace(/[\u00A0\u2007\u202F]/g, " ")
    .replace(/[▪●]/g, "•");
}

function setStyle(pdf: jsPDF, style: Style, size: number) {
  pdf.setFont("times", style);
  pdf.setFontSize(size);
}

function measure(pdf: jsPDF, text: string, style: Style, size: number): number {
  setStyle(pdf, style, size);
  return pdf.getTextWidth(pdfSafe(text));
}

// Word-wraps styled runs into lines no wider than maxWidth.
function wrapRuns(pdf: jsPDF, runs: Run[], maxWidth: number, size: number): Run[][] {
  type Token = { text: string; style: Style; space: boolean };
  const tokens: Token[] = [];
  for (const run of runs) {
    const parts = run.text.split(/( +)/);
    for (const part of parts) {
      if (!part) continue;
      if (part.startsWith(" ")) {
        tokens.push({ text: " ", style: run.style, space: true });
        continue;
      }
      // Allow a break after a hyphen inside a word ("Cross-" / "Functional"), as Word does.
      for (const piece of part.split(/(?<=[A-Za-z]-)(?=[A-Za-z])/)) {
        tokens.push({ text: piece, style: run.style, space: false });
      }
    }
  }

  const lines: Run[][] = [];
  let current: Token[] = [];
  let width = 0;
  const flush = () => {
    while (current.length && current[current.length - 1].space) current.pop();
    if (current.length) lines.push(mergeTokens(current));
    current = [];
    width = 0;
  };
  for (const token of tokens) {
    if (token.space && current.length === 0) continue;
    const w = measure(pdf, token.text, token.style, size);
    if (!token.space && width + w > maxWidth && current.length) {
      flush();
    }
    current.push(token);
    width += w;
  }
  flush();
  return lines.length ? lines : [[{ text: "", style: "normal" }]];
}

function mergeTokens(tokens: { text: string; style: Style }[]): Run[] {
  const out: Run[] = [];
  for (const t of tokens) {
    const last = out[out.length - 1];
    if (last && last.style === t.style) last.text += t.text;
    else out.push({ text: t.text, style: t.style });
  }
  return out;
}

export function layoutResume(pdf: jsPDF, text: string): ResumeLayout {
  const blocks = parseResume(text);
  const lines: LaidOutLine[] = [];
  const rules: LaidOutRule[] = [];
  let page = 0;
  let y = 0;
  let prev: Block["kind"] | "rule" | null = null;
  const contentWidth = CONTENT_RIGHT - MARGIN_X;

  const advance = (gap: number) => {
    y += gap;
    if (y > BOTTOM_LIMIT) {
      page += 1;
      y = TOP_BASELINE + 3;
    }
  };

  for (const block of blocks) {
    // Gap from the previous block's last baseline to this block's first baseline.
    let gap = PITCH;
    if (prev === "rule") gap = AFTER_RULE;
    else if (block.kind === "heading") gap = BEFORE_HEADING;
    else if (block.kind === "role" && prev !== "heading") gap = BEFORE_ROLE;
    else if (block.kind === "bullet" && prev === "role") gap = ROLE_TO_BULLET;
    else if (block.kind === "labeled" && prev === "paragraph") gap = PARAGRAPH_TO_LABEL;
    else if (block.kind === "contact") gap = 13.2;

    if (block.kind === "name") {
      y = TOP_BASELINE;
      lines.push({ page, baseline: y, x: PAGE_W / 2, size: NAME_SIZE, align: "center", runs: [{ text: block.text, style: "bold" }] });
      prev = "name";
      continue;
    }
    if (prev === null) y = TOP_BASELINE - gap;
    advance(gap);

    if (block.kind === "contact") {
      const wrapped = wrapRuns(pdf, [{ text: block.text, style: "normal" }], contentWidth, BODY_SIZE);
      wrapped.forEach((runs, i) => {
        if (i > 0) advance(PITCH);
        lines.push({ page, baseline: y, x: PAGE_W / 2, size: BODY_SIZE, align: "center", runs });
      });
      rules.push({ page, y: y + RULE_BELOW_BASELINE });
      y += RULE_BELOW_BASELINE;
      prev = "rule";
      continue;
    }

    if (block.kind === "heading") {
      lines.push({ page, baseline: y, x: MARGIN_X, size: BODY_SIZE, align: "left", runs: [{ text: block.text, style: "bold" }] });
      rules.push({ page, y: y + RULE_BELOW_BASELINE });
      y += RULE_BELOW_BASELINE;
      prev = "rule";
      continue;
    }

    if (block.kind === "role") {
      const dateWidth = block.date ? measure(pdf, block.date, "normal", BODY_SIZE) + 2 : 0;
      const wrapped = wrapRuns(pdf, block.runs, contentWidth - dateWidth, BODY_SIZE);
      wrapped.forEach((runs, i) => {
        if (i > 0) advance(PITCH);
        lines.push({ page, baseline: y, x: MARGIN_X, size: BODY_SIZE, align: "left", runs });
        if (i === 0 && block.date) {
          lines.push({ page, baseline: y, x: CONTENT_RIGHT, size: BODY_SIZE, align: "right", runs: [{ text: block.date, style: "normal" }] });
        }
      });
      prev = "role";
      continue;
    }

    if (block.kind === "bullet") {
      const wrapped = wrapRuns(pdf, block.runs, contentWidth - BULLET_INDENT, BODY_SIZE);
      wrapped.forEach((runs, i) => {
        if (i > 0) advance(PITCH);
        if (i === 0) {
          lines.push({ page, baseline: y, x: MARGIN_X, size: BODY_SIZE, align: "left", runs: [{ text: "•", style: "normal" }] });
        }
        lines.push({ page, baseline: y, x: MARGIN_X + BULLET_INDENT, size: BODY_SIZE, align: "left", runs });
      });
      prev = "bullet";
      continue;
    }

    const leading = block.kind === "paragraph" ? PARAGRAPH_PITCH : PITCH;
    const wrapped = wrapRuns(pdf, block.runs, contentWidth, BODY_SIZE);
    wrapped.forEach((runs, i) => {
      if (i > 0) advance(leading);
      lines.push({ page, baseline: y, x: MARGIN_X, size: BODY_SIZE, align: "left", runs });
    });
    prev = block.kind;
  }

  return { pages: page + 1, lines, rules };
}

function newMeasurePdf(): jsPDF {
  return new jsPDF({ orientation: "portrait", unit: "pt", format: "a4" });
}

export function buildResumePdf(text: string): jsPDF {
  const pdf = newMeasurePdf();
  const layout = layoutResume(pdf, text);
  for (let p = 0; p < layout.pages; p++) {
    if (p > 0) pdf.addPage("a4", "portrait");
    pdf.setTextColor(0, 0, 0);
    pdf.setDrawColor(0, 0, 0);
    pdf.setLineWidth(RULE_WIDTH);
    for (const rule of layout.rules.filter((r) => r.page === p)) {
      pdf.line(MARGIN_X, rule.y, CONTENT_RIGHT, rule.y);
    }
    for (const line of layout.lines.filter((l) => l.page === p)) {
      const total = line.runs.reduce((sum, r) => sum + measure(pdf, r.text, r.style, line.size), 0);
      let x = line.align === "center" ? line.x - total / 2 : line.align === "right" ? line.x - total : line.x;
      for (const run of line.runs) {
        setStyle(pdf, run.style, line.size);
        pdf.text(pdfSafe(run.text), x, line.baseline);
        x += pdf.getTextWidth(pdfSafe(run.text));
      }
    }
  }
  return pdf;
}

export function downloadResumePdf(text: string, fileName: string) {
  buildResumePdf(text).save(fileName);
}

const FONT_STACK = '"Times New Roman", "Liberation Serif", Tinos, Times, serif';
// With line-height 1, Times-metric fonts put the baseline about 0.8375em below the box top.
const BASELINE_OFFSET = 0.8375;

export function ResumePreview({ text }: { text: string }) {
  const layout = useMemo(() => layoutResume(newMeasurePdf(), text), [text]);

  return (
    <div className="overflow-x-auto">
      <div className="flex flex-col items-center gap-4 min-w-fit">
        {Array.from({ length: layout.pages }, (_, p) => (
          <div
            key={p}
            className="relative bg-white text-black shadow-sm border border-gray-200 shrink-0"
            style={{ width: `${PAGE_W}pt`, height: `${PAGE_H}pt`, fontFamily: FONT_STACK }}
          >
            {layout.rules
              .filter((r) => r.page === p)
              .map((rule, i) => (
                <div
                  key={`r${i}`}
                  className="absolute bg-black"
                  style={{ left: `${MARGIN_X}pt`, width: `${CONTENT_RIGHT - MARGIN_X}pt`, top: `${rule.y - RULE_WIDTH / 2}pt`, height: `${RULE_WIDTH}pt` }}
                />
              ))}
            {layout.lines
              .filter((l) => l.page === p)
              .map((line, i) => {
                const top = line.baseline - line.size * BASELINE_OFFSET;
                const pos: CSSProperties =
                  line.align === "center"
                    ? { left: 0, width: `${PAGE_W}pt`, textAlign: "center" }
                    : line.align === "right"
                      ? { right: `${PAGE_W - line.x}pt`, textAlign: "right" }
                      : { left: `${line.x}pt` };
                return (
                  <div
                    key={`l${i}`}
                    className="absolute whitespace-pre"
                    style={{ ...pos, top: `${top}pt`, fontSize: `${line.size}pt`, lineHeight: 1 }}
                  >
                    {line.runs.map((run, j) => (
                      <span
                        key={j}
                        style={{ fontWeight: run.style === "bold" ? 700 : 400, fontStyle: run.style === "italic" ? "italic" : "normal" }}
                      >
                        {run.text}
                      </span>
                    ))}
                  </div>
                );
              })}
          </div>
        ))}
      </div>
    </div>
  );
}
