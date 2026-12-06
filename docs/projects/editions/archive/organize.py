"""Group exported writing by document and revision. Python 3 standard library."""
from __future__ import annotations

import argparse
import hashlib
import json
import re
from collections import Counter
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

EXPORT_NAME = re.compile(
    r"UTF-8doc_(?P<doc>\d+)_rev_(?P<rev>\d+)(?: \(\d+\))?(?:\.txt)?",
    re.IGNORECASE,
)
COLUMNS = ["original_path", "archive_path", "document", "revision", "bytes",
           "sha256", "copies_in_selection"]


def write_archive(root: Path, destination: Path) -> int:
    files = sorted(p for p in root.rglob("*") if p.is_file() and not p.is_symlink())
    if not files:
        raise ValueError("The selected directory contains no regular files.")
    records = []
    with destination.open("xb") as output:
        try:
            with ZipFile(output, "w", compression=ZIP_DEFLATED) as archive:
                for number, path in enumerate(files, 1):
                    relative = path.relative_to(root).as_posix()
                    match = EXPORT_NAME.fullmatch(path.name)
                    doc, rev = match.groups() if match else ("", "")
                    bucket = f"documents/{doc}/revision-{rev}" if match else "review"
                    entry = f"{bucket}/{number:05d}/{path.name}"
                    digest = hashlib.sha256()
                    size = 0
                    with path.open("rb") as incoming, archive.open(entry, "w", force_zip64=True) as outgoing:
                        for chunk in iter(lambda: incoming.read(1024 * 1024), b""):
                            digest.update(chunk)
                            size += len(chunk)
                            outgoing.write(chunk)
                    records.append([relative, entry, doc, rev, size, digest.hexdigest()])
                counts = Counter(record[-1] for record in records)
                manifest = [dict(zip(COLUMNS, [*row, counts[row[-1]]])) for row in records]
                archive.writestr("manifest.json", json.dumps(manifest, indent=2))
        except BaseException:
            output.close()
            destination.unlink(missing_ok=True)
            raise
    return len(records)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, help="A folder of exported files")
    parser.add_argument("output", type=Path, help="New ZIP file outside the source folder")
    args = parser.parse_args()
    source, output = args.source.resolve(), args.output.resolve()
    if not source.is_dir():
        parser.error("Choose an existing source folder.")
    if output == source or source in output.parents:
        parser.error("Choose an output path outside the source folder.")
    try:
        count = write_archive(source, output)
    except (OSError, ValueError) as error:
        parser.exit(1, f"Archive could not be created: {error}\n")
    print(f"Archived {count} files in {output.name}.")


if __name__ == "__main__":
    main()
