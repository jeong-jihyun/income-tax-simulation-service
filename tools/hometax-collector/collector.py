# 홈택스 개인용 추출기 (세금미리보기) — Windows 실행파일로 빌드됨
# 본인 PC에서 본인이 로그인한 홈택스 화면의 표만 읽음. 비밀번호·인증 정보는 받지 않음.
import json, sys, datetime, os
from playwright.sync_api import sync_playwright

KINDS = {"1": "신고내역(종합소득세)", "2": "지급명세서·소득내역(올해)", "3": "신고도움 안내", "4": "기타"}
JS = """() => [...document.querySelectorAll('table')].map(t => ({
  caption: (t.querySelector('caption')?.innerText || t.getAttribute('summary') || '').trim(),
  rows: [...t.querySelectorAll('tr')].map(tr => [...tr.querySelectorAll('th,td')].map(c => c.innerText.replace(/\\s+/g,' ').trim())).filter(r => r.some(Boolean))
})).filter(t => t.rows.length >= 2)"""

def grab(page):
    out = []
    for f in page.frames:
        try:
            for t in f.evaluate(JS):
                t["frame"] = f.url
                out.append(t)
        except Exception:
            pass  # 다른 도메인 틀은 건너뜀
    return out

def main():
    print("=" * 50)
    print(" 홈택스 개인용 추출기 · 세금미리보기")
    print(" 비밀번호·인증 정보는 받지 않고, 결과 파일은 이 PC에만 저장돼요.")
    print("=" * 50)
    with sync_playwright() as p:
        browser = None
        for ch in ("msedge", "chrome"):
            try:
                browser = p.chromium.launch(channel=ch, headless=False)
                break
            except Exception:
                continue
        if not browser:
            input("Edge나 Chrome을 찾지 못했어요. 엔터를 누르면 닫혀요.")
            return
        page = browser.new_context(locale="ko-KR").new_page()
        page.goto("https://hometax.go.kr")
        print("\n① 열린 브라우저에서 홈택스에 직접 로그인해 주세요 (간편인증·인증서 모두 가능).")
        input("   로그인을 마쳤으면 엔터 ▶ ")
        pages = []
        while True:
            print("\n② 담을 화면을 열고 '조회'까지 눌러 표가 보이게 해 주세요.")
            print("   1=신고내역(종합소득세)  2=지급명세서·소득내역  3=신고도움 안내  4=기타  0=끝내고 저장")
            k = input("   어떤 화면인가요? 번호 ▶ ").strip()
            if k == "0":
                break
            tables = grab(page)
            pages.append({"kind": KINDS.get(k, "기타"), "title": page.title(), "url": page.url,
                          "capturedAt": datetime.datetime.now().isoformat(), "tables": tables})
            print(f"   ✓ 표 {len(tables)}개를 담았어요 (지금까지 화면 {len(pages)}개)")
        name = f"hometax-export-{datetime.date.today().isoformat()}.json"
        path = os.path.join(os.path.expanduser("~"), "Desktop", name)
        if not os.path.isdir(os.path.dirname(path)):
            path = name
        with open(path, "w", encoding="utf-8") as fp:
            json.dump({"app": "taxpreview-collector", "version": 1, "pages": pages}, fp, ensure_ascii=False, indent=2)
        browser.close()
    print(f"\n③ 저장했어요: {path}")
    print("   세금미리보기 → 계산 → 신고서로 채우기 → 'PC 추출기 파일 불러오기'에서 이 파일을 고르세요.")
    input("\n엔터를 누르면 닫혀요.")

if __name__ == "__main__":
    try:
        main()
    except Exception as e:
        print("문제가 생겼어요:", e)
        input("엔터를 누르면 닫혀요.")
        sys.exit(1)
