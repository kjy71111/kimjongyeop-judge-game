"""판사 게임 화면·링크·넘침 점검 스크립트.

사용:
  python3 scripts/verify.py                # dist 를 로컬로 띄워 점검
  BASE=https://kimjongyeop-judge-game.vercel.app/ python3 scripts/verify.py

LD_LIBRARY_PATH=/workspace/.tools/chromelibs 가 필요합니다(샌드박스에 크로미움 lib 없음).
"""

import os
import re
import subprocess
import sys
import time
import urllib.error
import urllib.request

from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST = os.path.join(ROOT, "dist")
OUT = os.path.abspath(os.path.join(ROOT, "..", "judge-game-shots", "v3"))
PORT = 4174
BASE = os.environ.get("BASE", f"http://127.0.0.1:{PORT}/")
USE_LOCAL = "127.0.0.1" in BASE or "localhost" in BASE

os.makedirs(OUT, exist_ok=True)
problems = []


def note(msg):
    print(msg, flush=True)


def overflow(page, tag, where):
    m = page.evaluate(
        "() => ({sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth})"
    )
    bad = m["sw"] > m["cw"] + 1
    note(f"[{tag}] {where}: scrollWidth={m['sw']} clientWidth={m['cw']} {'OVERFLOW!' if bad else 'ok'}")
    if bad:
        problems.append(f"{tag} {where} 가로 넘침 {m['sw']}>{m['cw']}")


def shot(page, name):
    path = os.path.join(OUT, f"{name}.png")
    page.screenshot(path=path)
    note("saved " + path)


def check_links(page, tag, where):
    """화면 안의 링크·표기를 읽어 확인합니다."""
    data = page.evaluate(
        """() => ({
          body: document.body.innerText,
          links: [...document.querySelectorAll('a')].map(a => ({t: a.innerText.trim().replace(/\\s+/g,' '), h: a.href})),
        })"""
    )
    text = data["body"]
    hrefs = [l["h"] for l in data["links"]]
    checks = {
        "제작 표기": "제작: 김종엽 변호사" in text,
        "홈페이지 링크": any("kimjongyeop-law.vercel.app" in h for h in hrefs),
        "로툰 링크": any("youtube.com" in h for h in hrefs),
        "법정 추리 보드 링크": any("kimjongyeop-courtroom-clue.vercel.app" in h for h in hrefs),
    }
    line = " / ".join(f"{k}={'O' if v else 'X'}" for k, v in checks.items())
    note(f"[{tag}] {where} 링크 점검: {line}")
    for k, v in checks.items():
        if not v:
            problems.append(f"{tag} {where} {k} 없음")
    return data


def play_through(page, tag):
    page.get_by_role("button", name=re.compile("개정하기")).click()
    page.wait_for_selector("text=사건 기록 제1호")
    page.wait_for_timeout(500)
    shot(page, f"{tag}-2-round1")
    overflow(page, tag, "round1")
    if page.get_by_role("button", name=re.compile("안내")).count() == 0:
        problems.append(f"{tag} round1 안내 버튼 없음")
    else:
        page.get_by_role("button", name=re.compile("안내")).first.click()
        page.wait_for_selector("#guide-title")
        shot(page, f"{tag}-3-guide-from-round")
        page.get_by_role("button", name=re.compile("닫고 계속하기")).click()
        page.wait_for_timeout(300)

    page.get_by_role("button", name=re.compile("유죄")).first.click()
    page.wait_for_timeout(1600)
    shot(page, f"{tag}-4-reveal1")
    overflow(page, tag, "reveal1")

    for pick in ["무죄", "유죄", "무죄", "무죄"]:
        page.get_by_role("button", name=re.compile("다음 사건 보기")).first.click()
        page.wait_for_timeout(450)
        page.get_by_role("button", name=re.compile(pick)).first.click()
        page.wait_for_timeout(900)

    page.get_by_role("button", name=re.compile("최종 판사 성향표")).first.click()
    page.wait_for_timeout(1800)
    shot(page, f"{tag}-5-result-top")
    overflow(page, tag, "result")
    check_links(page, tag, "result")
    page.get_by_role("button", name=re.compile("안내")).first.click()
    page.wait_for_selector("#guide-title")
    shot(page, f"{tag}-6-guide-from-result")
    page.keyboard.press("Escape")
    page.wait_for_timeout(400)
    if page.query_selector("#guide-title"):
        problems.append(f"{tag} 모달 ESC 닫기 실패")
    page.mouse.wheel(0, 6000)
    page.wait_for_timeout(800)
    shot(page, f"{tag}-7-result-bottom")


def run():
    srv = None
    if USE_LOCAL:
        srv = subprocess.Popen(
            [sys.executable, "-m", "http.server", str(PORT), "--directory", DIST, "--bind", "127.0.0.1"],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        time.sleep(1.5)
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(args=["--no-sandbox", "--disable-dev-shm-usage", "--disable-gpu"])
            for w, h, tag in [(390, 844, "390"), (1280, 800, "pc")]:
                mobile = w < 500
                ctx = browser.new_context(
                    viewport={"width": w, "height": h},
                    device_scale_factor=2 if mobile else 1,
                    is_mobile=mobile,
                    has_touch=mobile,
                )
                page = ctx.new_page()
                errors = []
                page.on("console", lambda m: errors.append(f"console.{m.type}: {m.text}") if m.type == "error" else None)
                page.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))

                page.goto(BASE, wait_until="load", timeout=45000)
                page.wait_for_timeout(800)
                shot(page, f"{tag}-1-start")
                overflow(page, tag, "start")
                check_links(page, tag, "start")

                # 안내 모달 열기/닫기
                page.get_by_role("button", name=re.compile("1분 안내")).first.click()
                page.wait_for_selector("#guide-title")
                page.wait_for_timeout(500)
                shot(page, f"{tag}-1b-guide-modal")
                pdf_href = page.evaluate(
                    """() => { const a=[...document.querySelectorAll('a')].find(a=>a.href.endsWith('/guide.pdf')); return a? a.href : null; }"""
                )
                note(f"[{tag}] PDF 링크: {pdf_href}")
                if not pdf_href:
                    problems.append(f"{tag} 모달 PDF 링크 없음")
                if not page.is_visible("text=제작: 김종엽 변호사"):
                    problems.append(f"{tag} 모달 제작 표기 없음")
                page.get_by_role("button", name=re.compile("안내 닫기")).click()
                page.wait_for_timeout(400)
                if page.query_selector("#guide-title"):
                    problems.append(f"{tag} 모달 X 닫기 실패")

                play_through(page, tag)

                note(f"[{tag}] 콘솔 에러 {len(errors)}건")
                for e in errors:
                    note("   " + e)
                    problems.append(f"{tag} {e}")

                # 통계 페이지는 그대로 동작해야 합니다
                page.goto(BASE + "#/stats", wait_until="load", timeout=45000)
                page.wait_for_timeout(2500)
                shot(page, f"{tag}-8-stats")
                overflow(page, tag, "stats")
                ctx.close()
            browser.close()

        # guide.pdf 상태 (로컬 서버가 살아 있는 동안 확인)
        pdf_url = BASE.rstrip("/") + "/guide.pdf"
        try:
            req = urllib.request.Request(pdf_url, method="HEAD")
            with urllib.request.urlopen(req, timeout=30) as r:
                note(
                    f"guide.pdf {r.status} {r.headers.get('content-type')} {r.headers.get('content-length')} bytes"
                )
                if r.status != 200:
                    problems.append("guide.pdf " + str(r.status))
        except Exception as e:  # noqa: BLE001
            note("guide.pdf error " + str(e))
            problems.append("guide.pdf " + str(e))
    finally:
        if srv is not None:
            srv.terminate()

    note("")
    if problems:
        note("문제:")
        for x in problems:
            note(" - " + x)
        sys.exit(1)
    note("모든 점검 통과")


if __name__ == "__main__":
    run()
