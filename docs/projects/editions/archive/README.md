# Writing archive organizer

If a folder of writing exports has accumulated several copies of the same revision, this utility creates a new archive and a manifest. Every selected regular file gets its own entry. Identical content is flagged so you can decide what to keep.

The public edition adapts Aaron Breitbarth’s writing-export recovery workflow. The Python implementation and examples were prepared with artificial intelligence. It runs on your computer with Python 3.9 or newer and uses only the standard library.

## Try the sample

Download the [organizer and sample files](writing-archive-organizer.zip), unzip the folder and run this from the folder containing the script. You can also [inspect the Python source](organize.py).

```text
organize.py
sample/
  UTF-8doc_12_rev_3.txt
  field-note.txt
```

```sh
python3 organize.py sample writing-sample.zip
```

On Windows, you can use `py` in place of `python3`. Open the resulting archive and read `manifest.json`. The export with the revision number is grouped under document 12, revision 3. The loose field note is placed in the review folder. They have identical contents and each shows a copy count of two. Filenames alone would miss that match.

## Use your files

Pass the path to a folder of exports and a new output filename outside that folder. Quote paths containing spaces. The script recognizes the Grammarly text-export naming convention, including numbered download copies. It uses a Secure Hash Algorithm 256-bit digest to identify exact content duplicates. Revision labels come from filenames. The manifest records source paths and the archive contains the original contents, so a real archive may contain private writing. Symbolic links are skipped and an existing output file is protected against overwrite.
