# 홈즈 레드 명동 마케팅 성과 대시보드

> 분산된 마케팅 채널 데이터를 한 화면에서 파악하는 호텔 CMO용 통합 대시보드.
> 포트폴리오 겸 실무 도입 가능한 도구.

## 배경

호텔 마케팅은 인스타·네이버·구글·카카오·블로그·OTA·리뷰 플랫폼 등 10개 이상의 채널이 분산되어 있어, 다음과 같은 문제가 있었습니다.

- **광고비 → 예약 전환 추적 부재** (ROAS 측정 불가)
- **채널별 성과 비교 어려움** (개별 플랫폼 콘솔을 일일이 확인)
- **리뷰 파편화** (네이버·구글·에어비앤비·트립어드바이저 분산)
- **AI 검색 노출 추적 미비** (ChatGPT·Perplexity 등 AEO 가시성 부재)

이 대시보드는 위 4개 영역을 4개 뷰로 통합하여 5초 안에 핵심 인사이트를 파악할 수 있도록 설계되었습니다.

## 4개 뷰

| 뷰 | 대상 | 핵심 지표 |
|----|------|-----------|
| **1. 경영 요약** | 임원·CMO | 마케팅 기여 매출, 전체 ROAS, 광고비, 전환수, 객실 점유율 |
| **2. 채널 성과** | 마케팅 팀 | 채널별 ROAS, 광고비 vs 전환수, 전환율 추이, 광고비-ROAS 산점도 |
| **3. SNS·콘텐츠** | 콘텐츠 담당 | 콘텐츠 유형별 예약 클릭, 도달 추이, 요일별 도달, 저장수 |
| **4. 리뷰·AEO** | 브랜드 매니저 | 플랫폼별 평점, 리뷰 키워드, AEO 히트맵, 언급률 추이 |

## 기술 스택

- **Framework**: Next.js 16 (App Router, Turbopack) + TypeScript
- **UI**: Tailwind CSS v4, shadcn/ui
- **Charts**: Recharts 3
- **Data**: CSV (Papa Parse) — 더미데이터 5종 365일치
- **Design**: Bauhaus / Neo-Brutalist (두꺼운 테두리, offset shadow, 레드 액센트)

## 디자인 시스템

| 색상 | HEX | 용도 |
|------|-----|------|
| Holmes Red | `#C8102E` | CTA, 활성 탭, KPI 강조 |
| Holmes Black | `#1A1A1A` | 헤더, 텍스트, 테두리 |
| Accent Yellow | `#FFCC00` | 호버, 하이라이트 |
| Background | `#F5F0E8` | 페이지 배경 (warm off-white) |

폰트: Space Grotesk (헤드라인) + Inter (본문)

## 실행 방법

```bash
npm install
npm run dev
# → http://localhost:3000
```

데이터는 `data/` 폴더의 CSV 5개를 자동으로 읽습니다.

## 인사이트 패널 (규칙 기반)

각 뷰마다 임계값 규칙으로 자동 인사이트를 생성합니다.

- ⚡ **이상 탐지** — ROAS 2주 연속 목표 하회, 평점 급락 등
- 📈 **기회 발견** — 직접예약 비중 저조, 고전환 채널 저예산 등
- ⚠️ **추세 경고** — 전환수 3개월 연속 하락, 일요일 도달률 부진 등

규칙 로직: `lib/insights.ts`

## 데이터 소스

| 파일 | 행수 | 기간 | 내용 |
|------|------|------|------|
| `channel_performance.csv` | 2,920 | 2025-01~12 | 8채널 일별 광고 성과 |
| `sns_content.csv` | 173 | 2025-01~12 | 인스타·페이스북 포스팅 |
| `reservation.csv` | 2,190 | 2025-01~12 | 6플랫폼 일별 예약 |
| `review.csv` | 866 | 2025-01~12 | 4플랫폼 리뷰 |
| `aeo_tracking.csv` | 1,560 | 2025-01~06 | 20쿼리 × 3엔진 주차별 조사 |

전체 더미데이터이며, 실제 실무 경험 기반의 시뮬레이션입니다.

## 실무 도입 시 데이터 연동 방법

| 영역 | 데이터 출처 |
|------|-------------|
| 광고비·노출·클릭 | Meta 광고관리자 / 네이버 광고 / Google Ads API |
| SNS 인사이트 | Instagram Graph API / Facebook Insights |
| 객실 예약·점유율 | PMS (Property Management System) |
| 리뷰 평점 | Google Places API / 네이버 지도 API |
| AEO | 주 1회 수동 조사 (자동화 미지원) |

## 프로젝트 구조

```
app/
  page.tsx              # View 1 (경영 요약)
  channel/page.tsx      # View 2
  sns/page.tsx          # View 3
  review/page.tsx       # View 4
  layout.tsx            # 헤더 + 사이드바 + 필터바
components/
  layout/               # Header, Sidebar, FilterBar
  kpi/KpiCard.tsx
  charts/ChartContainer.tsx
  insights/InsightPanel.tsx
  views/View1~4*.tsx
lib/
  data.ts               # CSV 파싱
  aggregations.ts       # 뷰별 집계 로직
  insights.ts           # 규칙 기반 인사이트
  formatters.ts         # 한국식 숫자 포맷
data/
  *.csv                 # 더미데이터 5종
```

## 라이선스

포트폴리오 프로젝트 — 자유롭게 참고하시되 프로덕션 도입 시 데이터 출처는 별도 검토하세요.

---

*홈즈 레드 명동의 실제 마케팅 운영 경험을 기반으로 한 포트폴리오 작품. 모든 데이터는 더미입니다.*
