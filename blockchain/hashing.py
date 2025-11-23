import hashlib
from typing import List

import pandas as pd


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def sha256_file(path: str, chunk_size: int = 1024 * 1024) -> str:
    """Compute SHA-256 hash for a file in a streaming manner."""
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(chunk_size), b""):
            h.update(chunk)
    return h.hexdigest()


def merkle_root_from_rows(df: pd.DataFrame) -> str:
    """Compute a simple Merkle root from the CSV row hashes.

    Each row is serialized as UTF-8 CSV and hashed with SHA-256. The
    resulting leaf hashes are combined pairwise until a single root is
    obtained.
    """
    if df.empty:
        return sha256_bytes(b"")

    # Serialize each row deterministically.
    row_hashes: List[str] = []
    for _, row in df.iterrows():
        # Convert to comma-separated string with a stable column order.
        row_str = ",".join(str(row[col]) for col in df.columns)
        row_hashes.append(sha256_bytes(row_str.encode("utf-8")))

    # Pad if odd number of leaves.
    if len(row_hashes) % 2 == 1:
        row_hashes.append(row_hashes[-1])

    current_level = row_hashes
    while len(current_level) > 1:
        next_level: List[str] = []
        for i in range(0, len(current_level), 2):
            combined = (current_level[i] + current_level[i + 1]).encode("utf-8")
            next_level.append(sha256_bytes(combined))
        if len(next_level) % 2 == 1 and len(next_level) > 1:
            next_level.append(next_level[-1])
        current_level = next_level

    return current_level[0]
