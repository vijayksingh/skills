"""Inline every paper-icons/*.js into paper-icons.html between the ICON MODULES markers, so the page stays one file
that opens straight from disk. Run from anywhere: python3 docs/design/paper-icons/assemble.py"""
import pathlib, re
here = pathlib.Path(__file__).resolve().parent
page = here.parent / 'paper-icons.html'
s = page.read_text()
start = s.index('<!-- ICON MODULES'); start = s.index('-->', start) + 3
end = s.index('<!-- /ICON MODULES -->')
mods = sorted(p for p in here.glob('*.js'))
body = ''.join(f'\n<script>/* paper-icons/{m.name} */\n{m.read_text()}\n</script>' for m in mods) + '\n'
page.write_text(s[:start] + body + s[end:])
print(f'{len(mods)} icon modules inlined')
