---
title: "PR #1: 문서 허브 초기 구축 및 자동 인덱스 파이프라인 리뷰"
category: "pr-reviews"
date: "2026-12-02"
status: "approved"
risk: "low"
summary: "Next.js static export 기반 문서 허브 초기 스캐폴딩, Mermaid 시각화 렌더러, llms.txt 자동 생성 스크립트 검토 보고서"
tags: ["nextjs", "github-pages", "scaffold", "llms-txt"]
author: "AI Reviewer"
pr:
  number: 1
  repo: "bookok-e/bookok-e.github.io"
  url: "https://github.com/bookok-e/bookok-e.github.io/pull/1"
  branch: "main"
  base: "main"
  filesChanged: 14
  additions: 820
  deletions: 4
metrics:
  - label: "리스크 등급"
    value: "Low"
    tone: "good"
  - label: "빌드 타깃"
    value: "Static Export"
    tone: "good"
  - label: "자동 생성"
    value: "llms.txt"
    tone: "neutral"
---

## 요약

`bookok-e.github.io` 저장소에 Next.js (`output: 'export'`) 기반 문서 허브의 초기 구조를 구성했습니다. Markdown 원본을 `content/` 아래 카테고리별로 분리하고, 빌드 전 단계에서 `llms.txt`와 `docs-index.json`이 자동 생성되도록 연결했습니다.

---

## 리뷰 시퀀스 점검

```mermaid
sequenceDiagram
    participant Dev as 개발자 / AI
    participant GH as GitHub Actions
    participant Pre as generate-llm-index.mjs
    participant Next as next build (export)
    participant Pages as GitHub Pages

    Dev->>GH: content/*.md 추가 후 main push
    GH->>Pre: npm run build (prebuild 실행)
    Pre-->>GH: public/llms.txt, docs-index.json 갱신
    GH->>Next: 정적 HTML/CSS/JS 번들 생성 (out/)
    Next-->>Pages: upload-pages-artifact & deploy-pages
```

---

## 항목별 검토 체크리스트

| 점검 영역 | 결과 | 비고 |
|---|---|---|
| GitHub Pages 정적 호환성 | 통과 | `output: "export"`, `images.unoptimized: true`, `trailingSlash: true` 적용 |
| Next.js 15 라우트 파라미터 | 통과 | `params` 비동기 `await` 처리 적용 |
| Mermaid SSR 안전성 | 통과 | `'use client'` + `useEffect` 동적 `import("mermaid")` |
| 워크플로 `prebuild` 실행 | 통과 | `npm run build` 사용으로 인덱스 생성 누락 방지 |
| 템플릿 파일 제외 처리 | 통과 | `TEMPLATE-*`, `README.md` 인덱싱 제외 |

---

## 후속 권장 사항

- 실제 프로젝트 저장소에서 PR이 머지될 때 GitHub Actions로 보고서 Markdown을 이 저장소에 자동 PR 생성하도록 연동하면 수작업 없이 문서가 누적됩니다.
- 문서가 50개 이상으로 늘어나면 태그 기반 그룹핑이나 관련 문서 추천 링크를 `docs-index.json` 기반으로 확장할 수 있습니다.
