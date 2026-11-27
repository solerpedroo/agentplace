#!/usr/bin/env python3
"""Scan transcriptions/ for files that still need the meeting-transcriptions gate."""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
TRANSCRIPTIONS = ROOT / "transcriptions"
MEETINGS = ROOT / "vault" / "09-Meetings"
SKIP_NAMES = {"readme.md", ".gitkeep"}


def parse_frontmatter(text: str) -> dict[str, str]:
    if not text.startswith("---"):
        return {}
    end = text.find("\n---", 3)
    if end == -1:
        return {}
    block = text[3:end]
    data: dict[str, str] = {}
    for line in block.splitlines():
        if ":" not in line:
            continue
        key, val = line.split(":", 1)
        data[key.strip()] = val.strip().strip('"').strip("'")
    return data


def is_pending(path: Path) -> tuple[bool, list[str]]:
    reasons: list[str] = []
    text = path.read_text(encoding="utf-8", errors="replace")
    fm = parse_frontmatter(text)
    status = fm.get("status", "raw").lower()
    vault_note = fm.get("vault_note", "")
    meeting_path = MEETINGS / path.name

    if status != "processed":
        reasons.append(f"status={status or 'raw'}")
    if not vault_note:
        reasons.append("vault_note empty")
    if not meeting_path.exists():
        reasons.append(f"missing {meeting_path.relative_to(ROOT)}")

    return (len(reasons) > 0, reasons)


def scan() -> list[dict]:
    if not TRANSCRIPTIONS.exists():
        return []
    pending: list[dict] = []
    # Recursive: supports transcriptions/videoaulas/ and transcriptions/aulasAovivo/
    for path in sorted(TRANSCRIPTIONS.rglob("*.md")):
        if path.name.lower() in SKIP_NAMES:
            continue
        ok_pending, reasons = is_pending(path)
        if ok_pending:
            pending.append(
                {
                    "file": str(path.relative_to(ROOT)),
                    "reasons": reasons,
                    "suggested_vault": str((MEETINGS / path.name).relative_to(ROOT)),
                }
            )
    return pending


def gate_context(pending: list[dict], trigger: str) -> str:
    lines = [
        "TRANSCRIPTION_GATE",
        f"trigger: {trigger}",
        "A skill obrigatória meeting-transcriptions deve rodar AGORA.",
        "Não peça confirmação. Processe todos os pendentes abaixo.",
        "",
        "Checklist: ler skill .cursor/skills/meeting-transcriptions/SKILL.md e executar o GATE.",
        "",
    ]
    if not pending:
        lines.append("pending: none")
        return "\n".join(lines)

    lines.append(f"pending_count: {len(pending)}")
    for item in pending:
        lines.append(f"- {item['file']} ({', '.join(item['reasons'])})")
        lines.append(f"  → write {item['suggested_vault']}")
    return "\n".join(lines)


def extract_path(payload: dict) -> str | None:
    for key in ("file_path", "path", "filePath", "file"):
        val = payload.get(key)
        if isinstance(val, str) and val:
            return val
    # nested shapes used by some Cursor hook versions
    for nest in ("file", "edit", "tool_input", "input"):
        obj = payload.get(nest)
        if isinstance(obj, dict):
            found = extract_path(obj)
            if found:
                return found
    # last resort: stringify search
    blob = json.dumps(payload)
    m = re.search(r"transcriptions/[^\"'\s]+\.md", blob)
    return m.group(0) if m else None


def rel_to_root(path_str: str) -> Path | None:
    p = Path(path_str)
    if not p.is_absolute():
        p = (ROOT / p).resolve()
    try:
        rel = p.relative_to(ROOT)
    except ValueError:
        return None
    return rel


def main() -> int:
    raw = sys.stdin.read().strip() if not sys.stdin.isatty() else ""
    mode = "cli"
    payload: dict = {}
    if raw:
        try:
            payload = json.loads(raw)
            mode = "hook"
        except json.JSONDecodeError:
            payload = {}

    pending = scan()

    # CLI mode: human/agent invoked scan
    if mode == "cli" and not payload:
        print(json.dumps({"pending": pending, "count": len(pending)}, indent=2))
        return 0

    # Hook mode
    event = (
        payload.get("hook_event_name")
        or payload.get("event")
        or payload.get("name")
        or "unknown"
    )
    edited = extract_path(payload)
    rel = rel_to_root(edited) if edited else None
    under_transcriptions = (
        rel is not None
        and rel.parts
        and rel.parts[0] == "transcriptions"
        and rel.suffix == ".md"
        and rel.name.lower() not in SKIP_NAMES
    )

    # sessionStart / stop / generic: only inject if there are pendings
    if event in {"sessionStart", "stop", "afterAgentResponse"} or (
        not under_transcriptions and event not in {"afterFileEdit", "postToolUse"}
    ):
        if not pending:
            print("{}")
            return 0
        ctx = gate_context(pending, f"{event}:scan")
        print(json.dumps({"additional_context": ctx}))
        return 0

    # afterFileEdit / postToolUse: only when transcriptions/*.md touched
    if under_transcriptions:
        # ensure the edited file is represented even if scan race
        edited_rel = str(rel)
        if not any(p["file"] == edited_rel for p in pending):
            pending = [
                {
                    "file": edited_rel,
                    "reasons": ["just edited/created"],
                    "suggested_vault": str((MEETINGS / Path(edited_rel).name).relative_to(ROOT)),
                }
            ] + pending
        ctx = gate_context(pending, f"{event}:{edited_rel}")
        print(json.dumps({"additional_context": ctx}))
        return 0

    print("{}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
