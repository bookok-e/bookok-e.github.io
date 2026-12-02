---
title: "PR #1: init: 프로젝트 베이스라인 설정"
category: "pr-reviews"
date: "2026-12-01"
status: "merged"
risk: "low"
summary: "추천 기능 병렬 개발을 위해 기능 단위(features/integrations/core) 백엔드 골격, 단계별 인터페이스 계약 스텁, 장애 폴백 흐름(service.py), 계약 테스트 9건 및 OpenAPI 산출물을 구축하고 머지한 초기 베이스라인 PR입니다."
tags: ["baseline", "architecture", "api-contract", "openapi", "ci"]
author: "AI Reviewer"
pr:
  number: 1
  repo: "bookok-e/bookok-api"
  url: "https://github.com/bookok-e/bookok-api/pull/1"
  state: "MERGED"
  author: "zionhann"
  branch: "feat/project-skeleton"
  base: "main"
  filesChanged: 39
  additions: 2299
  deletions: 23
metrics:
  - label: "AI 종합 점수"
    value: "94 / 100"
    tone: "good"
  - label: "변경 규모"
    value: "39파일 (+2,299 / -23)"
    tone: "neutral"
  - label: "계약 테스트"
    value: "9건 통과 + OpenAPI"
    tone: "good"
review:
  verdict: "Approved & Merged"
  score: 94
  ciStatus: "계약 테스트 9건 통과 · test_openapi 정합성 검증 · ruff / pyright CI 구성"
  highlights:
    - "기능 단위 백엔드 구조 정립: 계층형 대신 app/features(recommendations, libraries), app/integrations(data4library), app/core로 분리하고 features → integrations, core 단방향 의존만 허용하도록 CLAUDE.md에 규칙 명시"
    - "추천 인터페이스 계약 고정: 정보나루·예스24·LLM 담당 3인의 병렬 개발을 위해 schemas.py(내부 snake_case, API 응답 CamelModel camelCase)와 단계 함수 스텁(candidates, books, rank, explain, repository) 시그니처·docstring 규칙을 선제 고정"
    - "추천 오케스트레이션 및 장애 폴백 구현: service.py에서 전체 흐름을 실제 연결하고, 임베딩 장애 시 대출순 3권 대체, 저장 실패 시 추천 결과 정상 반환, 입력 오류(400 invalid_input) 및 외부 장애(503 upstream_unavailable) 응답 매핑 완료"
    - "계약 테스트 9건(정상 흐름·임베딩 폴백·저장 실패·camelCase·400/503) 및 openapi.json 자동 동기화 테스트(tests/test_openapi.py) 구축, 리뷰 피드백(로그 개인정보 차단·오류 스키마 정리·이유 누락 폴백) 반영 후 머지"
  aiSummary: "초기 베이스라인 PR로서 3인 병렬 개발 및 AI 코딩 에이전트 협업을 전제로 경계와 계약을 먼저 잠근 설계 판단이 매우 탁월합니다. 특히 오케스트레이션(service.py)과 장애 폴백 규칙을 스텁 단계부터 실제 동작 코드와 계약 테스트로 고정해 후속 구현 PR(#6 등)의 회귀를 구조적으로 차단했습니다."
  scores:
    - label: "설계 & 모듈 경계"
      score: 96
      note: "기능 단위 응집 구조와 features 간 교차 import 차단 규칙"
    - label: "계약 & 스키마 안정성"
      score: 95
      note: "CamelModel 자동 직렬화와 openapi.json 스냅샷 검증"
    - label: "에러 처리 & 폴백"
      score: 93
      note: "임베딩 폴백·저장 실패 무시·400/503 경계 일관성"
    - label: "테스트 & OpenAPI 자동화"
      score: 92
      note: "단계 함수 모킹 기반 계약 테스트 9건 및 CI(ruff/pyright) 구성"
    - label: "문서 & 협업 가이드"
      score: 94
      note: "CLAUDE.md, README.md, docs/02·03·05-roles 동기화"
  findings:
    - id: "R1"
      severity: "medium"
      title: "조건 완화 제안(relaxSuggestions) 빈 배열 스텁의 후속 계약 구체화 필요"
      location: "app/features/recommendations/service.py & schemas.py"
      detail: "현재 relaxSuggestions는 빈 배열([])로만 반환되도록 고정되어 있어, 추후 조건 완화 로직이 추가될 때 제안 타입(문자열 vs 구조화 객체)과 트리거 조건(후보 부족 시점)에 대해 프런트엔드와 재합의가 필요합니다."
      fix: "후보 수 임계치 미만일 때 반환할 RelaxSuggestion 스키마(필드명·코드값)를 docs/03-api-spec.md에 사전 정의하고 계약 테스트 케이스를 1건 추가해 두세요."
    - id: "R2"
      severity: "medium"
      title: "service.py 단계별 외부 호출 타임아웃 예산(Budget) 경계 미명시"
      location: "app/features/recommendations/service.py"
      detail: "candidates → books → rank → explain → repository 순차·병렬 단계가 연결되어 있으나, 전체 요청 SLA 대비 각 단계가 점유할 수 있는 최대 타임아웃 예산이 계약 docstring에 수치로 정의되어 있지 않습니다."
      fix: "정보나루·예스24·LLM 각 단계 함수 docstring과 service.py 주석에 단계별 목표 지연 및 상한 타임아웃(예: 후보 3~5초, 메타 조회 N초)을 명시해 후속 구현 기준을 통일하세요."
    - id: "R3"
      severity: "low"
      title: "미구현 기능(소장 조회·피드백·클릭) 확장용 공통 규약 선제 정리"
      location: "app/features/libraries/ & app/core/schema.py"
      detail: "담당자 미정으로 소장 도서관 조회 스키마/스텁만 포함되었으며, 피드백·클릭 등 후속 도메인 추가 시 사용할 공통 응답 래퍼나 페이징·정렬 파라미터 규칙은 아직 정의되지 않았습니다."
      fix: "신규 feature 폴더 추가 시 동일한 router/schemas/service/tests 템플릿을 따르도록 CLAUDE.md에 체크리스트를 보강해 두면 구조 일관성이 유지됩니다."
    - id: "R4"
      severity: "low"
      title: "GitHub Actions CI에서 uv 패키지 캐시 최적화 여지"
      location: ".github/workflows/ci.yml"
      detail: "ruff, pyright, pytest 검증 파이프라인이 깔끔하게 구성되었으나, uv.lock(1,193줄) 기반 의존성 설치 캐싱이 없으면 워크플로 실행 시간이 반복 누적될 수 있습니다."
      fix: "setup-uv의 enable-cache 옵션을 활용해 uv.lock 해시 기반 캐싱을 활성화하면 CI 피드백 루프를 더 단축할 수 있습니다."
  commits:
    - sha: "8fa2591"
      title: "feat: 인터페이스 계약을 포함한 백엔드 프로젝트 골격 추가"
      desc: "기능 단위 폴더 구조(features/integrations/core), 추천 단계 스텁, service.py 흐름·폴백, 계약 테스트 9건 및 openapi.json 구성"
    - sha: "9a1c96a"
      title: "docs: 분야 여러 개 선택 시 후보 배분 규칙 명시"
      desc: "후보 총 30권 고정, 분야별 균등 배분 후 부족분 타 분야 보충 및 최종 3권 유사도 선정 기준 명시"
    - sha: "70ac0b6"
      title: "chore: 계약 엣지케이스 보완, 문서 정합성 수정 및 ruff/pyright CI 추가"
      desc: "계약 엣지케이스 보완, 문서 정합성 교정, GitHub Actions ruff/pyright 정적 검사 도입"
    - sha: "e50fe2b"
      title: "fix: PR #1 리뷰 피드백 반영"
      desc: "로그 내 개인정보 차단, 오류 스키마 정리, 추천 이유 누락 시 폴백 등 리뷰 피드백 반영"
---

## 주요 변경사항 요약

`bookok-e/bookok-api#1`은 정보나루·예스24·LLM 담당자 3명(또는 코딩 에이전트)이 추천 파이프라인을 충돌 없이 병렬 개발할 수 있도록 **기능 단위 모듈 구조와 단계 간 인터페이스 계약**을 먼저 고정한 베이스라인 PR입니다. 총 39개 파일(`+2,299 / -23`줄, `uv.lock` 1,193줄 포함)이 추가되었으며, 리뷰 피드백을 반영해 `2026-12-01` `main` 브랜치에 머지되었습니다.

1. **기능 단위 프로젝트 구조**: 계층형 대신 `app/features/`(`recommendations`, `libraries`), `app/integrations/`(`data4library`), `app/core/`로 구성하고, `features → integrations, core` 의존 방향만 허용했습니다.
2. **인터페이스 계약 고정**: `schemas.py`(내부 snake_case · 외부 API `CamelModel` camelCase)와 `NotImplementedError` 단계 스텁(`candidates`, `books`, `rank`, `explain`, `repository`)에 호출 규칙과 실패 시 동작을 docstring으로 명시했습니다.
3. **오케스트레이션 & 장애 대체 구현**: `service.py`와 라우터를 실제로 연결해, 임베딩 장애 시 대출순 3권으로 대체하고 저장 실패 시에도 추천 응답을 반환하며 400(`invalid_input`) / 503(`upstream_unavailable`) 오류 규격을 맞췄습니다.
4. **계약 테스트 & OpenAPI 자동 검증**: 단계 함수를 가짜로 치환한 계약 테스트 9건과 `openapi.json` 스냅샷 테스트(`tests/test_openapi.py`), 그리고 `ruff` / `pyright` CI를 구축했습니다.

---

## 아키텍처 & 추천 파이프라인 폴백 흐름

```mermaid
flowchart LR
    Router["POST /recommendations\n(CamelModel 검증)"] --> Service["service.py 오케스트레이터"]
    Service --> Candidates["1. candidates.py\n후보 총 30권 선정"]
    Candidates -->|"실패 시"| Err503["UpstreamUnavailable → HTTP 503"]
    Candidates --> Books["2. books.py\n도서 상세 메타 보강"]
    Books --> Rank["3. rank.py\n임베딩 유사도 상위 3권"]
    Rank -->|"임베딩 장애 시"| Fallback["대출순 상위 3권 폴백"]
    Rank --> Explain["4. explain.py\n추천 이유 생성"]
    Fallback --> Explain
    Explain --> Repo["5. repository.py\n결과 저장 (실패해도 응답 유지)"]
```

---

## 핵심 강점 및 리뷰 피드백 반영

- **에이전트·병렬 개발 친화적 경계**: 폴더 단위 책임 분리와 `CLAUDE.md` 금지 규칙 덕분에 이후 PR(#6 등)이 다른 모듈을 건드리지 않고 독립 구현·검증될 수 있는 기반을 마련했습니다.
- **프런트엔드 타입 소스 보호**: `app/openapi_export.py`와 `tests/test_openapi.py`로 코드와 `openapi.json`의 불일치를 CI에서 즉시 차단합니다.
- **머지 전 리뷰 피드백 즉시 해소 (`e50fe2b`)**: 로그 내 개인정보 출력 차단, 오류 응답 스키마 정리, 추천 이유 누락 시 폴백 처리까지 반영한 뒤 머지했습니다.

---

## 주요 변경 파일 구성 (39개 중 핵심)

| 영역 | 주요 파일 | 역할 |
|---|---|---|
| Core | `app/core/config.py`, `app/core/errors.py`, `app/core/schema.py` | 환경 설정, `UpstreamUnavailable` 등 도메인 예외, `CamelModel` 베이스 |
| Recommendations | `app/features/recommendations/{router,service,schemas}.py` | 추천 API 라우터, 전체 파이프라인 오케스트레이션, 입출력 계약 스키마 |
| Stage Stubs | `app/features/recommendations/{candidates,books,rank,explain,repository}.py` | 단계별 시그니처 및 호출·실패 규약 스텁 |
| Integrations & Libraries | `app/integrations/data4library/client.py`, `app/features/libraries/{schemas,service}.py` | 정보나루 공유 클라이언트 자리표시자 및 소장 도서관 계약 |
| Tests & OpenAPI | `app/features/recommendations/tests/test_contract.py`, `tests/test_openapi.py`, `openapi.json` | 계약 테스트 9건(+216줄), OpenAPI 정합성 검증 및 스펙 산출물(+273줄) |
| Docs & Tooling | `CLAUDE.md`, `README.md`, `.github/workflows/ci.yml`, `pyproject.toml`, `uv.lock` | 의존 규칙·명령 가이드, ruff/pyright CI, Python 패키지 잠금 파일 |
