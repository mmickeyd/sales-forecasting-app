import json
from pathlib import Path

DATA_PATH = Path(__file__).parent / "data" / "results.json"

def load_data() -> list[dict]:
    with open(DATA_PATH, "r") as f:
        return json.load(f)