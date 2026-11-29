"""Une los archivos de src/ en un único index.html jugable.
Uso:  python3 tools/build.py   (desde la carpeta del proyecto)"""
from pathlib import Path
root = Path(__file__).resolve().parent.parent
src = root / "src"
logic = (src / "logic.js").read_text(encoding="utf-8").split("//LOGIC-END")[0].replace("//LOGIC-START", "")
js = "\n".join([logic] + [(src / f).read_text(encoding="utf-8") for f in ("gfx.js", "audio.js", "ui.js", "title.js")])
shell = (src / "shell.html").read_text(encoding="utf-8")
(root / "index.html").write_text(shell.replace("/*SCRIPT*/", js), encoding="utf-8")
print("index.html generado")
