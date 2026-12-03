---
{
  "title": "PR #12: feat: 예스24 책 정보·쪽수 필터와 추천 결과 저장 구현",
  "category": "pr-reviews",
  "date": "2026-12-03",
  "status": "open",
  "risk": "medium",
  "summary": "예스24 클라이언트·책 조회/쪽수 필터·추천 결과 저장과 Alembic 마이그레이션을 추가한 PR로, CLAUDE.md 계약과 금지 규칙을 잘 지켰고 테스트도 촘촘합니다. 예스24가 응답한 ISBN을 검증하지 않아 중복 ISBN이 생기면 저장 트랜잭션 전체가 실패할 수 있으니 이 부분은 보완을 권합니다.",
  "tags": [
    "yes24-integration",
    "rate-limiting",
    "database",
    "alembic",
    "recommendations"
  ],
  "author": "Opus 5.5 리뷰",
  "pr": {
    "number": 12,
    "repo": "bookok-e/bookok-api",
    "url": "https://github.com/bookok-e/bookok-api/pull/12",
    "state": "OPEN",
    "author": "Gro-J",
    "branch": "feat/4-yes24-save-recommendation",
    "base": "main",
    "filesChanged": 18,
    "additions": 1739,
    "deletions": 7
  },
  "metrics": [
    {
      "label": "AI 종합 점수",
      "value": "85 / 100",
      "tone": "good"
    },
    {
      "label": "리뷰 지적사항",
      "value": "5건 (Medium 1 · Low 4)",
      "tone": "warn"
    }
  ],
  "review": {
    "verdict": "Approve with Suggestions",
    "score": 85,
    "highlights": [
      "예스24 itemDetail 클라이언트를 추가해 오류 코드별로 건너뛰기, 1회 재시도, 전체 중단을 나누고 프로세스 전역 초당 10회 제한기를 겁니다.",
      "fetch_books는 연결 하나로 후보를 병렬 조회하고, 치명 오류가 나면 남은 작업을 취소하며 0권이면 UpstreamUnavailable을 던집니다.",
      "filter_pages는 경계를 포함하는 쪽수 구간으로 거르고, 쪽수가 없는 책은 any일 때만 남깁니다.",
      "recommendation_request·recommendation_item 모델과 Alembic 0001 마이그레이션을 추가하고, hide_parameters 엔진으로 요청과 책 행을 한 트랜잭션에 저장합니다.",
      "실측 스크립트를 추가하고 실제 응답 fixtures는 gitignore로 커밋을 막았습니다."
    ],
    "aiSummary": "예스24 클라이언트·책 조회/쪽수 필터·추천 결과 저장과 Alembic 마이그레이션을 추가한 PR로, CLAUDE.md 계약과 금지 규칙을 잘 지켰고 테스트도 촘촘합니다. 예스24가 응답한 ISBN을 검증하지 않아 중복 ISBN이 생기면 저장 트랜잭션 전체가 실패할 수 있으니 이 부분은 보완을 권합니다.",
    "scores": [
      {
        "label": "설계 & 아키텍처",
        "score": 86,
        "note": "get_item 경계, features→integrations 방향, 대체 로직을 service에 몰아둔 원칙을 지켰지만 전역 제한기가 동시 요청 지연을 만듭니다."
      },
      {
        "label": "에러 처리 & 복원력",
        "score": 82,
        "note": "오류 분류와 취소·롤백은 견고하지만 응답 ISBN 불일치·중복과 403 처리에 빈틈이 있습니다."
      },
      {
        "label": "보안 & 민감정보 보호",
        "score": 93,
        "note": "hide_parameters, URL·키 비노출 로그, 예스24 데이터 비저장, fixtures 커밋 차단을 모두 지켰습니다."
      },
      {
        "label": "테스트 & 검증 품질",
        "score": 86,
        "note": "오류 코드, 제한기, 롤백, 컬럼 범위까지 테스트하지만 ISBN 불일치와 실제 Postgres 검증은 빠졌습니다."
      },
      {
        "label": "문서 & 계약 동기화",
        "score": 88,
        "note": "docstring과 PR 본문에 팀원이 알아야 할 점과 미확인 사항을 충실히 정리했고, 계약 문서와 어긋나는 곳이 없습니다."
      }
    ],
    "findings": [
      {
        "id": "R1",
        "severity": "medium",
        "title": "예스24 응답 ISBN을 후보 ISBN과 대조하지 않아 중복·불일치가 생길 수 있음",
        "location": "app/features/recommendations/books.py:52",
        "detail": "`Book.isbn13`에 조회한 `cand.isbn13`이 아니라 예스24가 돌려준 `item.isbn13`을 그대로 넣고, 둘이 같은지 확인하지 않습니다. 예스24가 ISBN13 검색에 세트·개정판 등 다른 상품을 `items[0]`으로 돌려주면 서로 다른 후보 두 개가 같은 ISBN의 `Book`이 될 수 있습니다. `fetch_books`는 중복을 제거하지 않으므로 이 책들이 rank를 거쳐 picks에 함께 들어가면 다음 일이 생깁니다.\n- `recommendation_item`의 `(request_id, isbn)` 유니크 제약을 위반해 `save_recommendation` 트랜잭션 전체(요청 행 포함)가 롤백되고, 해당 요청의 피드백·클릭이 모두 404가 됩니다.\n- `service.py`의 `by_isbn` 매핑이 덮어써져 이유가 엉뚱한 책에 붙을 수 있습니다.\n\n지금 테스트는 응답 ISBN이 항상 query와 같은 경우만 다룹니다.",
        "fix": "응답 ISBN이 요청한 ISBN과 다르면 그 책을 건너뛰고, 중복을 막는 방어 코드를 두세요.\n```python\nasync def _fetch_one(http: httpx.AsyncClient, cand: Candidate) -> Book | None:\n    item = await yes24.get_item(cand.isbn13, client=http)\n    if item is None:\n        return None\n    if item.isbn13 != cand.isbn13:\n        log.warning(\"yes24 isbn mismatch query=%s got=%s\", cand.isbn13, item.isbn13)\n        return None\n    ...\n```\n클라이언트 `_parse_item`에서 `items` 중 query와 ISBN이 같은 항목을 고르는 방식도 괜찮습니다. 응답 ISBN이 다른 경우를 다루는 테스트도 추가해 주세요."
      },
      {
        "id": "R2",
        "severity": "low",
        "title": "errorCode 없는 403을 '그 책만 제외'로 분류해 후보 수만큼 헛호출함",
        "location": "app/integrations/yes24/client.py:180",
        "detail": "`AUTH_*` 코드가 없거나 401이 아니면 치명 오류로 보지 않습니다. 게이트웨이·WAF가 키 차단, IP 제한, 플랜 미허용을 본문 없는 403으로 보내면 맨 아래 분기에서 `skip`이 됩니다. 그러면 후보 30권 모두 호출해 한도를 쓰고 경고 로그 30줄을 남긴 뒤에야 `no book could be fetched`로 실패합니다. 원인도 키 문제가 아니라 '책을 못 찾음'처럼 보입니다.",
        "fix": "403도 인증·권한 문제로 보고 전체를 중단하세요.\n```python\nif code.startswith(\"AUTH_\") or status in (401, 403):\n    return _Verdict(\"fatal\", code or f\"HTTP {status}\")\n```\n`test_fatal_errors_raise_upstream_unavailable` 파라미터에 `(403, None)`도 추가하세요."
      },
      {
        "id": "R3",
        "severity": "low",
        "title": "DATABASE_URL 드라이버·SSL 파라미터를 정규화하지 않아 배포 시 바로 실패할 수 있음",
        "location": "app/core/db.py:49",
        "detail": "Neon이 주는 기본 연결 문자열은 `postgresql://...?sslmode=require&channel_binding=require` 형태입니다. 이것을 그대로 넣으면 `create_async_engine`이 동기 드라이버(psycopg2)를 고르거나, asyncpg가 `sslmode` 인자를 받지 않아 첫 저장에서 실패합니다. `service.py`가 저장 실패를 로그로만 남기므로 이 설정 오류가 운영에서 조용히 묻혀 모든 요청이 저장되지 않을 수 있습니다. PR 본문에는 적혀 있지만 코드로 막히지는 않습니다.",
        "fix": "엔진을 만들 때 URL을 정규화하세요.\n```python\nfrom sqlalchemy.engine import make_url\n\ndef _normalize(url: str) -> str:\n    u = make_url(url)\n    if u.drivername in (\"postgresql\", \"postgres\"):\n        u = u.set(drivername=\"postgresql+asyncpg\")\n    q = dict(u.query)\n    if q.pop(\"sslmode\", None) in (\"require\", \"verify-full\", \"verify-ca\"):\n        q[\"ssl\"] = \"require\"\n    q.pop(\"channel_binding\", None)\n    return u.set(query=q).render_as_string(hide_password=False)\n```\n최소한 `.env.example`에 `postgresql+asyncpg://...?ssl=require` 형식을 적어 두세요."
      },
      {
        "id": "R4",
        "severity": "low",
        "title": "transaction()을 호출할 때마다 async_sessionmaker를 새로 만듦",
        "location": "app/core/db.py:53",
        "detail": "`get_engine()`은 캐시하지만 `get_sessionmaker()`는 호출마다 새 `async_sessionmaker`를 만듭니다. 동작에는 문제가 없지만 요청마다 쓸모없는 객체가 생기고, 엔진 캐시와 일관성이 없습니다. 테스트에서 엔진을 바꿔 끼울 때도 패치할 지점이 두 군데가 됩니다.",
        "fix": "엔진과 같이 캐시하세요.\n```python\n@lru_cache(maxsize=1)\ndef get_sessionmaker() -> async_sessionmaker[AsyncSession]:\n    return async_sessionmaker(get_engine(), expire_on_commit=False)\n```"
      },
      {
        "id": "R5",
        "severity": "low",
        "title": "이유가 없는 pick이 있으면 KeyError로 저장 전체가 실패함",
        "location": "app/features/recommendations/repository.py:43",
        "detail": "`reason_by_isbn[pick.book.isbn13]`는 picks와 reasons가 ISBN으로 1:1 대응한다고 가정합니다. 지금은 `service.py`가 템플릿 이유로 빈 자리를 채워 이 가정이 지켜지지만, 함수 안에서는 확인하지 않습니다. 가정이 깨지면 `KeyError`가 나 service에서 예외 타입만 로그에 남고 원인을 찾기 어렵습니다. 위 `books.py`의 ISBN 불일치·중복과도 연결되는 경로입니다.",
        "fix": "가정을 명시적으로 확인해 의미 있는 오류를 내세요.\n```python\nreason = reason_by_isbn.get(pick.book.isbn13)\nif reason is None:\n    raise ValueError(f\"missing reason for rank {rank}\")\n```\n또는 `zip(picks, reasons, strict=True)`처럼 순서 기반으로 맞추는 방식도 검토해 보세요."
      }
    ],
    "commits": [
      {
        "sha": "7928483",
        "title": "chore: 예스24 API 실측 스크립트 추가 및 fixtures 커밋 방지",
        "desc": ""
      },
      {
        "sha": "265705b",
        "title": "feat: 예스24 itemDetail 클라이언트 구현 (#4)",
        "desc": "- get_item(isbn13): 책 한 권 조회 경계, 건너뛸 책은 None, 중단 사유는 UpstreamUnavailable\n- 초당 10회 슬라이딩 윈도우 제한기(프로세스 전역), 재시도도 한도에 포함\n- 오류 처리: GOODS·SEARCH_002·PARAM_004 제외, RATE_001·5xx·타임아웃 1회 재시도, RATE_002·AUTH 중단\n- 합성 응답 기반 테스트(실제 fixtures·API 미사용)"
      },
      {
        "sha": "e20c096",
        "title": "feat: 예스24 책 정보 조회와 쪽수 필터 구현 (#4)",
        "desc": "- fetch_books: 후보를 병렬 조회해 Book으로 매핑, 일부 실패는 제외, 전부 실패·치명 오류는 UpstreamUnavailable\n- filter_pages: 0-200 / 201-350 / 351+ 경계 포함, 쪽수 없으면 any일 때만 통과\n- 합성 응답 기반 테스트"
      },
      {
        "sha": "3876cda",
        "title": "feat: 추천 결과 저장(DB 세션·모델·마이그레이션·save_recommendation) 구현 (#4)",
        "desc": "- core/db.py: hide_parameters=True 엔진(고민 원문 비노출), 트랜잭션 세션\n- recommendation_request·recommendation_item 모델과 Alembic 초기 마이그레이션\n- save_recommendation: 요청 1행과 책 행을 한 트랜잭션으로 저장, 예스24 데이터·임베딩은 저장 안 함\n- 메모리 SQLite 기반 테스트(롤백, 컬럼 범위 고정, 예외에 고민 원문 없음)"
      }
    ]
  }
}
---

## 주요 변경사항

## 개요
이슈 #4(BE-2) 구현 PR입니다. 예스24 itemDetail 클라이언트, 추천 2~3단계(`fetch_books`·`filter_pages`), 추천 결과 저장(`save_recommendation`)과 DB·마이그레이션 기반을 추가합니다. 단계 함수 시그니처와 `schemas.py`는 바뀌지 않았습니다.

## 파일·모듈별 변경
| 영역 | 파일 | 주요 변경 |
|---|---|---|
| 외부 API | `app/integrations/yes24/client.py` (신규) | `get_item(isbn13, client=)`가 한 권 조회의 경계. `Yes24Item` 모델, 프로세스 전역 슬라이딩 윈도우 제한기(10회/1.05초), `_classify`로 응답을 ok/skip/retry/fatal로 분류, 최대 2회 시도, 예외·로그에 URL·키를 넣지 않음 |
| 추천 단계 | `app/features/recommendations/books.py` | `fetch_books`: 공유 `AsyncClient` 하나로 후보를 병렬 조회하고 `Book`으로 변환(후보 순서 유지, `loan_count` 이어받음). 치명 오류가 나면 남은 작업을 취소하고, 0권이면 `UpstreamUnavailable("yes24")`. `filter_pages`: 경계 포함 구간 필터, 쪽수가 없는 책은 `any`일 때만 통과 |
| DB 기반 | `app/core/db.py` (신규) | 명명 규칙을 넣은 `Base`, `hide_parameters=True`·`pool_pre_ping` 엔진, `lru_cache` 엔진, `transaction()` 컨텍스트 |
| 모델 | `app/features/recommendations/models.py` (신규) | `recommendation_request`(조건·concern·selection·degraded 등), `recommendation_item`(PK=request_id+rank, ISBN·점수·이유·reason_type, (request_id, isbn) 유니크). SQLite에서는 배열 대신 JSON |
| 저장 | `app/features/recommendations/repository.py` | 요청 행을 flush한 뒤 책 행을 넣어 한 트랜잭션으로 저장 |
| 마이그레이션 | `alembic.ini`, `migrations/env.py`, `script.py.mako`, `versions/0001_…` | `DATABASE_URL` 기반 async Alembic 환경과 초기 테이블 2개 |
| 테스트 | `tests/test_books.py`, `tests/test_repository.py`, `yes24/tests/test_client.py` | `httpx.MockTransport` 합성 응답으로 오류 코드별 동작·제한기·재시도 확인. 메모리 SQLite로 저장·롤백·컬럼 범위·concern 비노출 확인 |
| 도구·설정 | `scripts/yes24_probe.py`, `.gitignore`, `pyproject.toml`, `uv.lock` | 실측 스크립트, fixtures·리포트 커밋 차단, dev 의존성에 `aiosqlite` 추가 |

## 핵심 흐름
```
service.recommend
 └─ books.fetch_books(cands)
     └─ yes24.new_client() ─(공유)→ gather(_fetch_one × N)
          └─ get_item → _fetch: [_limiter.acquire → _request_once → _classify] × 최대 2회
               ok → Yes24Item → Book | skip → None | fatal → UpstreamUnavailable(남은 작업 취소)
 └─ books.filter_pages(books, page_range)
 └─ … rank / explain …
 └─ repository.save_recommendation → db.transaction(): request INSERT → flush → item INSERT × n → commit
```

## 리뷰 요약

## 종합 판정: **Approve with Suggestions**

**근거**
- CLAUDE.md 계약을 지켰습니다. 단계 함수 시그니처와 `schemas.py`는 그대로이고, 외부 실패는 `UpstreamUnavailable("yes24")`로만 알립니다. 대체 로직은 `service.py`에 두지 않았고, 엔진은 `hide_parameters=True`입니다. 예스24 데이터·임베딩은 DB에 저장하지 않으며 테스트가 컬럼 목록으로 고정합니다. `bookImageURL`은 쓰지 않고, 키·URL은 로그에 남기지 않습니다.
- 오류 분류, 취소 처리, 트랜잭션 롤백에 대한 테스트가 촘촘합니다.
- 다만 예스24가 응답한 ISBN을 검증하지 않아 저장 단계에서 트랜잭션 전체가 실패할 수 있는 경로가 있습니다(인라인 참고). 머지 전에 고치는 편이 좋지만, 실측상 발생 가능성이 낮아 Request Changes까지는 아니라고 봤습니다.

## 팀이 정할 사항

### 1. 프로세스 전역 호출 제한기와 동시 요청 시 응답 시간 (설계 트레이드오프)
요청 하나의 후보는 30권이라 혼자 처리해도 약 2.1초 이상 걸립니다. 제한기를 모든 요청이 함께 쓰므로 동시 요청이 2~3건이면 뒤 요청은 4~6초 이상 기다립니다. 워커 1개 전제도 같은 문제에서 나옵니다.
- A) 지금처럼 두고 부하가 생기면 다시 본다
- B) `get_item` 앞에 ISBN 단위 캐시를 둔다. 약관 때문에 DB에는 못 두므로 메모리·TTL 캐시를 쓰며, 저장 금지 해석을 함께 확인해야 합니다.
- C) 후보 수 k를 줄인다

**권장: A로 머지하고, B는 약관 확인과 묶어 후속 이슈로 만든다.** 이미 `get_item` 경계를 마련해 두어 나중에 끼우기 쉽습니다.

### 2. `fetch_books` 전부 실패 시 503 (BE-1 확인 필요)
`docs/05-roles.md` 표에 따르면 "전부 실패면 예외 → 503"이 이미 합의된 계약이므로 이 PR에서 바꿀 것은 없습니다. **권장: 현행 유지.** BE-1이 PR 본문의 질문에 답만 남기면 됩니다.

### 3. `Book.intro`·`toc`의 HTML 태그 제거 책임 (BE-2와 BE-3 합의)
- A) `fetch_books`에서 제거한다. 계약 문서의 "원문 그대로 넘긴다"를 고쳐야 하므로 BE 3명 합의가 필요합니다.
- B) BE-3(`rank`·`explain` 입력 단계)에서 제거한다

**권장: B.** 문서상 자르기를 BE-3이 맡고 있고 계약도 바뀌지 않습니다. 후속 이슈(#5)에서 처리합니다.

### 4. 성인 도서·절판 도서 제외 여부
`Yes24Item`에 `adult_yn`·`item_status`를 이미 받아 두었으므로 결정만 나면 `_fetch_one` 한 곳만 고치면 됩니다. **권장: 회의 안건으로 두고 후속 처리.**

### 5. 머지 전 필수 vs 후속
- **머지 전 권장**: 예스24 응답 ISBN과 후보 ISBN 불일치·중복 방어(인라인 `books.py`)
- **후속 가능**: 403을 치명 오류로 분류할지, `DATABASE_URL` 드라이버 정규화, 세션메이커 캐싱, Neon에서 실제 마이그레이션 검증, #8(ty 전환)과의 `uv.lock` 충돌 정리
