---
title: "bookok-e 문서 허브 아키텍처 설계"
category: "designs"
date: "2026-12-02"
status: "approved"
summary: "AI 생성 PR 리뷰·설계 문서를 순수 Markdown으로 관리하고 Next.js 정적 export로 시각화하며 llms.txt로 LLM 맥락을 제공하는 구조 설계"
tags: ["architecture", "nextjs", "llm-context", "mermaid"]
author: "AI Architect"
metrics:
  - label: "원본 포맷"
    value: "Markdown + YAML"
    tone: "good"
  - label: "호스팅 방식"
    value: "Static Export"
    tone: "good"
  - label: "LLM 인덱스"
    value: "llms.txt + JSON"
    tone: "neutral"
---

## 배경 및 목표

프로젝트가 커질수록 PR 리뷰 보고서와 설계 문서가 여러 저장소와 채팅 스레드에 흩어지기 쉽습니다. 이 허브는 다음 세 가지 목표를 동시에 만족하도록 설계했습니다.

1. **AI 생성 친화성**: AI가 HTML/JSX가 아닌 규격화된 Markdown(+ Frontmatter)만 생성해 빌드 실패 가능성을 낮춥니다.
2. **시각화 품질**: 웹에서는 Mermaid 다이어그램, 리스크/메트릭 배지, 카테고리·태그 필터, 목차(TOC)로 한눈에 파악합니다.
3. **LLM 맥락 재사용**: UI 노이즈가 전혀 없는 `content/**/*.md`와 자동 생성되는 `llms.txt`를 통해 추후 LLM이 프로젝트 맥락을 최소 토큰으로 참조합니다.

---

## 전체 데이터 흐름

```mermaid
flowchart LR
    AI["AI / 개발자"] -->|"Markdown + Frontmatter 작성"| Content["content/**/*.md"]
    Content -->|"prebuild: generate-llm-index.mjs"| Index["public/llms.txt & docs-index.json"]
    Content -->|"next build (output: export)"| Static["out/ 정적 사이트"]
    Index -->|"정적 에셋 복사"| Static
    Static -->|"GitHub Actions"| Pages["bookok-e.github.io"]
    LLM["추후 LLM 에이전트"] -->|"1. 인덱스 조회"| Index
    LLM -->|"2. 필요한 원문만 읽기"| Content
```

---

## 디렉토리 책임 분리

| 경로 | 담당 대상 | 역할 |
|---|---|---|
| `content/` | 사람 + LLM | 순수 지식 원본 (PR 리뷰, 설계 문서, ADR, 리포트) |
| `scripts/generate-llm-index.mjs` | 빌드 파이프라인 | Frontmatter를 스캔해 `llms.txt`와 `docs-index.json` 생성 |
| `src/` | 웹 브라우저 | Next.js 정적 export 기반 검색·필터·Mermaid·Markdown 렌더러 |
| `AGENTS.md` | AI 에이전트 | 문서 작성 스키마 및 저장소 맥락 탐색 가이드 |

---

## 설계 결정 요약

- **왜 `next.config.mjs`인가?**: GitHub Pages 공식 워크플로의 `actions/configure-pages@v5` (`static_site_generator: next`) 호환성을 위해 `.ts` 대신 `.mjs`를 사용합니다.
- **왜 Mermaid를 클라이언트 동적 import로 렌더링하는가?**: `output: 'export'` 정적 빌드 시 서버(Node) 환경에는 DOM이 없으므로, 클라이언트 컴포넌트의 `useEffect` 내부에서 동적으로 로드해 SSR 오류를 방지합니다.
