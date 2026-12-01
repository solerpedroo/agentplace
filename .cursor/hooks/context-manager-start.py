"""Point agents at the operational checkpoint without reading its contents."""

import argparse
import json
from pathlib import Path


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("runtime", choices=["cursor", "codex"])
    runtime = parser.parse_args().runtime
    checkpoint = Path(__file__).resolve().parents[2] / "CONTEXT.md"
    if not checkpoint.is_file():
        print("{}")
        return
    message = (
        "AgentPlace: leia integralmente CONTEXT.md e aplique context-manager. "
        "Confira branch, Git, vault e ADRs; atualize o checkpoint no fechamento "
        "de tarefas com escrita autorizada."
    )
    payload = (
        {"additional_context": message}
        if runtime == "cursor"
        else {"hookSpecificOutput": {"hookEventName": "SessionStart", "additionalContext": message}}
    )
    print(json.dumps(payload))


if __name__ == "__main__":
    main()
