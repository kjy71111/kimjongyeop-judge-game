"""판사 게임 화면 점검용 스크린샷 (로컬 dist 를 띄워서 촬영).

사용: python3 scripts/shots.py
결과: work/judge-game-shots/v2/*.png  (+ 콘솔에 가로 넘침 수치)
"""

import os
import re
import subprocess
import sys
import time

from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST = os.path.join(ROOT, "dist")
OUT = os.path.abspath(os.path.join(ROOT, "..", "judge-game-shots", "v2"))
PORT = 4173
# BASE 환경변수를 주면 그 주소(예: 실제 배포 URL)를 찍습니다.
BASE = os.environ.get("BASE", f"http://127.0.0.1:{PORT}/")
USE_LOCAL = "/127.0.0.1" in BASE or "localhost" in BASE

os.makedirs(OUT, exist_ok=True)


def shot(page, name):
    path = os.path.join(OUT, f"{name}.png")
    page.screenshot(path=path)
    print("saved", path)


def overflow(page, tag, where):
    m = page.evaluate(
        "() => ({sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth,"
        " sx: window.scrollX})"
    )
    bad = m["sw"] > m["cw"] + 1
    print(f"[{tag}] {where}: scrollWidth={m['sw']} clientWidth={m['cw']} {'OVERFLOW!' if bad else 'ok'}")


def sticky_check(page, tag):
    box = page.get_by_role("button", name=re.compile("유죄")).first.bounding_box()
    vh = page.viewport_size["height"]
    if box is None:
        print(f"[{tag}] sticky: button not found")
        return
    visible = box["y"] >= 0 and box["y"] + box["height"] <= vh + 1
    print(
        f"[{tag}] sticky: 유죄 버튼 y={box['y']:.0f} h={box['height']:.0f} viewport={vh} "
        f"{'보임' if visible else '화면 밖!'}"
    )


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
            browser = p.chromium.launch()
            for w, h, tag in [(390, 844, "390"), (360, 740, "360"), (1280, 900, "desktop")]:
                mobile = w < 500
                ctx = browser.new_context(
                    viewport={"width": w, "height": h},
                    device_scale_factor=2 if mobile else 1,
                    is_mobile=mobile,
                    has_touch=mobile,
                )
                page = ctx.new_page()
                page.goto(BASE, wait_until="networkidle")
                page.wait_for_timeout(600)
                shot(page, f"{tag}-1-start")
                overflow(page, tag, "start")

                page.get_by_role("button", name=re.compile("개정하기")).click()
                page.wait_for_selector("text=사건 기록 제1호")
                page.wait_for_timeout(700)
                shot(page, f"{tag}-2-round1")
                overflow(page, tag, "round1")
                if mobile:
                    sticky_check(page, tag)

                # 사건 1: 유죄
                page.get_by_role("button", name=re.compile("유죄")).first.click()
                page.wait_for_timeout(1500)
                shot(page, f"{tag}-3-reveal1")
                overflow(page, tag, "reveal1")
                page.mouse.wheel(0, 4000)
                page.wait_for_timeout(600)
                shot(page, f"{tag}-4-reveal1-bottom")

                # 남은 4사건: 무죄/유죄 섞어서
                picks = ["무죄", "유죄", "무죄", "무죄"]
                for pick in picks:
                    page.get_by_role("button", name=re.compile("다음 사건 보기")).first.click()
                    page.wait_for_timeout(500)
                    page.get_by_role("button", name=re.compile(pick)).first.click()
                    page.wait_for_timeout(900)

                page.get_by_role("button", name=re.compile("최종 판사 성향표")).first.click()
                page.wait_for_timeout(1800)
                shot(page, f"{tag}-5-result-top")
                overflow(page, tag, "result")
                page.mouse.wheel(0, 5000)
                page.wait_for_timeout(700)
                shot(page, f"{tag}-6-result-bottom")

                page.goto(BASE + "#/stats", wait_until="networkidle")
                page.wait_for_timeout(2000)
                shot(page, f"{tag}-7-stats")
                overflow(page, tag, "stats")
                page.mouse.wheel(0, 4000)
                page.wait_for_timeout(600)
                shot(page, f"{tag}-8-stats-bottom")

                ctx.close()
            browser.close()
    finally:
        if srv is not None:
            srv.terminate()


if __name__ == "__main__":
    run()
