---
title: "PR #6: feat: 정보나루 클라이언트와 1단계 후보 조회 구현"
category: "pr-reviews"
date: "2026-12-01"
status: "open"
risk: "medium"
summary: "외부 정보나루 Open API 연동 클라이언트, 1단계 후보 선정·시리즈 중복 제거·일일 캐시·부분 실패 허용 로직, 실제 응답 fixtures 및 계약 문서 동기화를 포함한 PR입니다."
tags: ["data4library", "recommendations", "cache", "resilience", "api-contract"]
author: "AI Reviewer"
pr:
  number: 6
  repo: "bookok-e/bookok-api"
  url: "https://github.com/bookok-e/bookok-api/pull/6"
  state: "OPEN"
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
    tone: "good"
  - label: "프로덕션 변경"
    value: "+267 / -8 (20파일)"
    tone: "neutral"
  - label: "리뷰 지적사항"
    value: "5건 (Med 3 · Low 2)"
    tone: "warn"
review:
  verdict: "Approve with Suggestions"
  score: 93
  ciStatus: "CI/check 통과 (15s · pytest 61 / ruff / pyright)"
  contractNotice: "BE 합의 필요: fetch_candidates 반환 타입(list[Candidate] → CandidateResult) 및 Library 위·경도 필드 추가"
  highlights:
    - "정보나루 Open API 클라이언트 구현: HTTPS 강제, authKey·format=json 부착, 3초 타임아웃(타임아웃·연결 오류 한정 1회 재시도), HTTP 200 내 response.error 본문 검사 및 예외 메시지 내 URL(인증키) 노출 차단"
    - "1단계 후보 조회(fetch_candidates) 파이프라인: 분야별 asyncio.gather 병렬 호출, 부가기호 5·6·7 제외, NFKC 정규화 (서명, 저자) 시리즈 중복 제거(1권/권차없음 우선), 균등 몫 배분(_allocate) 및 라운드 로빈 보충"
    - "실측 기반 안정성 보완: 실제 API 호출 22회 중 9회가 3초 초과(최대 13초)함을 확인하고 당일 메모리 캐시(최대 50조합)와 일부 분야 실패 허용(degraded=['data4library']) 설계 적용"
    - "실제 API 응답 fixture 8종 및 테스트 481줄 추가, docs/03-api-spec.md · docs/05-roles.md · docs/06-appendix.md 계약 문서 최신화"
  aiSummary: "실제 정보나루 API 호출 실측(응답 최대 13초, HTTP 200 오류 응답, 0건 시 docs 키 누락)을 근거로 캐시·타임아웃·부분 실패 허용을 설계한 점이 매우 우수합니다. 머지를 막는 치명적 결함은 없으며, 동시성(Cache Stampede), httpx 커넥션 풀 재사용, errCode 병행 검사에 대한 개선 제안을 포함합니다."
  scores:
    - label: "설계 & 아키텍처"
      score: 92
      note: "단일 책임 함수 분리, 실측 기반 캐시·장애 격리"
    - label: "에러 처리 & 복원력"
      score: 90
      note: "타임아웃 한정 1회 재시도, 부분 실패 허용 / 커넥션 풀 개선 여지"
    - label: "보안 & 민감정보 보호"
      score: 95
      note: "HTTPS 강제, 예외 메시지 내 authKey 차단, fixture 키 제거"
    - label: "테스트 & 검증 품질"
      score: 94
      note: "단위·계약·실제 응답 8종 커버, mock과 실스펙 괴리 방지"
    - label: "문서 & 계약 동기화"
      score: 95
      note: "03-api-spec, 05-roles, 06-appendix 모두 최신화"
  findings:
    - id: "R1"
      severity: "medium"
      title: "일일 캐시 동시 미스(Cache Stampede) 및 타임존 의존성"
      location: "app/features/recommendations/candidates.py · _fetch_field()"
      detail: "1) 하루 첫 요청이나 캐시 만료 직후 동일 (age, kdc) 요청이 동시에 들어오면 _cache.get()이 모두 미스되어 정보나루 API를 중복 호출합니다(일 한도 500건 환경에서 불필요한 소모). 2) date.today()가 서버 로컬 타임존을 따르므로 컨테이너가 UTC일 경우 KST 오전 0~9시 사이에 날짜 경계가 어긋납니다."
      fix: "모듈 수준 키별 asyncio.Lock 또는 in-flight Task 캐싱(single-flight)을 두고, KST 기준 날짜(datetime.now(ZoneInfo('Asia/Seoul')).date())를 사용하도록 통일하세요."
    - id: "R2"
      severity: "medium"
      title: "매 call() 호출마다 httpx.AsyncClient 신규 생성"
      location: "app/integrations/data4library/client.py · call()"
      detail: "call() 내부에서 매번 async with httpx.AsyncClient(...)를 열고 닫기 때문에 HTTPS(TLS) 핸드셰이크와 TCP 연결을 재사용하지 못합니다. 분야 3개 병렬 호출 및 추후 소장 도서관 조회(최대 6회) 시 지연이 누적됩니다."
      fix: "모듈 단위 lazy-init 클라이언트 또는 FastAPI lifespan에서 관리하는 공유 AsyncClient를 사용하고, 테스트 시 _transport 주입을 지원하도록 구성하세요."
    - id: "R3"
      severity: "medium"
      title: "_check_body()의 errCode 병행 검사 누락 및 3초 타임아웃 실패율"
      location: "app/integrations/data4library/client.py · _check_body() & TIMEOUT_SECONDS"
      detail: "1) _check_body()가 response.error만 확인하고 errCode는 확인하지 않으며, 예외 detail에도 errCode를 남기지 않아 로그 추적이 어렵습니다. 2) 실측 22회 중 9회(41%)가 3초를 초과했으므로 서버 재시작/날짜 변경 직후 cold-cache 요청의 타임아웃 실패 가능성이 높습니다."
      fix: "error 또는 errCode 존재 시 실패로 판정하고 detail에 errCode를 포함하세요. 또한 일 한도와 지연 허용치를 고려해 타임아웃 상향(예: 5~6초) 또는 서버 기동/자정 워밍업 도입 여부를 검토하세요."
    - id: "R4"
      severity: "low"
      title: "교차 분야 간 시리즈 중복 시 1권 우선 규칙 미적용"
      location: "app/features/recommendations/candidates.py · _allocate()"
      detail: "단일 분야 내부(_dedupe_series)에서는 1권/권차없음을 우선 선택하지만, 앞 분야(kdc1)에 2권만 있고 뒷 분야(kdc2)에 1권이 있는 경우 _allocate()에서 앞 분야가 2권을 먼저 seen_series에 등록해 1권이 탈락할 수 있습니다."
      fix: "현재 KDC 대주제 단위에서는 발생 빈도가 낮아 수용 가능하나, 엄격한 일관성이 필요하면 분야별 몫 선정 후 교차 중복 시 preference 비교로 교체하는 후처리를 검토하세요."
    - id: "R5"
      severity: "low"
      title: "Library 위·경도 추가에 따른 후속 구현 및 BE 합의 확인"
      location: "app/features/libraries/schemas.py & docs/03-api-spec.md"
      detail: "Library 스키마와 API 명세에는 latitude·longitude가 반영되었으나 소장 조회 기능 자체가 아직 미구현이라 openapi.json에는 반영되지 않았습니다. 빈 문자열 파싱 시 float('') ValueError 방어 규약도 후속 구현에서 챙겨야 합니다."
      fix: "BE 팀원과 CandidateResult 및 Library 필드 변경 합의 완료 후, 추후 libSrchByBook 파서 구현 시 빈 문자열/비정상 좌표 안전 파싱과 openapi.json 갱신을 함께 진행하세요."
  commits:
    - sha: "41a91d5"
      title: "feat: 정보나루 API 클라이언트 call 구현"
      desc: "authKey·format=json 부착, 3초 타임아웃, 타임아웃/연결 오류 한정 1회 재시도, URL 미노출"
    - sha: "68b9472"
      title: "feat: 1단계 후보 조회 fetch_candidates 구현"
      desc: "분야별 병렬 호출, 몫 배분·부족분 보충, 부가기호 5·6·7 제외, 시리즈 중복 제거"
    - sha: "59eb826"
      title: "docs: 정보나루 실제 응답 fixtures 추가와 응답 형식 확인"
      desc: "3종 API 정상/오류/0건 응답 저장, 최대 13초 실측 및 HTTP 200 오류 형식 문서화"
    - sha: "7848488"
      title: "feat: 정보나루 클라이언트 HTTPS 전환과 실제 응답 테스트"
      desc: "https://data4library.kr/api 전환, 실제 fixtures 6종 테스트 추가"
    - sha: "b009dbf"
      title: "test: 실제 응답 fixtures로 fetch_candidates 검증"
      desc: "30대 철학 + 40대 문학, 흔한남매 아동 시리즈 제외, 0건 응답 검증"
    - sha: "19a1aad"
      title: "feat: 후보 조회 하루 캐시, 일부 분야 실패 허용, 동률 ISBN 정렬"
      desc: "CandidateResult 계약 변경, service.py degraded 기록, 당일 메모리 캐시"
    - sha: "5678f70"
      title: "feat: 소장 도서관 Library에 위도·경도 추가"
      desc: "Library 스키마 및 03-api-spec.md에 latitude·longitude(float | None) 반영"
    - sha: "81fa2fa"
      title: "docs: 후보 조회 캐시·부분 실패 규칙과 소장 조회 확인 결과 반영"
      desc: "05-roles.md 및 06-appendix.md 최신화"
---

## 요약 및 변경 분포

`bookok-e/bookok-api#6` (이슈 #3)은 외부 정보나루(Data4Library) Open API 연동 클라이언트와 1단계 도서 후보 조회 파이프라인(`fetch_candidates`)을 구현한 PR입니다. 총 diff 규모는 20개 파일 `+3,070 / -24`줄이지만, 실제 응답 fixtures 8종(`+2,286줄`)이 74.5%를 차지하며 실제 리뷰 핵심인 **프로덕션 코드 + 테스트 + 문서**는 `+784 / -24`줄로 응집도가 높습니다.

| 분류 | 파일 수 | 추가 / 삭제 | 비중 | 비고 |
|---|---|---|---|---|
| Fixtures | 8 | `+2,286 / -0` | 74.5% | 대형 응답 fixture 2건이 전체의 71.5% 차지 |
| 테스트 | 4 | `+481 / -11` | 15.7% | 단위·계약·실제 API 응답 8종 검증 (`__init__.py` 포함 4파일) |
| 프로덕션 | 5 | `+267 / -8` | 8.7% | `client.py`, `candidates.py`, `schemas.py`, `service.py`, `libraries/schemas.py` |
| 문서 | 3 | `+36 / -5` | 1.2% | `05-roles.md`, `03-api-spec.md`, `06-appendix.md` |

---

## 아키텍처 & 파이프라인

```mermaid
flowchart LR
    Entry["1. fetch_candidates(age, kdc, k=30)\nasyncio.gather(..., return_exceptions=True)"] --> Cache{"일일 메모리 캐시\n_cache[(age, code)]"}
    Cache -->|"히트"| Filter["3. _parse_docs → 부가기호 5·6·7 제외\n→ _dedupe_series (NFKC, 1권 우선)"]
    Cache -->|"미스"| Client["2. data4library.call('loanItemSrch')\nHTTPS · 3s 타임아웃 · 1회 재시도\nHTTP 200 error 검사 · URL 미노출"]
    Client --> Filter
    Filter --> Allocate["4. _allocate()\n분야별 k // n 몫 배분\n+ 라운드 로빈 보충 & 교차 중복 제거"]
    Allocate --> Isolate["5. 장애 격리 (service.py)\n일부 실패: degraded=['data4library']\n전체 실패: UpstreamUnavailable (503)\n비-Upstream 예외: 즉시 재발생"]
```

---

## 핵심 강점 (Strengths)

1. **실측 기반 아키텍처 보완**: 실제 호출 22회 중 9회가 3초를 넘고 최대 13초 걸리는 현상을 확인한 뒤, 당일 메모리 캐시(최대 50조합)와 부분 분야 실패 허용으로 UX·안정성을 확보했습니다.
2. **인증키 보안 처리**: 매뉴얼 기본 `http://` 대신 `https://`를 사용하고, 예외 메시지에 URL을 포함하지 않아 `authKey` 로그 노출을 원천 차단했습니다.
3. **결정적 결과 보장**: `(-c.loan_count, c.isbn13)` 2차 정렬 키를 두어 API 응답 순서 변동이나 동순위 상황에서도 항상 동일한 후보 집합이 반환됩니다.
4. **엄격한 오류 경계**: 일부 분야 `UpstreamUnavailable`만 허용하고, 일반 예외(코드 버그)는 삼키지 않고 전파하며 실패 응답은 캐시하지 않습니다.
5. **실제 응답 기반 검증**: 3개 API의 정상·오류·0건 응답 8종을 fixture로 확보하여 mock 가정이 실제 API 스펙과 어긋나지 않음을 테스트로 고정했습니다.

---

## 계약 변경 내역 (BE 합의 체크리스트)

| 대상 | 변경 내역 | 상태 | 영향 및 참고 |
|---|---|---|---|
| `fetch_candidates` 반환 타입 | `list[Candidate]` → `CandidateResult(candidates, failed_kdc)` | `service.py` 반영됨 | 호출부가 `service.py`뿐이므로 `books`·`rank`·`explain`에는 영향 없음 (`docs/05-roles.md` 반영) |
| `Library` 위도·경도 필드 | `latitude: float \| None = None`, `longitude: float \| None = None` 추가 | `openapi.json` 유지 | `libSrchByBook` 문자열 좌표 파싱용 (`docs/03-api-spec.md`, `docs/05-roles.md` 반영) |

---

## 변경된 파일 목록 (20개)

| 분류 | 파일 경로 | 상태 | 변경량 |
|---|---|---|---|
| 프로덕션 | `app/integrations/data4library/client.py` | MODIFIED | `+56 / -2` |
| 프로덕션 | `app/features/recommendations/candidates.py` | MODIFIED | `+198 / -4` |
| 프로덕션 | `app/features/recommendations/schemas.py` | MODIFIED | `+7 / -0` |
| 프로덕션 | `app/features/recommendations/service.py` | MODIFIED | `+4 / -2` |
| 프로덕션 | `app/features/libraries/schemas.py` | MODIFIED | `+2 / -0` |
| 테스트 | `app/integrations/data4library/tests/__init__.py` | ADDED | `+0 / -0` |
| 테스트 | `app/integrations/data4library/tests/test_client.py` | ADDED | `+120 / -0` |
| 테스트 | `app/features/recommendations/tests/test_candidates.py` | ADDED | `+326 / -0` |
| 테스트 | `app/features/recommendations/tests/test_contract.py` | MODIFIED | `+35 / -11` |
| Fixture | `app/integrations/data4library/fixtures/loanItemSrch_age30_kdc1.json` | ADDED | `+1,097 / -0` |
| Fixture | `app/integrations/data4library/fixtures/loanItemSrch_age40_kdc8.json` | ADDED | `+1,097 / -0` |
| Fixture | `app/integrations/data4library/fixtures/libSrchByBook.json` | ADDED | `+46 / -0` |
| Fixture | `app/integrations/data4library/fixtures/loanItemSrch_empty.json` | ADDED | `+15 / -0` |
| Fixture | `app/integrations/data4library/fixtures/bookExist.json` | ADDED | `+13 / -0` |
| Fixture | `app/integrations/data4library/fixtures/error_auth.json` | ADDED | `+6 / -0` |
| Fixture | `app/integrations/data4library/fixtures/error_isbn.json` | ADDED | `+6 / -0` |
| Fixture | `app/integrations/data4library/fixtures/error_region.json` | ADDED | `+6 / -0` |
| 문서 | `docs/05-roles.md` | MODIFIED | `+25 / -3` |
| 문서 | `docs/03-api-spec.md` | MODIFIED | `+10 / -1` |
| 문서 | `docs/06-appendix.md` | MODIFIED | `+1 / -1` |
