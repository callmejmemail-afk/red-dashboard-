# Vercel 배포 가이드

## 사전 준비

- [GitHub 계정](https://github.com)
- [Vercel 계정](https://vercel.com) (GitHub으로 로그인 가능)

## 1단계 — GitHub에 올리기

### A. GitHub 새 레포 만들기
1. https://github.com/new 접속
2. Repository name: `red-dashboard` (원하는 이름 가능)
3. **Public** 선택 (포트폴리오용)
4. README, .gitignore 추가 옵션 모두 **체크 해제** (이미 있음)
5. **Create repository** 클릭

### B. 터미널에서 push
GitHub에서 만든 후 안내된 URL을 복사해 아래 명령에 붙여넣으세요.

```bash
cd /Users/jme/Desktop/red_dashboard/red-dashboard

# 변경사항 커밋
git add .
git commit -m "feat: 마케팅 대시보드 초기 구현"

# 원격 레포 연결 (URL은 본인 GitHub 것으로)
git remote add origin https://github.com/<본인계정>/red-dashboard.git
git branch -M main
git push -u origin main
```

## 2단계 — Vercel에 배포

1. https://vercel.com/new 접속
2. **Import Git Repository** → 방금 올린 `red-dashboard` 선택
3. 설정은 모두 **기본값** 그대로 (Next.js 자동 인식)
4. **Deploy** 클릭
5. 1~2분 후 배포 완료 → `https://red-dashboard-xxxx.vercel.app` URL 발급

## 3단계 — 도메인 설정 (선택)

기본 URL(`*.vercel.app`)도 충분하지만, 커스텀 도메인을 원한다면:

- Vercel 프로젝트 → Settings → Domains → 도메인 추가
- 가비아·후이즈 등에서 구입한 도메인의 DNS 설정에 Vercel이 알려주는 CNAME 레코드 추가

## 자동 재배포

- GitHub `main` 브랜치에 push하면 Vercel이 자동으로 재배포
- 변경사항이 있을 때마다 `git push` 한 번이면 끝

## 트러블슈팅

### "Build failed: ..."
- 로컬에서 `npm run build` 먼저 통과 확인
- 빌드 로그를 Vercel 대시보드에서 확인

### "Module not found: papaparse"
- `npm install`로 모든 의존성 설치 후 다시 push

### CSV 데이터가 안 읽힘
- `data/` 폴더가 git에 포함되어 있는지 확인
- `.gitignore`에 `data/`가 포함되어 있지 않은지 확인
