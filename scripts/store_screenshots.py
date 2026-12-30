"""Makes the store listing images: five 1280x800 pictures per language and a 440x280 tile.

    python scripts/store_screenshots.py

Writes to store/screenshots/{en,ko,zh,pt,es}/ and store/promo-440x280.png.
The store takes at most five pictures per language, so each one has a headline and two screens.
The screens are taken by guide_screenshots.py: the real extension and server on a stand-in chat page.
"""

from __future__ import annotations

import base64
import shutil
import sys
import tempfile
import threading
from http.server import ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright

import guide_screenshots as guide

ROOT = Path(__file__).resolve().parent.parent
EXTENSION_DIR = ROOT / "extension"
OUT = ROOT / "store"

# Two screens per picture: file, then the part of it that is shown (x, y, width, height).
DIALOG = (225, 205, 730, 545)
CARD = (265, 140, 650, 490)
PICTURES = {
    "1-check-messages.png": (("02-warning.png", DIALOG), ("03-blocked-message.png", DIALOG)),
    "2-check-files.png": (("04-file.png", DIALOG), ("12-activity-log.png", (0, 0, 888, 585))),
    "3-ai-services.png": (("08-services.png", (0, 0, 888, 641)), ("05-blocked-service.png", CARD)),
    "4-data-rules.png": (("11-data-rules.png", (0, 0, 888, 690)), ("11-data-rules.png", (0, 697, 888, 690))),
    "5-team-server.png": (("17-server-admin.png", (0, 0, 1180, 620)), ("20-server-services.png", (0, 0, 1180, 620))),
}

WORDS = {
    "en": [
        ("Checked before it is sent", "Warns or blocks when a message holds personal data, card numbers or keys. The check runs in your browser."),
        ("Files are checked too", "Text, Word, Excel and PowerPoint. The activity log stays in your browser."),
        ("Decide which AI services are allowed", "Allow, warn about or block 66 known services, or add your own."),
        ("16 built-in rules, plus your own", "Add keywords or patterns, and try them before you use them."),
        ("The same settings for the whole team", "With an optional open-source server that you run yourself."),
    ],
    "ko": [
        ("전송 전 개인정보 및 키 검사", "개인정보, 카드번호, 키가 포함된 메시지를 경고 또는 차단. 브라우저 내부에서 검사"),
        ("첨부 파일 검사", "텍스트, Word, Excel, PowerPoint 지원. 활동 기록은 브라우저에만 보관"),
        ("AI 서비스별 허용, 경고, 차단", "기본 등록 66개 서비스 지정 및 직접 추가"),
        ("기본 규칙 16개 및 사용자 규칙", "키워드 또는 정규식 추가, 적용 전 규칙 시험"),
        ("팀 전체에 동일한 설정 적용", "자체 운영하는 오픈소스 관리 서버(선택)"),
    ],
    "zh": [
        ("发送之前先检查", "消息中包含个人信息、卡号或密钥时发出警告或进行阻止。检查在您的浏览器中进行。"),
        ("文件同样接受检查", "支持文本、Word、Excel 和 PowerPoint。活动日志仅保存在浏览器中。"),
        ("决定允许使用哪些 AI 服务", "允许、警告或阻止 66 项已知服务，也可以自行添加。"),
        ("16 条内置规则，还可自定义", "添加关键词或表达式，并在使用前进行测试。"),
        ("整个团队使用相同设置", "可选的开源管理服务器，由您自行运行。"),
    ],
    "pt": [
        ("Verificado antes do envio", "Avisa ou bloqueia quando há dados pessoais, números de cartão ou chaves. A verificação é feita no navegador."),
        ("Os arquivos também são verificados", "Texto, Word, Excel e PowerPoint. O registro de atividades fica no navegador."),
        ("Decida quais serviços de IA são permitidos", "Permita, avise ou bloqueie 66 serviços conhecidos, ou adicione os seus."),
        ("16 regras incluídas e as suas próprias", "Adicione palavras-chave ou padrões e teste antes de usar."),
        ("As mesmas configurações para toda a equipe", "Com um servidor opcional de código aberto, mantido por você."),
    ],
    "es": [
        ("Se comprueba antes de enviar", "Avisa o bloquea si hay datos personales, números de tarjeta o claves. La comprobación se hace en tu navegador."),
        ("Los archivos también se comprueban", "Texto, Word, Excel y PowerPoint. El registro de actividad se queda en el navegador."),
        ("Decide qué servicios de IA se permiten", "Permite, avisa o bloquea 66 servicios conocidos, o añade los tuyos."),
        ("16 reglas incluidas y las tuyas propias", "Añade palabras clave o patrones y pruébalos antes de usarlos."),
        ("La misma configuración para todo el equipo", "Con un servidor opcional de código abierto que administras tú."),
    ],
}

PICTURE = """<!doctype html><html lang="__LANG__"><meta charset="utf-8">
<style>
  html, body { margin: 0; width: 1280px; height: 800px; }
  body { background: #0b2a6f; color: #fff; font-family: "Segoe UI", "Malgun Gothic", "Microsoft YaHei", system-ui, sans-serif; }
  :lang(zh) body { font-family: "Segoe UI", "Microsoft YaHei", sans-serif; }
  header { height: 178px; box-sizing: border-box; padding: 34px 50px 0; }
  .brand { display: flex; align-items: center; gap: 9px; font-size: 16px; font-weight: 600; opacity: .9; }
  .brand img { width: 24px; height: 24px; background: #fff; border-radius: 6px; padding: 2px; }
  h1 { font-size: 38px; line-height: 1.2; margin: 12px 0 6px; }
  p { margin: 0; font-size: 19px; opacity: .88; }
  main { display: flex; justify-content: center; align-items: center; gap: 20px; height: 592px; }
  .pair { position: relative; width: 1180px; height: 560px; }
  .pair .shot { position: absolute; left: 0; top: 0; }
  .pair .shot + .shot { left: auto; top: auto; right: 0; bottom: 0; }
  .shot { background-color: #fff; background-repeat: no-repeat; border-radius: 12px; box-shadow: 0 14px 40px rgba(0, 0, 0, .35); }
</style>
<header><div class="brand"><img src="__ICON__" alt="">KYRA AI Guardrail Free</div><h1>__TITLE__</h1><p>__SUB__</p></header>
<main>__SHOTS__</main></html>"""

TILE = """<!doctype html><meta charset="utf-8">
<style>
  html, body { margin: 0; width: 440px; height: 280px; }
  body { background: #0b2a6f; color: #fff; font-family: "Segoe UI", system-ui, sans-serif; display: flex; flex-direction: column;
         justify-content: center; padding: 0 36px; box-sizing: border-box; }
  .brand { display: flex; align-items: center; gap: 12px; font-size: 21px; font-weight: 700; }
  .brand img { width: 44px; height: 44px; background: #fff; border-radius: 10px; padding: 4px; }
  h1 { font-size: 25px; line-height: 1.25; margin: 22px 0 10px; font-weight: 700; }
  p { margin: 0; font-size: 14px; opacity: .85; }
</style>
<div class="brand"><img src="__ICON__" alt="">KYRA AI Guardrail Free</div>
<h1>Keep personal data and keys out of AI chats</h1>
<p>Checked in your browser. What you type is never sent.</p>"""


def as_data(path: Path) -> str:
    return "data:image/png;base64," + base64.b64encode(path.read_bytes()).decode()


def shot(folder: Path, name: str, part: tuple[int, int, int, int], width: int = 580) -> str:
    x, y, w, h = part
    scale = width / w
    full = full_width(folder / name)
    return (f'<div class="shot" style="width:{width}px;height:{round(h * scale)}px;background-image:url({as_data(folder / name)});'
            f'background-size:{full * scale}px auto;background-position:{-x * scale}px {-y * scale}px"></div>')


def full_width(path: Path) -> int:
    return int.from_bytes(path.read_bytes()[16:20], "big")  # the width in a PNG header


def compose(p, lang: str, screens: Path) -> None:
    out = OUT / "screenshots" / lang
    shutil.rmtree(out, ignore_errors=True)
    out.mkdir(parents=True)
    browser = p.chromium.launch(channel="chromium", headless=True)
    try:
        page = browser.new_page(viewport={"width": 1280, "height": 800})
        for (name, parts), (title, sub) in zip(PICTURES.items(), WORDS[lang], strict=True):
            html = PICTURE.replace("__LANG__", lang).replace("__ICON__", as_data(EXTENSION_DIR / "icons" / "icon128.png"))
            wide = parts[0][1][2] > 1000  # whole pages overlap, so that they stay readable
            shots = "".join(shot(screens, file, part, 830 if wide else 580) for file, part in parts)
            shots = f'<div class="pair">{shots}</div>' if wide else shots
            page.set_content(html.replace("__TITLE__", title).replace("__SUB__", sub).replace("__SHOTS__", shots))
            page.wait_for_timeout(200)
            assert page.evaluate("document.querySelector('header').scrollHeight") <= 178, (lang, name, "the headline is too long")
            page.screenshot(path=str(out / name))
    finally:
        browser.close()
    print(lang, sorted(f.name for f in out.iterdir()))


def tile(p) -> None:
    browser = p.chromium.launch(headless=True)
    try:
        page = browser.new_page(viewport={"width": 440, "height": 280})
        page.set_content(TILE.replace("__ICON__", (EXTENSION_DIR / "icons" / "icon128.png").as_uri()))
        # set_content pages cannot read file: images, so the icon is put in as data.
        data = base64.b64encode((EXTENSION_DIR / "icons" / "icon128.png").read_bytes()).decode()
        page.evaluate("d => { document.querySelector('img').src = 'data:image/png;base64,' + d; }", data)
        page.wait_for_timeout(300)
        page.screenshot(path=str(OUT / "promo-440x280.png"))
    finally:
        browser.close()
    print("promo tile written")


def main() -> int:
    server = ThreadingHTTPServer(("127.0.0.1", 0), guide.Handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    try:
        with sync_playwright() as p, tempfile.TemporaryDirectory() as tmp:
            guide.OUT = Path(tmp)
            for lang in WORDS:
                guide.capture(p, lang, server.server_address[1])
                compose(p, lang, Path(tmp) / lang)
            tile(p)
    finally:
        server.shutdown()
    return 0


if __name__ == "__main__":
    sys.exit(main())
