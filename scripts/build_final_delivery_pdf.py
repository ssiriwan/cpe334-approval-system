r"""
CPE 334 Final Project Delivery — Self-Contained LaTeX PDF Builder (Issue #107)

Assembles Parts A–E and Appendices A–F directly from repository Markdown
sources and PNG evidence screenshots into a clean, publication-grade LaTeX
document with automatic internal page references (\pageref) and compiles via
pdflatex (2 passes for exact page numbers).

Usage:
    python scripts/build_final_delivery_pdf.py
"""

from __future__ import annotations

import os
import re
import subprocess
import sys

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
OUT_DIR = os.path.join(BASE_DIR, "docs", "final")
TEX_PATH = os.path.join(OUT_DIR, "final_delivery.tex")
PDF_NAME = "final_sec1_pluakdaeng.pdf"

# Map Unicode characters to safe ASCII for lstlisting code blocks
CODE_UNICODE_MAP = {
    "├": "|--",
    "│": "|",
    "─": "-",
    "└": "+--",
    "┌": "+",
    "┐": "+",
    "┘": "+",
    "┬": "+",
    "┴": "+",
    "┼": "+",
    "►": ">",
    "◄": "<",
    "▼": "v",
    "▲": "^",
    "→": "->",
    "←": "<-",
    "↔": "<->",
    "⇒": "=>",
    "✓": "[PASS]",
    "✔": "[PASS]",
    "✅": "[PASS]",
    "❌": "[FAIL]",
    "≥": ">=",
    "≤": "<=",
    "≠": "!=",
    "·": "*",
    "•": "*",
    "—": "--",
    "–": "-",
    "…": "...",
    "’": "'",
    "‘": "'",
    "“": '"',
    "”": '"',
    "☑": "[x]",
    "☐": "[ ]",
    "\u00a0": " ",
    "\u200b": "",
    "ปลวกแดง": "Pluak Daeng",
    "ทีมปลวกแดง": "Team Pluak Daeng",
}

# Map Unicode characters to safe LaTeX for prose / tables (XeLaTeX preserves native Thai!)
PROSE_UNICODE_MAP = {
    "§": r"\S{}",
    "✓": r"\checkmark{}",
    "✔": r"\checkmark{}",
    "✅": r"\checkmark{}",
    "❌": r"$\times$",
    "☑": r"$\boxtimes$",
    "☐": r"$\square$",
    "→": r"$\to$",
    "←": r"$\leftarrow$",
    "↔": r"$\leftrightarrow$",
    "⇒": r"$\Rightarrow$",
    "≥": r"$\ge$",
    "≤": r"$\le$",
    "≠": r"$\ne$",
    "·": r"$\cdot$",
    "•": r"$\bullet$",
    "—": "---",
    "–": "--",
    "…": r"\ldots{}",
    "’": "'",
    "‘": "`",
    "“": "``",
    "”": "''",
    "\u00a0": " ",
    "\u200b": "",
    "├": "|--",
    "│": "|",
    "─": "-",
    "└": "+--",
    "►": "$>$",
}


def sanitize_code_line(line: str) -> str:
    """Convert non-ASCII characters in verbatim code blocks to clean ASCII."""
    for src, dst in CODE_UNICODE_MAP.items():
        line = line.replace(src, dst)
    # Strip any remaining non-ASCII safely so pdflatex never errors
    return "".join(ch if ord(ch) < 128 else "?" for ch in line)


def escape_latex_text(text: str) -> str:
    """Escape LaTeX special characters while preserving native Thai for XeLaTeX."""
    if not text:
        return ""
    text = text.replace("\\", r"\textbackslash{}")

    specials = [
        ("&", r"\&"),
        ("%", r"\%"),
        ("$", r"\$"),
        ("#", r"\#"),
        ("_", r"\_"),
        ("{", r"\{"),
        ("}", r"\}"),
        ("~", r"\textasciitilde{}"),
        ("^", r"\textasciicircum{}"),
        ("/", r"/\allowbreak{}"),
    ]
    for orig, rep in specials:
        text = text.replace(orig, rep)

    for orig, rep in PROSE_UNICODE_MAP.items():
        text = text.replace(orig, rep)

    # Keep ASCII + Thai block (U+0E00..U+0E7F) natively for XeLaTeX
    cleaned = []
    for ch in text:
        cp = ord(ch)
        if cp < 128 or (0x0E00 <= cp <= 0x0E7F):
            cleaned.append(ch)
        else:
            cleaned.append(" ")
    return "".join(cleaned)


def format_inline_code(code_str: str) -> str:
    """Render inline code inheriting ambient font size with breakable punctuation."""
    s = sanitize_code_line(code_str)
    # Break long 40-char hex SHAs/digests every 16 chars so narrow table cells never overflow
    s = re.sub(r"([0-9a-f]{16})(?=[0-9a-f]{12,})", r"\1XYZBRKXYZ", s)
    s = s.replace("\\", r"\textbackslash{}")
    for orig, rep in [
        ("{", r"\{"),
        ("}", r"\}"),
        ("%", r"\%"),
        ("#", r"\#"),
        ("&", r"\&"),
        ("$", r"\$"),
        ("~", r"\textasciitilde{}"),
        ("^", r"\textasciicircum{}"),
        ("_", r"\_\allowbreak{}"),
        ("/", r"/\allowbreak{}"),
        ("-", r"-\allowbreak{}"),
        (".", r".\allowbreak{}"),
        (":", r":\allowbreak{}"),
        (",", r",\allowbreak{}"),
        ("(", r"(\allowbreak{}"),
    ]:
        s = s.replace(orig, rep)
    s = s.replace("XYZBRKXYZ", r"\allowbreak{}")
    return rf"{{\ttfamily {s}}}"


def escape_href_url(url: str) -> str:
    """Escape characters that break LaTeX \\href first argument."""
    return url.replace("%", r"\%").replace("#", r"\#").replace("_", r"\_")


def convert_inline(line: str) -> str:
    """Convert Markdown inline syntax (code, links, bold, italic, br) to LaTeX."""
    # Protect inline code first
    code_spans: list[str] = []

    def save_code(m: re.Match[str]) -> str:
        idx = len(code_spans)
        code_spans.append(m.group(1))
        return f"XYZCODE{idx}XYZ"

    line = re.sub(r"`([^`]+)`", save_code, line)

    # Convert HTML <br> / <br/> tags inside Markdown tables
    line = re.sub(r"<br\s*/?>", "XYZBRXYZ", line, flags=re.IGNORECASE)

    # Protect Markdown links [text](url)
    links: list[tuple[str, str]] = []

    def save_link(m: re.Match[str]) -> str:
        idx = len(links)
        links.append((m.group(1), m.group(2)))
        return f"XYZLINK{idx}XYZ"

    line = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", save_link, line)

    # Protect angle-bracket bare URLs <https://...>
    bare_urls: list[str] = []

    def save_bare_url(m: re.Match[str]) -> str:
        idx = len(bare_urls)
        bare_urls.append(m.group(1))
        return f"XYZBAREURL{idx}XYZ"

    line = re.sub(r"<(https?://[^>]+)>", save_bare_url, line)

    # Escape plain prose
    line = escape_latex_text(line)

    # Bold & italic (non-greedy)
    line = re.sub(r"\*\*([^*]+?)\*\*", r"\\textbf{\1}", line)
    line = re.sub(r"(?<!\*)\*([^*]+?)\*(?!\*)", r"\\textit{\1}", line)

    # Restore line breaks
    line = line.replace("XYZBRXYZ", r"\newline ")

    # Restore Markdown links
    for idx, (text, url) in enumerate(links):
        esc_text = escape_latex_text(text)
        placeholder = f"XYZLINK{idx}XYZ"
        if url.startswith(("http://", "https://")):
            safe_url = escape_href_url(url)
            line = line.replace(placeholder, rf"\href{{{safe_url}}}{{{esc_text}}}")
        else:
            line = line.replace(placeholder, rf"\textit{{{esc_text}}}")

    # Restore angle-bracket URLs
    for idx, url in enumerate(bare_urls):
        safe_url = escape_href_url(url)
        line = line.replace(f"XYZBAREURL{idx}XYZ", rf"\url{{{safe_url}}}")

    # Restore inline code spans
    for idx, code_content in enumerate(code_spans):
        line = line.replace(f"XYZCODE{idx}XYZ", format_inline_code(code_content))

    return line


def split_md_table_row(line: str) -> list[str]:
    """Split a Markdown table row while ignoring escaped pipes."""
    t = line.strip()
    if t.startswith("|"):
        t = t[1:]
    if t.endswith("|"):
        t = t[:-1]
    parts = re.split(r"(?<!\\)\|", t)
    return [p.replace(r"\|", "|").strip() for p in parts]


def parse_markdown_to_latex(md_content: str, section_offset: int = 0) -> str:
    """Convert Markdown text to clean, breakable LaTeX."""
    lines = md_content.splitlines()
    output: list[str] = []

    in_code_block = False
    code_lines: list[str] = []

    in_table = False
    table_lines: list[str] = []

    in_list = False
    list_type: str | None = None

    def flush_list() -> None:
        nonlocal in_list, list_type
        if in_list:
            output.append(f"\\end{{{list_type}}}")
            in_list = False
            list_type = None

    def flush_table() -> None:
        nonlocal in_table, table_lines
        if not in_table or not table_lines:
            in_table = False
            table_lines = []
            return

        rows = [split_md_table_row(tl) for tl in table_lines]
        if len(rows) < 2:
            in_table = False
            table_lines = []
            return

        header = rows[0]
        is_sep = all(re.match(r"^:?-{2,}:?$", c.replace(" ", "")) for c in rows[1] if c)
        data_rows = rows[2:] if is_sep else rows[1:]
        num_cols = len(header)
        if num_cols == 0:
            in_table = False
            table_lines = []
            return

        # Compute balanced column widths using capped average/max content lengths
        col_scores = [max(4, min(28, len(h) + 2)) for h in header]
        for row in data_rows:
            for ci, cell in enumerate(row[:num_cols]):
                plain = re.sub(r"`|\*\*|\*|<br\s*/?>", "", cell)
                col_scores[ci] = max(col_scores[ci], min(42, len(plain)))

        # Keep table comfortably inside A4 18.0 cm text width (left/right 1.5 cm)
        usable_cm = max(14.5, 17.6 - (num_cols * 0.24))
        total_score = sum(col_scores) or 1
        min_w = 1.05 if num_cols >= 7 else 1.35
        raw_widths = [max(min_w, usable_cm * (s / total_score)) for s in col_scores]
        scale = usable_cm / sum(raw_widths)
        norm_widths = [w * scale for w in raw_widths]

        col_spec = "@{}" + "".join(f"L{{{w:.2f}cm}}" for w in norm_widths) + "@{}"
        font_cmd = r"\scriptsize" if num_cols >= 7 else r"\footnotesize"

        output.append(r"\begingroup")
        output.append(font_cmd)
        output.append(rf"\begin{{longtable}}{{{col_spec}}}")
        output.append(r"\toprule")
        header_tex = [rf"\textbf{{{convert_inline(h)}}}" for h in header]
        output.append(" & ".join(header_tex) + r" \\")
        output.append(r"\midrule")
        output.append(r"\endhead")
        output.append(r"\bottomrule")
        output.append(r"\endfoot")

        for row in data_rows:
            padded = row[:num_cols] + [""] * max(0, num_cols - len(row))
            row_tex = [convert_inline(c) for c in padded]
            output.append(" & ".join(row_tex) + r" \\")

        output.append(r"\end{longtable}")
        output.append(r"\endgroup")

        in_table = False
        table_lines = []

    for line in lines:
        stripped = line.strip()

        # Fenced code blocks
        if stripped.startswith("```"):
            if in_code_block:
                output.append(r"\begin{lstlisting}")
                output.extend(sanitize_code_line(cl) for cl in code_lines)
                output.append(r"\end{lstlisting}")
                code_lines = []
                in_code_block = False
            else:
                flush_list()
                flush_table()
                in_code_block = True
                code_lines = []
            continue

        if in_code_block:
            code_lines.append(line)
            continue

        # Tables
        if stripped.startswith("|") and "|" in stripped[1:]:
            flush_list()
            in_table = True
            table_lines.append(stripped)
            continue
        elif in_table:
            flush_table()

        if not stripped:
            flush_list()
            output.append("")
            continue

        # Horizontal rule
        if stripped in ("---", "***", "___"):
            flush_list()
            output.append(r"\vspace{2pt}\hrule height 0.5pt\vspace{4pt}")
            continue

        # Headings
        if stripped.startswith("#"):
            flush_list()
            m = re.match(r"^(#+)\s+(.*)", stripped)
            if m:
                level = len(m.group(1)) + section_offset
                title = convert_inline(m.group(2).strip())
                if level <= 1:
                    output.append(rf"\section*{{{title}}}")
                elif level == 2:
                    output.append(rf"\subsection*{{{title}}}")
                elif level == 3:
                    output.append(rf"\subsubsection*{{{title}}}")
                else:
                    output.append(rf"\paragraph*{{{title}}}")
                continue

        # Blockquote
        if stripped.startswith(">"):
            flush_list()
            quote_text = convert_inline(stripped[1:].strip())
            output.append(rf"\begin{{quote}}\small\itshape {quote_text}\end{{quote}}")
            continue

        # Task checkboxes & unordered lists
        m_chk = re.match(r"^[-*]\s+\[([ xX])\]\s+(.*)", stripped)
        if m_chk:
            box = r"$\boxtimes$" if m_chk.group(1).lower() == "x" else r"$\square$"
            item_text = f"{box} " + convert_inline(m_chk.group(2).strip())
            if not in_list or list_type != "itemize":
                flush_list()
                output.append(r"\begin{itemize}[noitemsep,topsep=2pt,leftmargin=*]")
                in_list = True
                list_type = "itemize"
            output.append(rf"\item {item_text}")
            continue

        if stripped.startswith(("- ", "* ")):
            item_text = convert_inline(stripped[2:].strip())
            if not in_list or list_type != "itemize":
                flush_list()
                output.append(r"\begin{itemize}[noitemsep,topsep=2pt,leftmargin=*]")
                in_list = True
                list_type = "itemize"
            output.append(rf"\item {item_text}")
            continue

        # Ordered lists
        m_num = re.match(r"^(\d+)\.\s+(.*)", stripped)
        if m_num:
            item_text = convert_inline(m_num.group(2).strip())
            if not in_list or list_type != "enumerate":
                flush_list()
                output.append(r"\begin{enumerate}[noitemsep,topsep=2pt,leftmargin=*]")
                in_list = True
                list_type = "enumerate"
            output.append(rf"\item {item_text}")
            continue

        flush_list()
        output.append(convert_inline(line))

    flush_list()
    flush_table()
    return "\n".join(output)


def read_doc(rel_path: str, strip_h1: bool = True) -> str:
    full_path = os.path.join(BASE_DIR, rel_path)
    with open(full_path, "r", encoding="utf-8", errors="replace") as fp:
        text = fp.read()
    if strip_h1:
        text = re.sub(r"^#\s+[^\n]*\n+", "", text, count=1)
    return text


def render_evidence_gallery() -> str:
    """Embed all 10 Playwright E2E UI screenshots (EV-F-01..10) with crisp captions."""
    figures = [
        (
            "EV-F-01",
            "docs/final/evidence/EV-F-01-returned-stage1.png",
            r"F-06 (\code{AC-14.1}) | Role: \code{REVIEWER} (\code{manager.hybrid}) | Stage-1 reviewer returns high-value request (\code{REQ-20261210-0008}, 8,500 THB) with mandatory comment; status transitions to \code{RETURNED}.",
            r"width=0.90\textwidth,height=0.52\textheight,keepaspectratio",
        ),
        (
            "EV-F-02",
            "docs/final/evidence/EV-F-02-resubmitted-attachment.png",
            r"F-06 (\code{AC-14.2}, \code{14.4}), F-08 (\code{AC-16.1}, \code{16.3}) | Role: \code{REQUESTER} (\code{oum.requester}) | Owner edits amount to 8,600.00 THB, resubmits to \code{PENDING}, and uploads synthetic PNG receipt \code{vendor-receipt-e2e.png}.",
            r"width=0.90\textwidth,height=0.52\textheight,keepaspectratio",
        ),
        (
            "EV-F-03",
            "docs/final/evidence/EV-F-03-stage1-pending-stage2.png",
            r"F-07 (\code{AC-15.1}, \code{15.2}) | Role: \code{REVIEWER} (\code{manager.hybrid}) | Stage-1 approval of high-value request (> 5,000 THB) transitions status to \code{PENDING\_STAGE2} with \code{Stage 2 / 2} badge.",
            r"width=0.90\textwidth,height=0.52\textheight,keepaspectratio",
        ),
        (
            "EV-F-04",
            "docs/final/evidence/EV-F-04-admin-reassign-stage2.png",
            r"F-10 (\code{AC-18.2}, \code{18.4}), \#78 | Role: \code{ADMIN} (\code{admin@cpe334.local}) | Admin lists users (no \code{passwordHash}) and reassigns Stage-2 active request to \code{finance.reviewer} with confirmation banner.",
            r"width=0.90\textwidth,height=0.52\textheight,keepaspectratio",
        ),
        (
            "EV-F-05",
            "docs/final/evidence/EV-F-05-stage2-approved-audit.png",
            r"F-07 (\code{AC-15.3}), F-05 (\code{AC-13.1}, \code{13.2}), F-10 | Role: \code{REVIEWER} (\code{finance.reviewer}) | Stage-2 final approval yields \code{APPROVED}; chronological timeline displays \code{SUBMITTED}, \code{RETURNED}, \code{RESUBMITTED}, \code{APPROVED} (st1), \code{ADMIN\_REASSIGNED}, and \code{APPROVED} (st2).",
            r"width=0.90\textwidth,height=0.52\textheight,keepaspectratio",
        ),
        (
            "EV-F-06",
            "docs/final/evidence/EV-F-06-filter-summary-persisted.png",
            r"F-03, F-09 (\code{AC-17.1}..17.7), NFR-03 | Role: \code{REQUESTER} (\code{oum.requester}) | Filtered URL (\code{?status=APPROVED\&category=SOFTWARE}) and server-aggregated \code{SummaryCard} survive full browser reload.",
            r"width=0.90\textwidth,height=0.52\textheight,keepaspectratio",
        ),
        (
            "EV-F-07",
            "docs/final/evidence/EV-F-07-validation-rejection.png",
            r"F-02 (\code{AC-02}), BR-04, NFR-04 | Role: \code{REQUESTER} | Boundary validation rejects amount \code{0} near field in UI, backed by API \code{400 VALIDATION\_ERROR} (\code{API-E2E05-01}).",
            r"width=0.90\textwidth,height=0.52\textheight,keepaspectratio",
        ),
        (
            "EV-F-08",
            "docs/final/evidence/EV-F-08-access-403-forbidden.png",
            r"F-10 (\code{AC-18.1}), BR-05, \#78 | Role: \code{REQUESTER} | Non-admin navigating to \code{/admin} receives role-aware \code{403 --- Forbidden} UI, backed by API \code{403 FORBIDDEN} (\code{API-E2E06-03}).",
            r"width=0.90\textwidth,height=0.52\textheight,keepaspectratio",
        ),
        (
            "EV-F-09",
            "docs/final/evidence/EV-F-09-self-approval-blocked.png",
            r"F-04 (\code{AC-07}), BR-01 | Role: \code{REVIEWER} (\code{manager.hybrid}, owner) | Reviewer attempting to approve own request is blocked by backend \code{403 SELF\_APPROVAL\_NOT\_ALLOWED} (\code{API-E2E06-06}).",
            r"width=0.90\textwidth,height=0.52\textheight,keepaspectratio",
        ),
        (
            "EV-F-10",
            "docs/final/evidence/EV-F-10-mobile-360px.png",
            r"\#78 Responsive Layout | Role: \code{REQUESTER} | 360$\times$740 px mobile viewport on \code{/requests/my} verified with zero horizontal overflow (\code{scrollWidth <= clientWidth + 2}).",
            r"height=0.78\textheight,width=0.92\textwidth,keepaspectratio",
        ),
    ]

    blocks = [
        r"\subsection*{Program Demonstration Visual Evidence Gallery (\code{EV-F-01}--\code{EV-F-10})}",
        r"Captured via Playwright (\code{e2e/final-journeys.spec.ts}, 3/3 PASS) re-run at final code \code{v1.0.0-final} (\code{2cf8869}) on 13 Dec 2026 and paired with the 15 verbatim backend API transcripts above (API behaviour unchanged since the original \#102 capture --- server code identical \code{8d06bbd}.. \code{2cf8869}; PR \#128 modified only \code{Dockerfile}).",
    ]

    for ev_id, rel_img, caption, opts in figures:
        abs_img = os.path.join(BASE_DIR, rel_img)
        if not os.path.exists(abs_img):
            raise FileNotFoundError(f"Missing evidence image: {abs_img}")
        tex_img = os.path.relpath(abs_img, OUT_DIR).replace("\\", "/")
        blocks.append(
            f"""\\begin{{figure}}[H]
  \\centering
  \\fbox{{\\includegraphics[{opts}]{{{tex_img}}}}}
  \\caption{{\\textbf{{{ev_id}:}} {caption}}}
\\end{{figure}}"""
        )

    return "\n\n".join(blocks)


def render_part_e() -> str:
    """Render Part E from docs/final/part-e-video.md if present, else draft placeholder."""
    part_e_path = os.path.join(OUT_DIR, "part-e-video.md")
    if os.path.exists(part_e_path):
        md = read_doc("docs/final/part-e-video.md", strip_h1=True)
        return parse_markdown_to_latex(md, section_offset=0)

    # Draft placeholder + planned storyboard until recording & YouTube upload complete
    storyboard_md = read_doc("docs/final/video-storyboard.md", strip_h1=True)
    draft_banner = r"""\begin{center}
\fbox{\parbox{0.95\textwidth}{%
\textbf{\textcolor{warnamber}{[DRAFT PLACEHOLDER --- PENDING YOUTUBE RECORDING \& UPLOAD (\#108 / \#113)]}}\\[3pt]
\small Replace this block automatically by creating \code{docs/final/part-e-video.md} with the final YouTube video title, Unlisted URL (verified in Incognito), actual duration ($\le$ 4:00), and real timestamps, then re-running \code{python scripts/build\_final\_delivery\_pdf.py}.
}}
\end{center}

\begin{center}
\footnotesize
\begin{longtable}{@{}L{4.2cm}L{12.8cm}@{}}
\toprule
\textbf{Part E Metadata Field} & \textbf{Final Video Record (To Be Completed After Recording)} \\
\midrule
Video Title & \textit{[Pending --- e.g., CPE 334 Final Delivery --- Team Pluak Daeng (Theme 5 Approval System, v1.0.0-final)]} \\
YouTube URL (Unlisted) & \textit{[Pending --- Anyone with the link can view; verify in logged-out Incognito]} \\
Assessed Release Shown & \code{v1.0.0-final} $\vert$ Commit \code{2cf88693fbdcefdd12f490175f42873d41af4d70} $\vert$ \url{https://sd3cdaba1-4d7hbszvwq-as.a.run.app} \\
Presenters & Siriwan Yindeephot (67070501075, Oum) \& Thanaboon Tikaew (67070501021, T) --- presenting together in one recording \\
Duration & \textit{[Pending --- Target 3:45, strictly $\le$ 4:00]} \\
\bottomrule
\end{longtable}
\end{center}
"""
    return draft_banner + "\n\n" + parse_markdown_to_latex(storyboard_md, section_offset=1)


def build_final_latex() -> str:
    preamble = r"""\documentclass[10pt,a4paper]{article}
\usepackage{fontspec}
\XeTeXlinebreaklocale "th"
\XeTeXlinebreakskip = 0pt plus 1pt
\setmainfont{Tahoma}[Scale=0.88,AutoFakeSlant=0.18]
\setmonofont{Consolas}[Scale=0.86]
\usepackage[a4paper,left=1.5cm,right=1.5cm,top=1.7cm,bottom=1.7cm,headheight=14pt]{geometry}
\usepackage{amsmath}
\usepackage{amssymb}
\usepackage{graphicx}
\usepackage{listings}
\usepackage{xcolor}
\usepackage{longtable}
\usepackage{booktabs}
\usepackage{float}
\usepackage{enumitem}
\usepackage{parskip}
\usepackage{array}
\usepackage{fancyhdr}
\usepackage{lastpage}
\usepackage{xurl}
\usepackage{hyperref}

\definecolor{tggreen}{HTML}{006B3C}
\definecolor{tgdark}{HTML}{1A365D}
\definecolor{codebg}{HTML}{F8FAFC}
\definecolor{warnamber}{HTML}{B45309}
\definecolor{rulegray}{HTML}{CBD5E1}

\hypersetup{
  colorlinks=true,
  linkcolor=tggreen,
  urlcolor=tggreen,
  citecolor=tggreen,
  pdftitle={CPE 334 Final Project Delivery - Team Pluak Daeng (v1.0.0-final)},
  pdfauthor={Siriwan Yindeephot (67070501075) and Thanaboon Tikaew (67070501021)}
}

\pagestyle{fancy}
\fancyhf{}
\fancyhead[L]{\footnotesize\textcolor{tgdark}{CPE 334 Final Project Delivery --- Theme 5 (Team Pluak Daeng)}}
\fancyhead[R]{\footnotesize\textcolor{tggreen}{\texttt{v1.0.0-final (2cf8869)}}}
\fancyfoot[L]{\footnotesize Siriwan Yindeephot (67070501075) \& Thanaboon Tikaew (67070501021)}
\fancyfoot[R]{\footnotesize Page \thepage\ of \pageref{LastPage}}
\renewcommand{\headrulewidth}{0.4pt}
\renewcommand{\footrulewidth}{0.4pt}

\newcolumntype{L}[1]{>{\raggedright\arraybackslash\sloppy}p{#1}}
\newcolumntype{C}[1]{>{\centering\arraybackslash\sloppy}p{#1}}

\setlength{\tabcolsep}{3.2pt}
\setlength{\extrarowheight}{1.4pt}
\setlength{\aboverulesep}{0.2ex}
\setlength{\belowrulesep}{0.3ex}
\setlength{\parskip}{2.5pt}
\setlength{\parindent}{0pt}
\setlength{\fboxsep}{2pt}
\setlength{\fboxrule}{0.5pt}

\newcommand{\partheader}[2]{%
  \phantomsection\addcontentsline{toc}{section}{#1}%
  \vspace{4pt}%
  \noindent\textbf{\textcolor{tggreen}{\LARGE #1}} \hfill \textbf{\small\textcolor{tgdark}{#2}}\par
  \vspace{2pt}\hrule height 1.2pt\vspace{6pt}%
}

\newcommand{\appendixheader}[2]{%
  \clearpage\phantomsection\addcontentsline{toc}{section}{#1}%
  \noindent\textbf{\textcolor{tgdark}{\Large #1}} \hfill \textbf{\small\textcolor{tggreen}{#2}}\par
  \vspace{2pt}\hrule height 1.0pt\vspace{5pt}%
}

\newcommand{\code}[1]{{\ttfamily\small #1}}

\lstset{
  basicstyle=\ttfamily\scriptsize,
  breaklines=true,
  breakatwhitespace=false,
  frame=single,
  rulecolor=\color{rulegray},
  backgroundcolor=\color{codebg},
  columns=fullflexible,
  keepspaces=true,
  aboveskip=3.0pt,
  belowskip=3.0pt,
  xleftmargin=2pt,
  xrightmargin=2pt
}

\begin{document}

% =====================================================================
% FRONT MATTER: COVER, RELEASE IDENTIFICATION & NAVIGATION TABLE
% =====================================================================
\thispagestyle{empty}
\begin{center}
  \textcolor{tggreen}{\textbf{\LARGE CPE 334 --- Final Project Delivery}}\\[4pt]
  \textbf{\Large Complete Integrated and Verified Product Release (\texttt{v1.0.0-final})}\\[3pt]
  \normalsize Theme 5: Corporate Expense \& Purchase Request Approval System \quad$\vert$\quad Team Pluak Daeng (Section 1)\\[4pt]
  \small\textbf{Students:} Siriwan Yindeephot (\texttt{67070501075}, Oum / \texttt{@ssiriwan}) \ \& \ Thanaboon Tikaew (\texttt{67070501021}, T / \texttt{@thhanabun})\\[2pt]
  \footnotesize\url{https://github.com/ssiriwan/cpe334-approval-system} \quad$\vert$\quad Semester 1/2026 \quad$\vert$\quad Due 13 December 2026
\end{center}
\vspace{-2pt}

\partheader{Front Matter: Release ID \& Navigation}{100 Points (10\% Grade)}

\begin{center}
\footnotesize
\begin{longtable}{@{}L{4.4cm}L{13.0cm}@{}}
\toprule
\textbf{Submission Attribute} & \textbf{Authoritative Final Release Record} \\
\midrule
Course \& Assessment & CPE 334 Introduction to Software Engineering in the Age of AI Agents (Semester 1/2026) --- 100 pts (10\%) \\
Team \& Students & Team Pluak Daeng (Section 1): Siriwan Yindeephot (\texttt{67070501075}) \& Thanaboon Tikaew (\texttt{67070501021}) \\
Theme / Product Scope & Theme 5 --- Workflow and Approval System (Corporate Expense \& Purchase Requests; \texttt{F-01}--\texttt{F-11} complete across Sprints 1--3) \\
Repository URL & \href{https://github.com/ssiriwan/cpe334-approval-system}{https://github.com/ssiriwan/cpe334-approval-system} (Public GitHub Monorepo) \\
Immutable Release Tag & \textbf{\texttt{v1.0.0-final}} (Release PR \#125 \texttt{a206778} + Post-UAT Hotfix PR \#128 \texttt{2cf8869}) \\
Submitted Release Commit & \textbf{\texttt{2cf88693fbdcefdd12f490175f42873d41af4d70}} on \texttt{main} \\
Deployed Application URL & \href{https://sd3cdaba1-4d7hbszvwq-as.a.run.app}{https://sd3cdaba1-4d7hbszvwq-as.a.run.app} (Google Cloud Run, \texttt{asia-southeast1}) \\
Cloud Run Revision \& Digest & Assessed UAT re-test rev \texttt{sd3cdaba1-00018-nm2} (Deploy \texttt{48785595087}); pinned live rev \texttt{sd3cdaba1-00021-f4n} (Run \texttt{48825723939}) serving identical digest \texttt{sha256:dfa82c776d11...94612deb} \\
Live Healthcheck Probe & \texttt{GET /api/health} $\to$ \texttt{\{"status":"ok","commit":"2cf88693fbdcefdd12f490175f42873d41af4d70"\}} \\
Final Automated Suite & CI Run \texttt{48754035145} on \texttt{2cf8869}: \textbf{19 test files / 98 tests PASS} (0 failed, 0 skipped, 57.08s) ; Playwright E2E (local run \#102, re-captured at final code 13 Dec) \textbf{3/3 PASS} --- separate from CI run above \\
Independent Acceptance & Pangtao Team (Chawin \& Supichaya, 11 Dec 2026): \textbf{14/14 PASS} --- \textbf{Accepted with documented minor limitations} (0 open Critical/High defects) \\
Availability \& Freeze & Repository, tag \texttt{v1.0.0-final} (\texttt{2cf8869}), and Cloud Run deployment remain live through grading. Later commits on \texttt{main} are documentation-only and do not replace the assessed release image. \\
\bottomrule
\end{longtable}
\end{center}
\vspace{-4pt}

\subsection*{Rubric \& Self-Contained Appendix Navigation Table}
\begin{center}
\footnotesize
\begin{longtable}{@{}L{1.8cm}C{1.9cm}L{4.5cm}C{1.2cm}L{7.6cm}@{}}
\toprule
\textbf{Section} & \textbf{PDF Pages} & \textbf{Rubric Part / Appendix Title} & \textbf{Points} & \textbf{Key Contents \& Primary Identifiers} \\
\midrule
\textbf{Part A} & pp.~\pageref{part:a}--\pageref{part:a:end} & Final Working Product & 35 pts & \texttt{F-01}--\texttt{F-11} completion table, 9-step cross-sprint journey, negative/access matrices, 15 API transcripts \& 10 screenshots (\texttt{EV-F-01}--\texttt{10}) \\
\textbf{Part B} & pp.~\pageref{part:b}--\pageref{part:b:end} & Engineering Process \& Team Evidence & 15 pts & 3-sprint release table, 2 verbatim PR chains (S1 \#5/PR \#16, S3 \#98/PR \#117), TDD RED/GREEN log, Contribution table, AI-use declaration \\
\textbf{Part C} & pp.~\pageref{part:c}--\pageref{part:c:end} & Final Requirements \& Traceability & 20 pts & Complete traceability matrix v2.1 (\texttt{FR-01}--\texttt{11}, \texttt{BR-01}--\texttt{07}, \texttt{NFR-01}--\texttt{06}), measured NFRs (\texttt{nfr-measurements.md}), links to Appendices A--J \\
\textbf{Part D} & pp.~\pageref{part:d}--\pageref{part:d:end} & Final QA \& Product DoD & 20 pts & CI \texttt{48754035145} output (19/98 PASS), 2 test excerpts (\texttt{TEST-16.5}, \texttt{TEST-19.1/19.6/19.9}), UAT summary, Defect/Debt register, DoD, Deploy/Setup \\
\textbf{Part E} & pp.~\pageref{part:e}--\pageref{part:e:end} & Demonstration Video & 10 pts & Video title, Unlisted YouTube URL (\href{https://youtu.be/GrBKqlsTZ3M}{youtu.be/GrBKqlsTZ3M}), assessed release \texttt{v1.0.0-final} (\texttt{2cf8869}), 15-point timestamp index (5:04) \\
\midrule
\textbf{App.~A} & pp.~\pageref{app:a}--\pageref{app:a:end} & Complete Final SRS & (Part C) & Full render of \texttt{docs/srs.md} (final released requirements \& approved CRs) \\
\textbf{App.~B} & pp.~\pageref{app:b}--\pageref{app:b:end} & Complete Final Feature Inventory & (Part C) & Full render of \texttt{docs/features.md} (\texttt{F-01}--\texttt{F-11} inventory \& dependency graph) \\
\textbf{App.~C} & pp.~\pageref{app:c}--\pageref{app:c:end} & Complete Final System-Level SDS & (Part C) & Full render of \texttt{docs/system-sds.md} (architecture, schema, access \& Cloud Run design) \\
\textbf{App.~D} & pp.~\pageref{app:d}--\pageref{app:d:end} & All Feature Contracts (AC/STS) & (Part C) & Complete Sprints 1--3 feature contracts \texttt{F-01}--\texttt{F-11} + \texttt{CR-04} \& \texttt{CR-05} \\
\textbf{App.~E} & pp.~\pageref{app:e}--\pageref{app:e:end} & Independent UAT Record (\#103) & (Part D) & Signed Pangtao execution log (14/14 PASS), defect report \texttt{D-UAT103-01}, all 15 verbatim API transcripts (incl.\ \texttt{EV-UAT103-08} re-test), UAT pack \\
\textbf{App.~F} & pp.~\pageref{app:f}--\pageref{app:f:end} & Checklist, UI \& Migrations & (Part D/\S{}5) & Full render of \texttt{submission-checklist.md} (\#112), \texttt{ui-conventions-checklist.md} (\#78) \& \texttt{migration-note.md} \\
\textbf{App.~G} & pp.~\pageref{app:g}--\pageref{app:g:end} & Repository \& Deployment Pack & (Part D) & Full \texttt{README.md}, config/deployment files verbatim (\texttt{.env.example}, \texttt{Dockerfile}, \texttt{docker-compose.yml}, \texttt{deploy/release.sh}, workflows), architecture companion (\texttt{architecture.md}) \\
\textbf{App.~H} & pp.~\pageref{app:h}--\pageref{app:h:end} & Sprint Plans, Completions \& Lab Evidence & (Part B/D) & Three-sprint plan, Sprint 1 verification record, Sprint 2/3 completion records, Lab 5 GCP setup/deployment, Lab 6 reciprocal UAT records \\
\textbf{App.~I} & pp.~\pageref{app:i}--\pageref{app:i:end} & Verification Inventory & (Part C/D) & API endpoint inventory (20 endpoints), 98-test inventory by file, full Prisma schema \\
\textbf{App.~J} & pp.~\pageref{app:j}--\pageref{app:j:end} & Complete Project Document Archive & (Part B/D) & Every remaining repository document verbatim: master plan, Lab 5-7 records, Deliverable 2 archive, review/process notes \\
\midrule
\textbf{Total} & \textbf{pp.~1--\pageref{LastPage}} & \textbf{Complete Self-Contained Package} & \textbf{100 pts} & \textbf{Single authoritative Contribution, AI-use \& Limitations sections cross-referenced by page} \\
\bottomrule
\end{longtable}
\end{center}
"""

    parts = [preamble]

    # ---------------- PART A ----------------
    parts.append(r"\label{part:a}")
    parts.append(r"\partheader{Part A: Final Working Product}{35 Points}")
    parts.append(parse_markdown_to_latex(read_doc("docs/final/part-a-working-product.md"), section_offset=0))
    parts.append(r"\vspace{4pt}\hrule height 0.8pt\vspace{4pt}")
    parts.append(r"\subsection*{Executed Final Cross-Sprint Demonstrations \& Verbatim API Transcripts (\#102)}")
    parts.append(parse_markdown_to_latex(read_doc("docs/final/e2e-program-demonstrations.md"), section_offset=1))
    parts.append(render_evidence_gallery())
    parts.append(r"\label{part:a:end}")

    # ---------------- PART B ----------------
    parts.append(r"\clearpage\label{part:b}")
    parts.append(r"\partheader{Part B: Engineering Process \& Team Evidence}{15 Points}")
    parts.append(parse_markdown_to_latex(read_doc("docs/final/part-b-engineering-history.md"), section_offset=0))
    parts.append(r"\label{part:b:end}")

    # ---------------- PART C ----------------
    parts.append(r"\clearpage\label{part:c}")
    parts.append(r"\partheader{Part C: Final Requirements \& Verification Traceability}{20 Points}")
    parts.append(
        r"""\begin{quote}\small\textbf{Complete Final Specifications Included in Self-Contained Appendices (to avoid duplication):}
Complete Final SRS $\to$ \textbf{Appendix~A (pp.~\pageref{app:a}--\pageref{app:a:end})};
Complete Final Feature Inventory $\to$ \textbf{Appendix~B (pp.~\pageref{app:b}--\pageref{app:b:end})};
Complete Final System-Level SDS $\to$ \textbf{Appendix~C (pp.~\pageref{app:c}--\pageref{app:c:end})};
All Feature Contracts with AC/STS (\texttt{F-01}--\texttt{F-11} + \texttt{CR-05}) $\to$ \textbf{Appendix~D (pp.~\pageref{app:d}--\pageref{app:d:end})}.
Known limitations are stated once in \textbf{Part~D \S4 (p.~\pageref{part:d})}.
\end{quote}"""
    )
    parts.append(r"\subsection*{Final Requirement-to-Verification Traceability Matrix (v2.1)}")
    parts.append(parse_markdown_to_latex(read_doc("docs/traceability.md"), section_offset=1))
    parts.append(r"\vspace{4pt}\hrule height 0.8pt\vspace{4pt}")
    parts.append(r"\subsection*{Measured Non-Functional Requirements Verification (F-11 / \#101)}")
    parts.append(parse_markdown_to_latex(read_doc("docs/final/nfr-measurements.md"), section_offset=1))
    parts.append(r"\label{part:c:end}")

    # ---------------- PART D ----------------
    parts.append(r"\clearpage\label{part:d}")
    parts.append(r"\partheader{Part D: Final QA \& Product Definition of Done}{20 Points}")
    parts.append(
        r"""\begin{quote}\small\textbf{Cross-References:}
Team Contribution Table and AI-Use Declaration appear once in \textbf{Part~B (pp.~\pageref{part:b}--\pageref{part:b:end})}.
Complete Independent UAT execution records, defect report \texttt{D-UAT103-01}, and verbatim re-test/redeploy API transcripts appear in \textbf{Appendix~E (pp.~\pageref{app:e}--\pageref{app:e:end})};
UI Conventions Checklist and Migration Notes appear in \textbf{Appendix~F (pp.~\pageref{app:f}--\pageref{app:f:end})}.
\end{quote}"""
    )
    parts.append(parse_markdown_to_latex(read_doc("docs/final/part-d-qa-dod-report.md"), section_offset=0))
    parts.append(r"\label{part:d:end}")

    # ---------------- PART E ----------------
    parts.append(r"\clearpage\label{part:e}")
    parts.append(r"\partheader{Part E: Demonstration Video}{10 Points (5:04)}")
    parts.append(render_part_e())
    parts.append(r"\label{part:e:end}")

    # ---------------- APPENDIX A: SRS ----------------
    parts.append(r"\appendixheader{Appendix A: Complete Final Software Requirements Specification (SRS)}{docs/srs.md}\label{app:a}")
    parts.append(parse_markdown_to_latex(read_doc("docs/srs.md"), section_offset=1))
    parts.append(r"\label{app:a:end}")

    # ---------------- APPENDIX B: FEATURE INVENTORY ----------------
    parts.append(r"\appendixheader{Appendix B: Complete Final Feature Inventory}{docs/features.md}\label{app:b}")
    parts.append(parse_markdown_to_latex(read_doc("docs/features.md"), section_offset=1))
    parts.append(r"\label{app:b:end}")

    # ---------------- APPENDIX C: SYSTEM SDS ----------------
    parts.append(r"\appendixheader{Appendix C: Complete Final System-Level SDS}{docs/system-sds.md}\label{app:c}")
    arch_png = os.path.join(BASE_DIR, "docs", "final", "architecture-diagram.png")
    if os.path.exists(arch_png):
        tex_arch = os.path.relpath(arch_png, OUT_DIR).replace("\\", "/")
        parts.append(
            f"""\\begin{{figure}}[H]
  \\centering
  \\fbox{{\\includegraphics[width=0.94\\textwidth,height=0.38\\textheight,keepaspectratio]{{{tex_arch}}}}}
  \\caption{{\\textbf{{System Architecture Diagram:}} Three-tier deployment across React 19 client, Express/TypeScript API on Google Cloud Run (\\texttt{{sd3cdaba1}}), Prisma ORM, and Cloud SQL PostgreSQL 17 with Secret Manager, Artifact Registry, Cloud Run migration job, and keyless GitHub Actions WIF. Interactive companion: \\texttt{{docs/final/architecture.html}} (open in a browser --- pick a flow tab and step through the Request Lifecycle / Deploy Pipeline flows; text companion \\texttt{{architecture.md}} with Mermaid sequence flows).}}
\\end{{figure}}"""
        )
    parts.append(parse_markdown_to_latex(read_doc("docs/system-sds.md"), section_offset=1))
    parts.append(r"\label{app:c:end}")

    # ---------------- APPENDIX D: ALL FEATURE CONTRACTS ----------------
    parts.append(r"\appendixheader{Appendix D: Complete Feature Contracts with AC \& STS (Sprints 1--3)}{F-01..F-11 + CR-04/CR-05}\label{app:d}")
    parts.append(
        r"""\begin{quote}\small\textbf{Contract-First Status Note (\texttt{v1.0.0-final}):} Every feature contract below (\texttt{F-01}--\texttt{F-11}, \texttt{CR-04}, \texttt{CR-05}) was frozen \textit{prior} to implementation as required by the engineering workflow. Unchecked ($\square$) pre-implementation DoD boxes preserved inside these frozen contracts reflect their original pre-merge state; \textbf{all 11 features and 4 migrations are 100\% implemented, peer-reviewed, merged, and verified PASS on \texttt{v1.0.0-final} (\texttt{2cf8869})} --- see the final verified Product DoD in \textbf{Part~D \S{}5 (p.~\pageref{part:d})} and Feature Completion Table in \textbf{Part~A \S{}1 (p.~\pageref{part:a})}.
\end{quote}"""
    )
    contracts = [
        ("D.1 Contract F-01: Authentication \\& Session Foundation (Sprint 1)", "docs/sprints/sprint-1/feature-00-auth.md"),
        ("D.2 Contract F-02 / F-03: Requester Slice (Sprint 1)", "docs/sprints/sprint-1/feature-01.md"),
        ("D.3 Contract F-04 / F-05 Write: Reviewer Slice (Sprint 1)", "docs/sprints/sprint-1/feature-02.md"),
        ("D.4 Approved Change Record CR-04: Dynamic Reviewer Assignment (Lab 7)", "docs/labs/lab-07/contract-revision.md"),
        ("D.5 Approved Change Record CR-05: Lifecycle Extension (Sprint 2)", "docs/sprints/sprint-2/cr-05-lifecycle-change.md"),
        ("D.6 Contract F-05: Read-Only Approval History \\& Audit View (Sprint 2)", "docs/sprints/sprint-2/f-05-audit-view.md"),
        ("D.7 Contract F-06: Return for Revision \\& Resubmission (Sprint 2)", "docs/sprints/sprint-2/f-06-return-resubmit.md"),
        ("D.8 Contract F-07: Multi-Stage Approval Workflow (Sprint 2)", "docs/sprints/sprint-2/f-07-multistage.md"),
        ("D.9 Contract F-08: Document \\& Receipt Attachments (Sprint 2)", "docs/sprints/sprint-2/f-08-attachments.md"),
        ("D.10 Contract F-09 (Part 1): Search \\& Server-Side Filtering (Sprint 3)", "docs/sprints/sprint-3/f-09-search-filter.md"),
        ("D.11 Contract F-09 (Part 2): Expense Reporting Aggregation (Sprint 3)", "docs/sprints/sprint-3/f-09-reporting.md"),
        ("D.12 Contract F-10: Admin Role \\& Assignment Management (Sprint 3)", "docs/sprints/sprint-3/f-10-admin-management.md"),
        ("D.13 Contract F-11: System Hardening, NFR Verification \\& Deployment (Sprint 3)", "docs/sprints/sprint-3/f-11-hardening-deployment.md"),
    ]
    for title, rel_path in contracts:
        parts.append(rf"\subsection*{{{title}}}")
        parts.append(parse_markdown_to_latex(read_doc(rel_path), section_offset=2))
        parts.append(r"\vspace{4pt}\hrule height 0.6pt\vspace{4pt}")
    parts.append(r"\label{app:d:end}")

    # ---------------- APPENDIX E: INDEPENDENT UAT RECORD ----------------
    parts.append(r"\appendixheader{Appendix E: Independent UAT Package \& Signed Execution Record (\#103)}{Pangtao Team --- 14/14 PASS}\label{app:e}")
    uat_docs = [
        ("E.1 Signed Independent UAT Execution Log (Chawin \\& Supichaya, 11 Dec 2026)", "docs/final/uat-103-execution-log.md"),
        ("E.2 Independent UAT Defect Report D-UAT103-01 (Issue \\#127 --- Fixed in PR \\#128)", "docs/final/evidence/uat103/D-UAT103-01-issue.md"),
        ("E.3 Case UAT103-01 API Transcript: Session Lifecycle", "docs/final/evidence/uat103/EV-UAT103-01-api.md"),
        ("E.4 Case UAT103-02 API Transcript: Request Creation", "docs/final/evidence/uat103/EV-UAT103-02-api.md"),
        ("E.5 Case UAT103-03 API Transcript: Boundary Rejection", "docs/final/evidence/uat103/EV-UAT103-03-api.md"),
        ("E.6 Case UAT103-04 API Transcript: Data Isolation", "docs/final/evidence/uat103/EV-UAT103-04-api.md"),
        ("E.7 Case UAT103-05 API Transcript: Assigned-Only Queue", "docs/final/evidence/uat103/EV-UAT103-05-api.md"),
        ("E.8 Case UAT103-06 API Transcript: Return \\& Resubmit", "docs/final/evidence/uat103/EV-UAT103-06-api.md"),
        ("E.9 Case UAT103-07 API Transcript: Multi-Stage Approval", "docs/final/evidence/uat103/EV-UAT103-07-api.md"),
        ("E.10 Case UAT103-08 API Transcript: Attachment Upload Failure (Round 1)", "docs/final/evidence/uat103/EV-UAT103-08-api.md"),
        ("E.11 Verbatim Re-Test Transcript: EV-UAT103-08 (Attachment Fix Verified on 2cf8869)", "docs/final/evidence/uat103/EV-UAT103-08-retest-api.md"),
        ("E.12 Case UAT103-09 API Transcript: Reject + State Guard", "docs/final/evidence/uat103/EV-UAT103-09-api.md"),
        ("E.13 Case UAT103-10 API Transcript: Forbidden Decisions", "docs/final/evidence/uat103/EV-UAT103-10-api.md"),
        ("E.14 Case UAT103-11 API Transcript: Filter \\& Reporting", "docs/final/evidence/uat103/EV-UAT103-11-api.md"),
        ("E.15 Case UAT103-12 API Transcript: Admin Management", "docs/final/evidence/uat103/EV-UAT103-12-api.md"),
        ("E.16 Case UAT103-13 API Transcript: Decision Validation", "docs/final/evidence/uat103/EV-UAT103-13-api.md"),
        ("E.17 Verbatim Redeploy Persistence Transcript: EV-UAT103-14 (Cloud Run sd3cdaba1-00018-nm2)", "docs/final/evidence/uat103/EV-UAT103-14-api.md"),
        ("E.18 Independent UAT Tester Pack (Case Specifications UAT103-01..14)", "docs/final/uat-103-tester-pack.md"),
    ]
    for title, rel_path in uat_docs:
        parts.append(rf"\subsection*{{{title}}}")
        parts.append(parse_markdown_to_latex(read_doc(rel_path), section_offset=2))
        parts.append(r"\vspace{4pt}\hrule height 0.6pt\vspace{4pt}")
    parts.append(r"\label{app:e:end}")

    # ---------------- APPENDIX F: SUBMISSION CHECKLIST, UI CHECKLIST & MIGRATION NOTES ----------------
    parts.append(r"\appendixheader{Appendix F: Submission Checklist, UI \& Migrations}{Supporting Records}\label{app:f}")
    parts.append(r"\subsection*{F.1 Official Spec \S{}5 Submission Checklist, Version Freeze \& Availability (\#112)}")
    parts.append(parse_markdown_to_latex(read_doc("docs/final/submission-checklist.md"), section_offset=2))
    parts.append(r"\vspace{4pt}\hrule height 0.6pt\vspace{4pt}")
    parts.append(r"\subsection*{F.2 UI Conventions Verification Checklist (Issue \#78)}")
    parts.append(parse_markdown_to_latex(read_doc("docs/final/ui-conventions-checklist.md"), section_offset=2))
    parts.append(r"\vspace{4pt}\hrule height 0.6pt\vspace{4pt}")
    parts.append(r"\subsection*{F.3 Database Migration \& Rollback Notes}")
    parts.append(parse_markdown_to_latex(read_doc("docs/sprints/sprint-2/migration-note.md"), section_offset=2))
    parts.append(r"\label{app:f:end}")

    # ---------------- APPENDIX G: REPOSITORY & DEPLOYMENT PACK ----------------
    parts.append(r"\appendixheader{Appendix G: Repository, Deployment \& Architecture Pack}{README + config/deployment files verbatim}\label{app:g}")
    parts.append(r"\subsection*{G.1 Project README (setup, runbook \& operations)}")
    parts.append(parse_markdown_to_latex(read_doc("README.md"), section_offset=2))
    parts.append(r"\vspace{4pt}\hrule height 0.6pt\vspace{4pt}")
    g2_files = [
        ("G.2 Configuration Example: .env.example", ".env.example"),
        ("G.3 Container Image Definition: Dockerfile", "Dockerfile"),
        ("G.4 Local Stack Definition: docker-compose.yml", "docker-compose.yml"),
        ("G.5 Release Script: deploy/release.sh (migrate -> digest deploy -> smoke)", "deploy/release.sh"),
        ("G.6 Deployment Workflow: .github/workflows/deploy.yml (WIF keyless deploy)", ".github/workflows/deploy.yml"),
        ("G.7 CI Workflow: .github/workflows/ci-docker.yml (quality gate)", ".github/workflows/ci-docker.yml"),
    ]
    for title, rel_path in g2_files:
        parts.append(rf"\subsection*{{{title}}}")
        raw = open(os.path.join(BASE_DIR, rel_path), encoding="utf-8").read()
        parts.append(parse_markdown_to_latex("```\n" + raw.rstrip() + "\n```", section_offset=2))
        parts.append(r"\vspace{4pt}\hrule height 0.6pt\vspace{4pt}")
    parts.append(r"\subsection*{G.8 Architecture Companion: Interactive Diagram Description (architecture.md)}")
    parts.append(parse_markdown_to_latex(read_doc("docs/final/architecture.md"), section_offset=2))
    parts.append(r"\label{app:g:end}")

    # ---------------- APPENDIX H: SPRINT PLANS, COMPLETIONS & LAB EVIDENCE ----------------
    parts.append(r"\appendixheader{Appendix H: Sprint Plans, Completions \& Lab Evidence}{Plans + Lab 5-7 records}\label{app:h}")
    h_docs = [
        ("H.1 Three-Sprint Plan (goals, dependencies \& exam-period plan)", "docs/sprints/plan.md"),
        ("H.2 Sprint 1 Verification Record (Deliverable 1 Part F)", "docs/sprints/sprint-1/verification-part-f.md"),
        ("H.3 Sprint 2 Completion: F-05 Audit View", "docs/sprints/sprint-2/f-05-completion.md"),
        ("H.4 Sprint 2 Completion: F-06 Return \& Resubmission", "docs/sprints/sprint-2/f-06-completion.md"),
        ("H.5 Sprint 2 Completion: F-07 Multi-Stage Approval", "docs/sprints/sprint-2/f-07-completion.md"),
        ("H.6 Sprint 2 Completion: F-08 Attachments", "docs/sprints/sprint-2/f-08-completion.md"),
        ("H.7 Sprint 2 Continuity \& Change Register (Part A Continuity)", "docs/sprints/sprint-2/part-a-continuity-and-changes.md"),
        ("H.8 Sprint 3 Completion: F-09 Search \& Filtering", "docs/sprints/sprint-3/f-09-completion.md"),
        ("H.9 Sprint 3 Completion: F-09 Reporting Aggregation", "docs/sprints/sprint-3/f-09-reporting-completion.md"),
        ("H.10 Sprint 3 Completion: F-10 Admin Management", "docs/sprints/sprint-3/f-10-completion.md"),
        ("H.11 Sprint 3 Progress \& Remaining-Work Record", "docs/sprints/sprint-3/progress-and-remaining-work.md"),
        ("H.12 Lab 5: GCP Project Setup (course-provisioned resources)", "docs/labs/lab-05/gcp-setup.md"),
        ("H.13 Lab 5: Deployment Record", "docs/labs/lab-05/deployment.md"),
        ("H.14 Lab 6: Case Pack Sent to Partner (UAT cases for our Sprint 1 product)", "docs/labs/lab-06/uat-cases-for-partner.md"),
        ("H.15 Lab 6: Partner Execution Results on Our Product", "docs/labs/lab-06/execution-results-partner.md"),
        ("H.16 Lab 6: Partner Re-Test Result", "docs/labs/lab-06/execution-retest-result-partner.md"),
        ("H.17 Lab 6: Our Independent UAT of Pangtao v1.0.0 --- Execution Record (14/14 PASS)", "docs/labs/lab-06/pangtao-v1-uat-execution.md"),
    ]
    for title, rel_path in h_docs:
        parts.append(rf"\subsection*{{{title}}}")
        parts.append(parse_markdown_to_latex(read_doc(rel_path), section_offset=2))
        parts.append(r"\vspace{4pt}\hrule height 0.6pt\vspace{4pt}")
    parts.append(r"\label{app:h:end}")

    # ---------------- APPENDIX I: VERIFICATION INVENTORY ----------------
    parts.append(r"\appendixheader{Appendix I: Verification Inventory}{Endpoints - 98 tests - Prisma schema}\label{app:i}")
    parts.append(r"\subsection*{I.1 Endpoint, Test \& Schema Inventory (generated from released code)}")
    parts.append(parse_markdown_to_latex(read_doc("docs/final/appendix-i-verification-inventory.md"), section_offset=2))
    parts.append(r"\label{app:i:end}")

    # ---------------- APPENDIX J: COMPLETE PROJECT DOCUMENT ARCHIVE ----------------
    parts.append(r"\appendixheader{Appendix J: Complete Project Document Archive}{Every remaining repository MD, verbatim}\label{app:j}")
    parts.append(
        r"""\begin{quote}\small\textbf{Completeness note:} This appendix reproduces \textit{every remaining Markdown document in the repository} verbatim (historical lab records, Deliverable 2 archive, and process notes), so the submitted PDF is fully self-contained without opening separate files. Where a historical record was superseded by later final documents (Parts A-E and Appendices A-I), the final record governs; these texts are preserved as the engineering trail required by Part B. \texttt{MASTER\_PLAN.md} is byte-identical to \texttt{AGENTS.md} (same MD5) and is therefore printed once at J.1. Historical records may carry the superseded surname spelling \texttt{Yindeepot} (Lab 6 re-test result; Lab 7 readiness retro); correct spelling: \texttt{Yindeephot}. Sections J.6--J.23 are historical lab records.
\end{quote}"""
    )
    j_docs = [
        ("J.1 Master Plan and Engineering Guide (AGENTS.md; MASTER\\_PLAN.md is an identical duplicate)", "AGENTS.md"),
        ("J.2 Reviewer Assignment and Review Protocol Notes (docs/reviewer.md)", "docs/reviewer.md"),
        ("J.3 GitHub Pull Request Template (.github/pull\\_request\\_template.md)", ".github/pull_request_template.md"),
        ("J.4 Test Suite Guide (tests/README.md)", "tests/README.md"),
        ("J.5 Sprint 1 Package README", "docs/sprints/sprint-1/README.md"),
        ("J.6 Lab 5 Plan", "docs/labs/lab-05/plan.md"),
        ("J.7 Lab 5 Evidence Index", "docs/labs/lab-05/evidence-index.md"),
        ("J.8 Lab 5 Evidence README", "docs/labs/lab-05/evidence/README.md"),
        ("J.9 Lab 5 Rulesets README", "docs/labs/lab-05/rulesets/README.md"),
        ("J.10 Lab 6 README", "docs/labs/lab-06/README.md"),
        ("J.11 Lab 6 Acceptance Record", "docs/labs/lab-06/acceptance.md"),
        ("J.12 Lab 6 Controlled Exercise Report", "docs/labs/lab-06/controlled-exercise-report.md"),
        ("J.13 Lab 6 Defect Chain", "docs/labs/lab-06/defect-chain.md"),
        ("J.14 Lab 6 Findings Triage", "docs/labs/lab-06/findings-triage.md"),
        ("J.15 Lab 6 Handoff Message to Partner Team", "docs/labs/lab-06/handoff-message.md"),
        ("J.16 Lab 6 Partner-Cases Execution Summary", "docs/labs/lab-06/partner-cases-execution.md"),
        ("J.17 Lab 6 Review of Partner Product", "docs/labs/lab-06/review-partner.md"),
        ("J.18 Lab 7 README", "docs/labs/lab-07/README.md"),
        ("J.19 Lab 7 Change Request (CR-04 Origin)", "docs/labs/lab-07/change-request.md"),
        ("J.20 Lab 7 Impact Analysis", "docs/labs/lab-07/impact-analysis.md"),
        ("J.21 Lab 7 Metrics", "docs/labs/lab-07/metrics.md"),
        ("J.22 Lab 7 Readiness Retrospective", "docs/labs/lab-07/readiness-retro.md"),
        ("J.23 Lab 7 Test Plan", "docs/labs/lab-07/test-plan.md"),
        ("J.24 Deliverable 2 Part A Continuity Record (historical, superseded by final SRS)", "docs/deliverable-2/part-a-continuity.md"),
        ("J.25 Deliverable 2 Program Demonstrations (evidence, historical)", "docs/deliverable-2/evidence/program-demonstrations.md"),
        ("J.26 Deliverable 2 Issue/PR Chains (historical)", "docs/deliverable-2/issue-pr-chains.md"),
        ("J.27 Deliverable 2 Part E Release Readiness (historical)", "docs/deliverable-2/part-e-release-readiness.md"),
        ("J.28 Deliverable 2 Setup Summary (historical)", "docs/deliverable-2/setup-summary.md"),
        ("J.29 Deliverable 2 Test Output Excerpts (historical)", "docs/deliverable-2/test-output-excerpts.md"),
        ("J.30 Deliverable 2 Contribution and AI-Use Record (historical)", "docs/deliverable-2/contribution-ai-use.md"),
        ("J.31 Deliverable 2 Evidence Supplement v2 Changelog (historical)", "docs/deliverable-2/SUPPLEMENT-v2-changelog.md"),
        ("J.32 Deliverable 2 Evidence README (historical)", "docs/deliverable-2/evidence/README.md"),
        ("J.33 Final UAT Request Letter to Pangtao Team (sent before execution)", "docs/final/pangtao-uat-request.md"),
        ("J.34 Final UAT Message Draft to Pangtao Team (passwords out-of-band by design)", "docs/final/pangtao-uat-message.md"),
    ]
    for title, rel_path in j_docs:
        _m = re.match(r"J\.(\d+)", title)
        _suffix = " (historical)" if _m and 6 <= int(_m.group(1)) <= 23 else ""
        parts.append(rf"\subsection*{{{title}{_suffix}}}")
        parts.append(parse_markdown_to_latex(read_doc(rel_path), section_offset=2))
        parts.append(r"\vspace{4pt}\hrule height 0.6pt\vspace{4pt}")
    parts.append(r"\label{app:j:end}")

    parts.append(r"\end{document}")
    return "\n\n".join(parts)


def compile_pdf() -> None:
    tex = build_final_latex()
    os.makedirs(OUT_DIR, exist_ok=True)
    with open(TEX_PATH, "w", encoding="utf-8") as fp:
        fp.write(tex)
    print(f"Wrote {TEX_PATH} ({len(tex):,} chars)")

    cmd = [
        "xelatex",
        "-interaction=nonstopmode",
        "-halt-on-error",
        "-jobname",
        os.path.splitext(PDF_NAME)[0],
        "-output-directory",
        OUT_DIR,
        TEX_PATH,
    ]
    for run_idx in (1, 2):
        print(f"Running xelatex pass {run_idx}/2...")
        proc = subprocess.run(cmd, cwd=OUT_DIR, capture_output=True, text=True, encoding="utf-8", errors="replace")
        if proc.returncode != 0:
            print("xelatex FAILED! Tail of stdout:")
            print("\n".join(proc.stdout.splitlines()[-60:]))
            sys.exit(proc.returncode)

    pdf_path = os.path.join(OUT_DIR, PDF_NAME)
    size_mb = os.path.getsize(pdf_path) / (1024 * 1024)
    print(f"SUCCESS: {pdf_path} ({size_mb:.2f} MB)")


if __name__ == "__main__":
    compile_pdf()
