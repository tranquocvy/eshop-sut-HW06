"""Render the three submission PDFs from their UTF-8 Markdown sources."""

import argparse
import os
import re
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.parse import quote, unquote, urlsplit

from markdown_it import MarkdownIt
from pypdf import PdfWriter
from pypdf.generic import NameObject, TextStringObject


ROOT = Path(__file__).resolve().parents[1]
BUNDLE_HOST = "hw06-bundle.invalid"
REPOSITORY = "https://github.com/tranquocvy/eshop-sut-HW06/blob/main/"
SOURCES = ("Report.md", "ai/AI_Audit_Report.md", "ai/AI_Critique.md")
PRINT_CSS = """
@page {
  margin: 14mm 13mm 16mm;
  @bottom-center { content: counter(page) " / " counter(pages); color: #455463; font-size: 8pt; }
}
* { box-sizing: border-box; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { margin: 0; color: #1c2834; font: 10pt/1.38 "Segoe UI", Arial, sans-serif; }
h1, h2, h3, h4 { color: #184b61; break-after: avoid; line-height: 1.2; }
h1 { font-size: 23pt; margin: 0 0 12pt; }
h2 { font-size: 15pt; margin: 15pt 0 7pt; }
h3 { font-size: 12pt; margin: 11pt 0 5pt; }
p, ul, ol { margin: 0 0 6pt; orphans: 3; widows: 3; }
li + li { margin-top: 2pt; }
a { color: #07597c; text-decoration: underline; overflow-wrap: anywhere; }
code { font: 0.91em Consolas, monospace; overflow-wrap: anywhere; }
pre { background: #eef3f6; padding: 7pt; white-space: pre-wrap; }
table { width: 100%; border-collapse: collapse; margin: 4pt 0 9pt; }
thead { display: table-header-group; }
tr { break-inside: avoid; }
th, td { border: 1px solid #c4d0d8; padding: 3pt 5pt; vertical-align: top; overflow-wrap: anywhere; }
th { background: #184b61; color: white; text-align: left; }
tr:nth-child(even) td { background: #eef3f6; }
img { display: block; max-width: 100%; max-height: 139mm; margin-inline: auto; break-inside: avoid; }
.audit table:nth-of-type(2) :is(th, td):nth-child(3) { width: 11%; white-space: nowrap; }
"""


def markdown_html(source):
    md = MarkdownIt("commonmark", {"html": False}).enable("table")
    tokens = md.parse(source.read_text(encoding="utf-8-sig"))
    for i, token in enumerate(tokens):
        if token.type == "heading_open":
            heading = tokens[i + 1].content.lower()
            token.attrSet("id", re.sub(r"[^\w -]", "", heading).replace(" ", "-"))
        for child in token.children or ():
            if child.type not in {"link_open", "image"}:
                continue
            attribute = "src" if child.type == "image" else "href"
            url = urlsplit(child.attrGet(attribute))
            if url.scheme or url.netloc or not url.path:
                continue
            target = (source.parent / unquote(url.path)).resolve()
            if child.type == "image":
                if not target.is_file():
                    raise FileNotFoundError(target)
                href = target.as_uri()
            elif target.is_relative_to(ROOT):
                href = f"https://{BUNDLE_HOST}/" + quote(target.relative_to(ROOT).as_posix())
            else:
                href = REPOSITORY + quote(target.relative_to(ROOT.parent).as_posix())
            suffix = url._replace(scheme="", netloc="", path="").geturl()
            child.attrSet(attribute, href + suffix)
    return md.renderer.render(tokens, md.options, {})


def write_portable_links(source, destination):
    writer = PdfWriter(clone_from=source)
    for page in writer.pages:
        for reference in page.get("/Annots", []):
            action = reference.get_object().get("/A")
            if not action or action.get("/S") != "/URI":
                continue
            url = urlsplit(str(action.get("/URI", "")))
            if url.netloc != BUNDLE_HOST:
                continue
            target = ROOT / unquote(url.path.lstrip("/"))
            path = Path(os.path.relpath(target, destination.parent)).as_posix()
            action[NameObject("/URI")] = TextStringObject(
                url._replace(scheme="", netloc="", path=quote(path)).geturl())
    writer.write(destination)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--chrome", required=True, type=Path)
    args = parser.parse_args()
    out = ROOT / "exports" / "pdf"
    out.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(prefix="hw06-pdf-") as work:
        work = Path(work)
        for name in SOURCES:
            source = ROOT / name
            html = work / (source.stem + ".html")
            printed = work / (source.stem + ".pdf")
            destination = out / printed.name
            orientation = "portrait" if source.stem == "AI_Critique" else "landscape"
            body_class = ' class="audit"' if source.stem == "AI_Audit_Report" else ""
            html.write_text(
                '<!doctype html><html lang="vi"><meta charset="utf-8">'
                f"<title>{source.stem}</title><style>{PRINT_CSS}"
                f"@page {{ size: A4 {orientation}; }}</style><body{body_class}>"
                f"{markdown_html(source)}</body></html>", encoding="utf-8")
            subprocess.run([str(args.chrome.resolve()), "--headless", "--disable-gpu",
                            f"--user-data-dir={work / 'chrome'}", "--no-pdf-header-footer",
                            f"--print-to-pdf={printed}", html.as_uri()], check=True, timeout=90)
            write_portable_links(printed, destination)
            print(destination.relative_to(ROOT))


if __name__ == "__main__":
    main()
