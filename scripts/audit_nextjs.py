#!/usr/bin/env python3
"""Audit euristico e senza dipendenze per progetti Next.js/TypeScript."""

from __future__ import annotations

import argparse
import json
import re
import sys
import tempfile
from collections import defaultdict
from dataclasses import asdict, dataclass
from pathlib import Path
from typing import Iterable

EXCLUDED_DIRS = {".git", ".next", "node_modules", "dist", "build", "coverage", "vendor", "generated"}
SOURCE_SUFFIXES = {".ts", ".tsx", ".js", ".jsx"}
SERVER_ONLY_MODULES = {"next/headers", "next/server", "server-only", "fs", "node:fs", "node:path", "child_process", "node:child_process"}


@dataclass(frozen=True)
class Finding:
    severity: str
    code: str
    path: str
    line: int
    message: str


def line_number(text: str, offset: int) -> int:
    return text.count("\n", 0, offset) + 1


def collect_files(inputs: Iterable[str]) -> list[Path]:
    files: set[Path] = set()
    for raw in inputs:
        path = Path(raw).expanduser().resolve()
        candidates = [path] if path.is_file() else path.rglob("*") if path.is_dir() else []
        for candidate in candidates:
            if not candidate.is_file() or any(part in EXCLUDED_DIRS for part in candidate.parts):
                continue
            if candidate.suffix.lower() in SOURCE_SUFFIXES and not candidate.name.endswith(".d.ts"):
                files.add(candidate)
    return sorted(files)


def is_client_component(text: str) -> bool:
    prefix = re.sub(r"^\s*(?://[^\n]*\n|/\*.*?\*/\s*)*", "", text, flags=re.S)
    return bool(re.match(r"[\"']use client[\"']\s*;", prefix))


def import_modules(text: str) -> Iterable[tuple[str, int]]:
    pattern = re.compile(r"(?:from\s+|import\s*\(\s*)[\"']([^\"']+)[\"']")
    for match in pattern.finditer(text):
        yield match.group(1), match.start()


def matching_brace_line_span(text: str, start: int) -> int | None:
    brace = text.find("{", start)
    if brace < 0:
        return None
    depth = 0
    quote: str | None = None
    escaped = False
    for index in range(brace, len(text)):
        char = text[index]
        if quote:
            if escaped:
                escaped = False
            elif char == "\\":
                escaped = True
            elif char == quote:
                quote = None
            continue
        if char in {"'", '"', "`"}:
            quote = char
        elif char == "{":
            depth += 1
        elif char == "}":
            depth -= 1
            if depth == 0:
                return line_number(text, index) - line_number(text, start) + 1
    return None


def normalized_code_lines(text: str) -> list[tuple[int, str]]:
    result: list[tuple[int, str]] = []
    in_block_comment = False
    for number, raw in enumerate(text.splitlines(), 1):
        line = raw.strip()
        if in_block_comment:
            if "*/" in line:
                in_block_comment = False
            continue
        if line.startswith("/*"):
            in_block_comment = "*/" not in line
            continue
        if not line or line.startswith("//") or line.startswith("import ") or re.fullmatch(r"[{}()[\],;]+", line):
            continue
        normalized = re.sub(r"\s+", " ", line)
        result.append((number, normalized))
    return result


def audit(files: list[Path], max_file_lines: int, max_component_lines: int, block_lines: int) -> list[Finding]:
    if not files:
        return [Finding("error", "NO_INPUT", ".", 1, "Nessun file TypeScript o JavaScript supportato trovato.")]

    findings: list[Finding] = []
    documents = {path: path.read_text(encoding="utf-8", errors="replace") for path in files}
    fetches: dict[str, list[tuple[Path, int]]] = defaultdict(list)
    tables: dict[str, list[tuple[Path, int]]] = defaultdict(list)
    messages: dict[str, list[tuple[Path, int]]] = defaultdict(list)
    blocks: dict[tuple[str, ...], list[tuple[Path, int]]] = defaultdict(list)

    for path, text in documents.items():
        lines = text.count("\n") + 1
        if lines > max_file_lines:
            findings.append(Finding("warning", "LARGE_FILE", str(path), 1, f"File di {lines} righe; verificare se contiene più responsabilità coese."))

        if is_client_component(text):
            for module, offset in import_modules(text):
                server_only = module in SERVER_ONLY_MODULES or module.endswith("/supabase/server") or module.endswith("/lib/server")
                if server_only:
                    findings.append(Finding("error", "SERVER_IMPORT_IN_CLIENT", str(path), line_number(text, offset), f"Il componente client importa il modulo server-only {module!r}."))
            for match in re.finditer(r"process\.env\.([A-Z][A-Z0-9_]*)", text):
                name = match.group(1)
                if name != "NODE_ENV" and not name.startswith("NEXT_PUBLIC_"):
                    findings.append(Finding("error", "PRIVATE_ENV_IN_CLIENT", str(path), line_number(text, match.start()), f"La variabile {name} non può essere letta nel bundle client."))

        function_re = re.compile(r"\b(?:export\s+)?(?:default\s+)?(?:async\s+)?function\s+([A-Z][\w$]*|use[A-Z][\w$]*)\s*\(")
        for match in function_re.finditer(text):
            span = matching_brace_line_span(text, match.end())
            if span and span > max_component_lines:
                findings.append(Finding("warning", "LARGE_COMPONENT", str(path), line_number(text, match.start()), f"{match.group(1)} occupa circa {span} righe; verificare responsabilità e sotto-componenti."))

        for match in re.finditer(r"fetch\s*\(\s*([\"'])(/api/[^\"']+)\1", text):
            fetches[match.group(2)].append((path, line_number(text, match.start())))
        for match in re.finditer(r"\.from\s*\(\s*([\"'])([^\"']+)\1\s*\)", text):
            tables[match.group(2)].append((path, line_number(text, match.start())))
        for match in re.finditer(r"([\"'`])([^\n]{20,220}?)\1", text):
            value = " ".join(match.group(2).split())
            if re.search(r"non è stato possibile|non disponibile|riprova", value, re.I):
                messages[value].append((path, line_number(text, match.start())))

        code_lines = normalized_code_lines(text)
        if block_lines > 1:
            for index in range(0, len(code_lines) - block_lines + 1):
                window = code_lines[index:index + block_lines]
                payload = tuple(line for _, line in window)
                if sum(len(line) for line in payload) >= 160:
                    blocks[payload].append((path, window[0][0]))

    for endpoint, occurrences in fetches.items():
        distinct = {path for path, _ in occurrences}
        if len(distinct) >= 2:
            path, line = occurrences[0]
            findings.append(Finding("warning", "REPEATED_FETCH", str(path), line, f"L’endpoint {endpoint!r} è chiamato da {len(distinct)} file; valutare un client o hook condiviso."))
    for table, occurrences in tables.items():
        distinct = {path for path, _ in occurrences}
        if len(distinct) >= 3:
            path, line = occurrences[0]
            findings.append(Finding("warning", "REPEATED_DATA_ACCESS", str(path), line, f"La tabella {table!r} è interrogata da {len(distinct)} file; verificare contratto e gestione errori condivisi."))
    for value, occurrences in messages.items():
        distinct = {path for path, _ in occurrences}
        if len(distinct) >= 2:
            path, line = occurrences[0]
            findings.append(Finding("warning", "REPEATED_ERROR_MESSAGE", str(path), line, f"Messaggio ripetuto in {len(distinct)} file; centralizzare classificazione o copy: {value[:90]!r}."))

    warned_pairs: set[tuple[str, str]] = set()
    for payload, occurrences in blocks.items():
        unique = sorted({(str(path), line) for path, line in occurrences})
        files_in_block = sorted({path for path, _ in unique})
        if len(files_in_block) < 2:
            continue
        pair = (files_in_block[0], files_in_block[1])
        if pair in warned_pairs:
            continue
        warned_pairs.add(pair)
        first_path, first_line = unique[0]
        locations = ", ".join(f"{Path(path).name}:{line}" for path, line in unique[:3])
        findings.append(Finding("warning", "DUPLICATE_BLOCK", first_path, first_line, f"Blocco di almeno {len(payload)} righe duplicato ({locations}); verificare se rappresenta una responsabilità comune."))
        if len(warned_pairs) >= 30:
            break
    return findings


def emit(findings: list[Finding], as_json: bool) -> int:
    errors = sum(item.severity == "error" for item in findings)
    warnings = sum(item.severity == "warning" for item in findings)
    if as_json:
        print(json.dumps({"findings": [asdict(item) for item in findings], "summary": {"errors": errors, "warnings": warnings}}, indent=2, ensure_ascii=False))
    else:
        for item in findings:
            print(f"[{item.severity.upper()}] {item.path}:{item.line} {item.code} — {item.message}")
        print(f"Audit Next.js: {errors} errori, {warnings} warning.")
    return 1 if errors else 0


def self_test() -> int:
    with tempfile.TemporaryDirectory(prefix="nextjs-audit-") as directory:
        root = Path(directory)
        clean = root / "clean.ts"
        clean.write_text("export function formatName(value: string) { return value.trim(); }\n", encoding="utf-8")
        duplicate = """export function SharedCard() {
  const title = 'Titolo abbastanza lungo';
  const copy = 'Descrizione abbastanza lunga';
  const state = { title, copy };
  if (!state.title) return null;
  const label = `${state.title}: ${state.copy}`;
  const result = label.toUpperCase();
  return result;
}
"""
        (root / "one.tsx").write_text(duplicate, encoding="utf-8")
        (root / "two.tsx").write_text(duplicate, encoding="utf-8")
        broken = root / "broken.tsx"
        broken.write_text("\"use client\";\nimport { headers } from \"next/headers\";\nexport function Broken() { return headers(); }\n", encoding="utf-8")

        clean_findings = audit([clean], 500, 180, 8)
        warning_findings = audit([root / "one.tsx", root / "two.tsx"], 500, 180, 8)
        broken_findings = audit([broken], 500, 180, 8)
        checks = [
            (not clean_findings, "caso pulito"),
            (any(item.severity == "warning" for item in warning_findings) and not any(item.severity == "error" for item in warning_findings), "caso warning"),
            (any(item.severity == "error" for item in broken_findings), "caso bloccante"),
        ]
        failed = [label for ok, label in checks if not ok]
        if failed:
            print("Self-test fallito: " + ", ".join(failed), file=sys.stderr)
            return 1
        print("Self-test audit_nextjs.py: clean, warning ed error verificati.")
        return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Audit di riuso, confini e debito tecnico Next.js.")
    parser.add_argument("paths", nargs="*", default=["."], help="File o directory da analizzare.")
    parser.add_argument("--max-file-lines", type=int, default=500)
    parser.add_argument("--max-component-lines", type=int, default=180)
    parser.add_argument("--block-lines", type=int, default=8)
    parser.add_argument("--json", action="store_true", dest="as_json")
    parser.add_argument("--self-test", action="store_true")
    args = parser.parse_args()
    if args.self_test:
        return self_test()
    files = collect_files(args.paths)
    return emit(audit(files, max(50, args.max_file_lines), max(30, args.max_component_lines), max(3, args.block_lines)), args.as_json)


if __name__ == "__main__":
    raise SystemExit(main())
