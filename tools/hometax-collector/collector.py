# 홈택스 개인용 추출기 v2 (세금미리보기) — Windows 실행파일로 빌드됨
# - 본인 PC에서 본인이 직접 로그인한 홈택스 화면만 읽음. 아이디·비밀번호·인증서 비밀번호는 받지 않음
# - 로그인 자동 감지 → 필요한 화면을 메뉴 글자로 찾아 자동으로 열고 '조회' → 표를 담음
#   (자동으로 못 열면 사용자가 그 화면을 열고 엔터 = 수동 담기)
# - 담은 표를 앱 자료(연도별 신고·올해 지급)로 바꿔, 기본 브라우저로 앱을 열어 바로 넘김
#   (주소의 # 뒤 조각으로 넘기므로 서버로 전송되지 않음) + 바탕화면에 원본 파일 백업
# 벤치마킹: 공개 홈택스 자동화 프로젝트(Selenium)들의 websquare 주소 형식·mf_txppWframe 구조
import json, sys, os, re, time, base64, datetime, webbrowser
from playwright.sync_api import sync_playwright

APP_URL = os.environ.get("TAXPREVIEW_URL", "https://income-tax-simulation-service.vercel.app")
HOME = "https://hometax.go.kr/websquare/websquare.html?w2xPath=/ui/pp/index_pp.xml"
VERSION = 2

# 담을 화면: (종류, 메뉴에서 차례로 누를 글자들)
TARGETS = [
    ("filed", "종합소득세 신고내역", [["세금신고"], ["신고서 조회", "신고서조회"], ["전자신고 결과 조회", "전자신고결과조회"]]),
    ("payments", "지급명세서(올해 받은 소득)", [["My홈택스", "MY홈택스"], ["지급명세서", "지급명세서 등 제출내역"]]),
    ("guide", "종합소득세 신고도움", [["세금신고"], ["종합소득세 신고"], ["신고도움 서비스", "신고도움서비스"]]),
]

TABLE_JS = """() => [...document.querySelectorAll('table')].map(t => ({
  caption: (t.querySelector('caption')?.innerText || t.getAttribute('summary') || '').trim(),
  rows: [...t.querySelectorAll('tr')].map(tr => [...tr.querySelectorAll('th,td')].map(c => c.innerText.replace(/\\s+/g,' ').trim())).filter(r => r.some(Boolean))
})).filter(t => t.rows.length >= 2)"""

def log(msg):
    print(msg, flush=True)

def grab_tables(page):
    out = []
    for f in page.frames:
        try:
            out.extend(f.evaluate(TABLE_JS))
        except Exception:
            pass
    return out

def logged_in(page):
    for f in page.frames:
        try:
            if f.locator("text=로그아웃").first.is_visible(timeout=200):
                return True
        except Exception:
            pass
    return False

def click_text(page, words, timeout=4000):
    """여러 frame에서 보이는 글자를 찾아 누름. 찾으면 True"""
    for w in words:
        for f in page.frames:
            try:
                loc = f.get_by_text(w, exact=False).first
                if loc.is_visible(timeout=300):
                    loc.click(timeout=timeout)
                    return True
            except Exception:
                continue
    return False

def press_search(page):
    for w in ["조회하기", "조회"]:
        for f in page.frames:
            try:
                b = f.locator(f"input[value='{w}'], button:has-text('{w}'), a:has-text('{w}')").first
                if b.is_visible(timeout=300):
                    b.click(timeout=3000)
                    return True
            except Exception:
                continue
    return False

def wait_idle(page, sec=2.5):
    try:
        page.wait_for_load_state("networkidle", timeout=8000)
    except Exception:
        pass
    time.sleep(sec)

# ---------- 표 → 앱 자료 (lib/collectorMap.mjs와 같은 규칙) ----------
def num(s):
    t = re.sub(r"[^0-9-]", "", str(s or ""))
    try:
        return int(t) if t not in ("", "-") else None
    except ValueError:
        return None

def col(head, *keys):
    for i, h in enumerate(head):
        hh = h.replace(" ", "")
        if any(k in hh for k in keys):
            return i
    return -1

def map_tables(captures):
    filed, payments, unknown = [], [], 0
    for cap in captures:
        for t in cap["tables"]:
            head, rows = t["rows"][0], t["rows"][1:]
            cy, crev, cdec, cpay = col(head, "귀속연도", "귀속년도", "과세연도", "귀속"), col(head, "수입금액", "총수입"), col(head, "결정세액"), col(head, "납부할", "환급", "차감")
            cm, camt, ctax, cpy = col(head, "지급월", "귀속월", "지급연월"), col(head, "지급액", "지급금액", "총지급"), col(head, "소득세"), col(head, "상호", "징수의무자", "지급자", "법인명")
            if cy >= 0 and (crev >= 0 or cdec >= 0) and cm < 0:
                for r in rows:
                    y = num(r[cy]) if cy < len(r) else None
                    if y and 2000 < y < 2100:
                        g = lambda c: num(r[c]) if 0 <= c < len(r) else None
                        filed.append({"year": y, "revenue": g(crev), "decided": g(cdec), "pay": g(cpay), "method": None, "source": "collector"})
            elif camt >= 0 and cm >= 0:
                for r in rows:
                    amt = num(r[camt]) if camt < len(r) else None
                    if not amt:
                        continue
                    m = re.search(r"(20\d{2})\D?(\d{1,2})", str(r[cm])) or re.search(r"^(\d{1,2})$", str(r[cm]).strip())
                    year = int(m.group(1)) if m and m.lastindex == 2 else None
                    month = int(m.group(2)) if m and m.lastindex == 2 else (int(m.group(1)) if m else 1)
                    tax = num(r[ctax]) if 0 <= ctax < len(r) else 0
                    payments.append({"year": year, "month": month, "payer": r[cpy] if 0 <= cpy < len(r) else "", "amount": amt, "withheldIncome": tax or 0, "withheldLocal": (tax or 0) // 10, "source": "collector"})
            else:
                unknown += 1
    # 같은 연도 중복 제거
    seen, uniq = set(), []
    for f in filed:
        if f["year"] not in seen:
            seen.add(f["year"]); uniq.append(f)
    return uniq, payments, unknown

def send_to_app(filed, payments):
    year = next((p["year"] for p in payments if p.get("year")), datetime.date.today().year)
    payload = {"v": 1, "from": "collector", "at": datetime.datetime.now().isoformat(timespec="seconds"),
               "filed": filed, "current": {"year": year, "payments": [p for p in payments if not p.get("year") or p["year"] == year]}}
    raw = json.dumps(payload, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
    tok = base64.urlsafe_b64encode(raw).decode().rstrip("=")
    url = f"{APP_URL}/receive#tp={tok}"
    if len(url) > 30000:  # 너무 길면 파일로만
        return None
    webbrowser.open(url)
    return url

EXT_URL = "https://github.com/jeong-jihyun/income-tax-simulation-service/releases/download/collector-latest/HometaxExtension.zip"

def start_playwright():
    """브라우저 조종 프로그램(드라이버)을 켬. 실패하면 원인을 진단해 쉬운 말로 알려 줌"""
    try:
        return sync_playwright().start()
    except Exception as e:
        info = [f"오류: {type(e).__name__}: {e}"]
        try:
            import subprocess
            from playwright._impl._driver import compute_driver_executable
            node, cli = compute_driver_executable()
            info.append(f"드라이버 위치: {node} (있음={os.path.exists(node)}), cli 있음={os.path.exists(cli)}")
            r = subprocess.run([node, "--version"], capture_output=True, text=True, timeout=20)
            info.append(f"드라이버 실행: code={r.returncode} out={r.stdout.strip()} err={r.stderr.strip()[:300]}")
        except Exception as e2:
            info.append(f"드라이버 진단 실패: {type(e2).__name__}: {e2}")
        desk = os.path.join(os.path.expanduser("~"), "Desktop")
        path = os.path.join(desk if os.path.isdir(desk) else ".", "hometax-collector-log.txt")
        try:
            with open(path, "w", encoding="utf-8") as f:
                f.write("\n".join(info))
        except Exception:
            path = "(저장 실패)"
        log("\n브라우저를 조종하는 프로그램을 켜지 못했어요.")
        log("  · 백신·보안 프로그램이 막았을 수 있어요. 잠시 허용하거나 '폴더형' 실행파일을 써 보세요.")
        log(f"  · 더 쉬운 방법: 크롬 확장 프로그램을 쓰세요 → {EXT_URL}")
        log(f"  · 진단 기록: {path} (개발자에게 보내 주시면 고칠게요)")
        for line in info:
            log("    " + line)
        return None

def selftest():
    """빌드 확인용: 드라이버를 켜고 Edge를 숨김 모드로 열어 빈 페이지를 연다"""
    pw = start_playwright()
    if not pw:
        sys.exit(1)
    try:
        b = pw.chromium.launch(channel="msedge", headless=True)
        pg = b.new_page(); pg.goto("about:blank"); pg.set_content("<table><tr><th>귀속연도</th><th>결정세액</th></tr><tr><td>2025</td><td>1,000</td></tr></table>")
        t = pg.evaluate(TABLE_JS); b.close()
        assert t and t[0]["rows"][1][0] == "2025", t
        print("SELFTEST OK", flush=True)
    finally:
        pw.stop()

def main():
    log("=" * 54)
    log(f" 홈택스 개인용 추출기 v{VERSION} · 세금미리보기")
    log(" 아이디·비밀번호·인증서 비밀번호는 받지 않아요. 로그인은 직접 해 주세요.")
    log("=" * 54)
    captures = []
    p = start_playwright()
    if not p:
        input("\n엔터를 누르면 닫혀요.")
        return
    try:
        browser = None
        for ch in ("msedge", "chrome"):
            try:
                browser = p.chromium.launch(channel=ch, headless=False, args=["--start-maximized"])
                break
            except Exception:
                continue
        if not browser:
            input("Edge나 Chrome을 찾지 못했어요. 엔터를 누르면 닫혀요.")
            return
        page = browser.new_context(locale="ko-KR", no_viewport=True).new_page()
        page.on("dialog", lambda d: d.accept())  # 홈택스 알림창 자동 확인
        page.goto(HOME)
        log("\n① 열린 브라우저에서 홈택스에 로그인해 주세요 (간편인증·인증서 모두 가능).")
        log("   로그인이 끝나면 자동으로 다음으로 넘어가요. (최대 10분 기다림)")
        t0 = time.time()
        while not logged_in(page):
            if time.time() - t0 > 600:
                log("   로그인을 확인하지 못했어요. 로그인했다면 엔터를 눌러 주세요.")
                input("   ▶ ")
                break
            time.sleep(2)
        log("   ✓ 로그인 확인")

        for key, label, path in TARGETS:
            log(f"\n② [{label}] 화면을 여는 중…")
            ok = True
            page.goto(HOME); wait_idle(page)
            for step in path:
                if not click_text(page, step):
                    ok = False
                    break
                wait_idle(page, 1.5)
            if ok:
                press_search(page); wait_idle(page)
            tables = grab_tables(page) if ok else []
            if not ok or not tables:
                log(f"   자동으로 열지 못했어요. 브라우저에서 [{label}] 화면을 직접 열고 '조회'까지 누른 뒤 엔터 (건너뛰려면 s 입력)")
                if input("   ▶ ").strip().lower() == "s":
                    continue
                tables = grab_tables(page)
            captures.append({"kind": key, "label": label, "url": page.url, "capturedAt": datetime.datetime.now().isoformat(), "tables": tables})
            log(f"   ✓ 표 {len(tables)}개 담음")
        browser.close()
    finally:
        p.stop()

    filed, payments, unknown = map_tables(captures)
    desk = os.path.join(os.path.expanduser("~"), "Desktop")
    path = os.path.join(desk if os.path.isdir(desk) else ".", f"hometax-export-{datetime.date.today().isoformat()}.json")
    with open(path, "w", encoding="utf-8") as fp:
        json.dump({"app": "taxpreview-collector", "version": VERSION, "pages": [{"kind": c["label"], "url": c["url"], "capturedAt": c["capturedAt"], "tables": c["tables"]} for c in captures]}, fp, ensure_ascii=False, indent=2)
    log(f"\n③ 읽은 결과: 신고내역 {len(filed)}개 연도 · 지급 {len(payments)}건 (못 읽은 표 {unknown}개)")
    log(f"   원본 백업: {path}")
    if filed or payments:
        if send_to_app(filed, payments):
            log("   ✓ 세금미리보기를 기본 브라우저로 열어 자료를 넘겼어요. (서버로 보내지 않고 그 브라우저에만 저장)")
        else:
            log("   자료가 많아 바로 넘기지 못했어요. 앱의 '추출기 파일 불러오기'에서 백업 파일을 골라 주세요.")
    else:
        log("   앱으로 넘길 숫자를 찾지 못했어요. 백업 파일을 개발자에게 보내 주시면 표 읽는 규칙을 맞출게요.")
    input("\n엔터를 누르면 닫혀요.")

if __name__ == "__main__":
    if "--selftest" in sys.argv:
        selftest(); sys.exit(0)
    try:
        main()
    except Exception as e:
        print("문제가 생겼어요:", e)
        input("엔터를 누르면 닫혀요.")
        sys.exit(1)
