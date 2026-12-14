# 홈택스 개인용 추출기 (세금미리보기)

본인 PC에서 **본인이 로그인한 홈택스 화면의 표**를 담아 파일로 저장합니다. 비밀번호·인증 정보는 받지 않고, 결과 파일은 내 PC(바탕화면)에만 생깁니다.

## 받기
GitHub 저장소 → Releases → `collector-latest` → `HometaxCollector.exe` 내려받기 (설치 없음, Windows 기본 Edge 사용)

## 쓰는 법
1. `HometaxCollector.exe` 더블클릭 (처음엔 Windows가 '알 수 없는 앱' 경고 → 추가 정보 → 실행)
2. 열린 Edge에서 홈택스에 직접 로그인 → 검은 창에서 엔터
3. 담을 화면(전자신고 결과 조회 / 지급명세서 등 제출내역 / 신고도움 서비스)을 열고 조회 → 화면 번호 입력
4. 0을 누르면 바탕화면에 `hometax-export-날짜.json` 저장 → 앱의 '신고서로 채우기 → PC 추출기 파일 불러오기'

## 빌드
`.github/workflows/collector.yml` — tools/hometax-collector 가 바뀌면 GitHub Actions(windows-latest)가 PyInstaller로 exe를 만들어 Release에 올림.
