# AGENTS.md — bookok-e Docs Hub Guide

이 저장소는 **AI가 생성한 PR 리뷰 보고서·설계 문서·ADR**을 GitHub Pages(`https://bookok-e.github.io`)로 시각화하고, 동시에 **LLM이 깨끗한 맥락(Context)으로 재사용**할 수 있도록 설계된 문서 허브입니다.

---

## 1. LLM이 이 저장소를 맥락으로 읽는 방법

1. **인덱스 먼저 읽기**: `public/llms.txt` 또는 `public/docs-index.json`을 먼저 읽어 전체 문서 목록, 요약, 태그, 파일 경로를 파악합니다.
2. **원본 Markdown만 읽기**: UI 코드(`src/`)는 읽지 말고, 필요한 문서의 `content/<category>/<slug>.md` 원문만 선택해 읽습니다.
3. **핵심 구조**:
   - `content/pr-reviews/*.md` — 실제 PR 기준 리뷰 보고서 (PR 대시보드 + 상세 AI 평가)
   - `content/designs/*.md` — 시스템/기능 설계 문서
   - `content/adrs/*.md` — 아키텍처 의사결정 기록(ADR)
   - `content/reports/*.md` — 장애 분석, 성능·보안 감사 리포트
   - `design-system/apple-design-system.md` — 저장소 UI 디자인 시스템 (`Apple-design-analysis`)

---

## 2. UI 디자인 시스템 규칙 (`design-system/apple-design-system.md`)

`src/`의 모든 UI 컴포넌트와 페이지는 [design-system/apple-design-system.md](design-system/apple-design-system.md)를 준수해야 합니다.

- **컬러**: 단일 인터랙티브 액센트 `#0066cc` (다크 타일 링크는 `#2997ff`), 캔버스 `#ffffff` / `#f5f5f7` / `#272729` / `#2a2a2c` / `#000000`, 잉크 `#1d1d1f` / `#ffffff` / `#cccccc`.
- **타이포그래피**: 본문 `17px` (`400`, `1.47`, `-0.374px`), 디스플레이 `SF Pro Display` (`600`), **font-weight `500` 금지** (`300 / 400 / 600 / 700`만 사용).
- **레이아웃·그림자**: 풀블리드 Light/Parchment ↔ Dark 타일 교차 배치, UI 카드·버튼에 `box-shadow` 및 장식 그라데이션 금지 (`1px solid #e0e0e0` 헤어라인 및 배경 전환으로만 구분).

---

## 3. 새 문서를 AI로 생성할 때의 규칙

- **HTML/JSX를 직접 작성하지 말고 순수 Markdown + YAML Frontmatter**로 작성하세요.
- 파일명은 영문 소문자 케밥 케이스(`kebab-case.md`)를 사용하세요.
  - 예: `content/pr-reviews/pr-006-data4library-candidates.md`
  - 예: `content/designs/notification-pipeline.md`
- 시각화가 필요한 흐름도·시퀀스·아키텍처는 **Mermaid 코드 블록(\`\`\`mermaid)** 으로 작성하면 웹 페이지에서 자동 렌더링됩니다.
- 수치 비교나 핵심 지표는 Frontmatter의 `metrics` 배열에 넣으면 요약 카드 배지로 시각화됩니다.

### 3-1. PR 리뷰 보고서 Frontmatter 스키마 (`content/pr-reviews/`)

PR 대시보드와 상세 AI 평가 패널은 `pr` 및 `review` 필드를 직접 시각화합니다.

```yaml
---
title: "PR #6: feat: 정보나루 클라이언트와 1단계 후보 조회 구현"
category: "pr-reviews"
date: "2026-12-01"
status: "open" # open | approved | changes-requested | merged
risk: "medium" # low | medium | high | critical
summary: "PR 핵심 요약 1~2문장"
tags: ["data4library", "recommendations", "cache"]
author: "AI Reviewer"
pr:
  number: 6
  repo: "bookok-e/bookok-api"
  url: "https://github.com/bookok-e/bookok-api/pull/6"
  state: "OPEN" # OPEN | MERGED | CLOSED
  author: "SeoHyun1024"
  branch: "feat/data4library-candidates"
  base: "main"
  issue: 3
  filesChanged: 20
  additions: 3070
  deletions: 24
metrics:
  - label: "AI 종합 점수"
    value: "93 / 100"
    tone: "good" # neutral | good | warn | danger
review:
  verdict: "Approve with Suggestions"
  score: 93
  ciStatus: "CI/check 통과 (15s · pytest 61 / ruff / pyright)"
  contractNotice: "BE 합의 필요 내역 (선택)"
  highlights:
    - "주요 변경사항 요약 항목 1"
    - "주요 변경사항 요약 항목 2"
  aiSummary: "AI 리뷰어의 종합 평가 코멘트"
  scores:
    - label: "설계 & 아키텍처"
      score: 92
      note: "평가 근거 요약"
  findings:
    - id: "R1"
      severity: "medium" # high | medium | low
      title: "지적 사항 제목"
      location: "파일 경로 · 함수명"
      detail: "관찰 및 영향 설명"
      fix: "권장 개선 방향"
  commits:
    - sha: "41a91d5"
      title: "커밋 제목"
      desc: "변경 내용 요약"
---
```

### 3-2. 설계 문서 Frontmatter 스키마 (`content/designs/`)

```yaml
---
title: "알림 파이프라인 설계"
category: "designs"
date: "2026-12-02"
status: "approved" # draft | review | approved | archived
summary: "웹훅 이벤트를 큐로 버퍼링해 다중 채널로 비동기 발송하는 아키텍처 설계"
tags: ["architecture", "queue", "notifications"]
author: "AI Architect"
metrics:
  - label: "목표 지연"
    value: "< 500ms"
    tone: "good"
  - label: "재시도 정책"
    value: "Exponential (5회)"
    tone: "neutral"
---
```

---

## 4. 로컬 검증 및 배포

새 문서를 추가하거나 수정한 뒤 아래 명령으로 인덱스와 정적 빌드가 정상인지 검증하세요.

```bash
npm run typecheck
npm run build
```

`npm run build`를 실행하면 `prebuild` 훅이 자동으로 `public/llms.txt`와 `public/docs-index.json`을 갱신하고 `out/` 디렉토리에 정적 사이트를 생성합니다. `main` 브랜치에 push하면 GitHub Actions가 자동으로 빌드해 GitHub Pages에 배포합니다.
