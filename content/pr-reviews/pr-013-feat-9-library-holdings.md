---
{
  "title": "PR #13: feat: 주변 도서관 소장·대출 가능 여부 조회",
  "category": "pr-reviews",
  "date": "2026-12-05",
  "status": "open",
  "risk": "low",
  "summary": "정보나루 libSrchByBook과 bookExist로 주변 소장 도서관과 대출 가능 여부를 조회하는 API, 그리고 동네 코드가 로그에 남지 않게 하는 필터를 추가한 PR입니다. 계약과 금지 규칙을 잘 지켰고, 추천 API 문서 예시가 실제 동작과 어긋나는 점만 고치면 머지해도 됩니다.",
  "tags": [
    "library-holdings",
    "data4library",
    "privacy-logging",
    "input-validation",
    "openapi-docs"
  ],
  "author": "Opus 5.5 리뷰",
  "pr": {
    "number": 13,
    "repo": "bookok-e/bookok-api",
    "url": "https://github.com/bookok-e/bookok-api/pull/13",
    "state": "OPEN",
    "author": "SeoHyun1024",
    "branch": "feat/9-library-holdings",
    "base": "main",
    "filesChanged": 18,
    "additions": 1810,
    "deletions": 54
  },
  "metrics": [
    {
      "label": "AI 종합 점수",
      "value": "86 / 100",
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
    "score": 86,
    "highlights": [
      "GET /api/books/{isbn}/libraries를 추가해 libSrchByBook 1회와 bookExist 최대 5회 병렬 호출로 소장 도서관과 대출 가능 여부를 돌려준다.",
      "정보나루 장애는 200 status unavailable로, bookExist 개별 실패는 loanAvailable null로, 형식이 어긋난 항목은 건너뛰는 방식으로 강등한다.",
      "ISBN-13 체크섬과 매뉴얼 기반 세부지역 코드표(264개)로 입력을 검증하고, 실패하면 400을 돌려준다.",
      "uvicorn access 로그에서 쿼리 문자열을 지우고 httpx 로그 레벨을 올려 동네 코드와 authKey가 로그에 남지 않게 한다.",
      "추천 API의 OpenAPI 설명과 예시를 보강했다(타입은 그대로)."
    ],
    "aiSummary": "정보나루 libSrchByBook과 bookExist로 주변 소장 도서관과 대출 가능 여부를 조회하는 API, 그리고 동네 코드가 로그에 남지 않게 하는 필터를 추가한 PR입니다. 계약과 금지 규칙을 잘 지켰고, 추천 API 문서 예시가 실제 동작과 어긋나는 점만 고치면 머지해도 됩니다.",
    "scores": [
      {
        "label": "설계 & 아키텍처",
        "score": 90,
        "note": "features → integrations/core 방향을 지키고 대체 응답은 service.py에서만 만들며, 기존 find_holdings 시그니처를 유지했다."
      },
      {
        "label": "에러 처리 & 복원력",
        "score": 85,
        "note": "장애, 부분 실패, 형식 이상을 모두 강등하지만 비문자열 필드나 NaN 좌표에서는 여전히 500이 날 수 있다."
      },
      {
        "label": "보안 & 민감정보 보호",
        "score": 88,
        "note": "access 로그 쿼리 제거, httpx 로그 억제, 400 메시지에 입력값을 넣지 않는 처리로 동네 코드 노출을 막았지만, 배포 방식에 따라 다시 새는 경로가 있다."
      },
      {
        "label": "테스트 & 검증 품질",
        "score": 87,
        "note": "4가지 상태, 400, 호출 상한, 로그 비노출을 fixture와 가짜 클라이언트로 확인하지만, 필드 타입 이상 경계 사례는 테스트가 없다."
      },
      {
        "label": "문서 & 계약 동기화",
        "score": 75,
        "note": "openapi.json을 재생성했고 설명도 풍부하지만, 추천 API 예시 일부가 실제 동작이나 구현 상태와 어긋난다."
      }
    ],
    "findings": [
      {
        "id": "R1",
        "severity": "medium",
        "title": "임베딩 장애 예시가 실제 동작과 다름(reasonType template, 1권)",
        "location": "app/features/recommendations/router.py:78",
        "detail": "`loan_order` 예시는 summary에 '대출순 3권'이라고 적었지만 `items`에는 1권만 있고 `reasonType: \"template\"`입니다. PR 본문에 따르면 현재 `service.py`는 임베딩 장애 때도 LLM으로 이유를 만들므로 실제 응답은 `reasonType: \"llm\"`입니다. 이 예시는 `openapi.json`으로 프런트에 그대로 노출되므로, 프런트가 '임베딩 장애면 항상 템플릿 이유'라고 가정한 UI를 만들 수 있습니다. 25행의 장애 시 동작 설명도 이유 형식을 언급하지 않아 예시와만 어긋납니다.",
        "fix": "BE 합의 전까지는 현재 동작에 맞춰 두세요.\n```python\n\"loan_order\": {\n    \"summary\": \"임베딩 장애(대출순, 고민 미반영)\",\n    \"value\": {\n        \"requestId\": \"6f1c2e7a-…\",\n        \"concernApplied\": False,\n        \"items\": [_ITEM, _ITEM, _ITEM],\n        \"relaxSuggestions\": [],\n    },\n},\n```\n템플릿으로 바꾸기로 합의하면 그때 예시를 함께 고치세요."
      },
      {
        "id": "R2",
        "severity": "low",
        "title": "구현 전인 relaxSuggestions를 값이 있는 예시로 노출",
        "location": "app/features/recommendations/router.py:92",
        "detail": "`relaxSuggestions` 필드 설명에는 '아직 구현 전이라 현재는 항상 빈 배열'이라고 적었지만, `few` 예시는 `[{\"field\": \"pageRange\", \"value\": \"any\", \"extraCount\": 4}]`를 보여 줍니다. `/docs`에서 예시만 보는 사람은 이미 동작하는 기능으로 오해할 수 있습니다.",
        "fix": "구현 전에는 예시를 `\"relaxSuggestions\": []`로 두고, summary를 \"조건에 맞는 책이 3권 미만(조건 완화 제안은 구현 예정)\"처럼 바꾸세요. 구현 PR에서 값을 채우면 됩니다."
      },
      {
        "id": "R3",
        "severity": "low",
        "title": "address/homepage가 문자열이 아니면 ValidationError로 500",
        "location": "app/features/libraries/service.py:91",
        "detail": "`_library`는 `libCode`·`libName`만 `str()`로 감쌉니다. `address`와 `homepage`는 `lib.get(...) or \"\"`/`or None`을 그대로 `Library`에 넘깁니다. pydantic v2 lax 모드는 int/dict를 str로 바꾸지 않으므로, 정보나루가 이 필드에 숫자나 객체를 주면 `ValidationError`가 나서 500이 됩니다. 커밋 002e5ab의 목표인 '형식 이상은 500 대신 건너뜀'과 어긋나는 경로입니다.",
        "fix": "```python\ndef _str_or_none(value: object) -> str | None:\n    return value if isinstance(value, str) and value else None\n\nreturn Library(\n    lib_code=str(lib[\"libCode\"]),\n    name=str(lib[\"libName\"]),\n    address=_str_or_none(lib.get(\"address\")) or \"\",\n    homepage=_str_or_none(lib.get(\"homepage\")),\n    ...\n)\n```\n`test_find_holdings`에도 `address: 123`, `homepage: {}` 같은 경우를 넣어 주세요."
      },
      {
        "id": "R4",
        "severity": "low",
        "title": "_to_float가 NaN/inf와 bool을 그대로 통과시킴",
        "location": "app/features/libraries/service.py:111",
        "detail": "`float(\"NaN\")`, `float(\"inf\")`는 예외 없이 변환되고, `True`도 `int`라서 `1.0`이 됩니다. NaN이나 inf가 응답에 들어가면 직렬화 단계에서 JSON 표준 밖의 값이 되거나 오류가 날 수 있고, 지도 표시에서 잘못된 좌표가 됩니다. 실제로 일어날 가능성은 낮지만 방어 비용도 작습니다.",
        "fix": "```python\nimport math\n\ndef _to_float(value: object) -> float | None:\n    if isinstance(value, bool) or not isinstance(value, str | int | float):\n        return None\n    try:\n        f = float(value)\n    except ValueError:\n        return None\n    return f if math.isfinite(f) else None\n```"
      },
      {
        "id": "R5",
        "severity": "low",
        "title": "record.args가 dict(Mapping)일 때는 쿼리를 지우지 않음",
        "location": "app/core/logging.py:17",
        "detail": "docstring은 'uvicorn이 인자 모양을 바꿔도 새지 않게'라고 하지만, 필터는 `tuple`만 처리합니다. `logging`은 인자가 매핑 하나뿐이면 `record.args`를 dict로 저장하므로, 형식이 `%(path)s`로 바뀌거나 다른 서버나 미들웨어가 같은 로거에 dict 인자로 남기면 쿼리가 그대로 남습니다. `record.msg`에 경로가 직접 들어가는 경우도 처리하지 않습니다. 현재 uvicorn 기본 형식에서는 문제가 없습니다.",
        "fix": "```python\ndef _strip(a: object) -> object:\n    return a.split(\"?\", 1)[0] if isinstance(a, str) else a\n\ndef filter(self, record):\n    if isinstance(record.args, tuple):\n        record.args = tuple(_strip(a) for a in record.args)\n    elif isinstance(record.args, dict):\n        record.args = {k: _strip(v) for k, v in record.args.items()}\n    return True\n```\ndict 인자 경우를 검사하는 테스트도 하나 추가해 주세요."
      }
    ],
    "commits": [
      {
        "sha": "aa575fc",
        "title": "feat: 소장 도서관 조회 find_holdings 구현 (#9)",
        "desc": "libSrchByBook 1회 후 도서관마다 bookExist를 병렬로 부른다(책 한 권당 최대 6회).\nfixtures: 소장처 없음(libs: []), hasBook N, 대출 중(loanAvailable N) 실제 응답 추가.\n\nRefs #9"
      },
      {
        "sha": "682a0a1",
        "title": "feat: 소장 조회 응답 스키마와 장애 시 unavailable 응답 (#9)",
        "desc": "Refs #9"
      },
      {
        "sha": "c764537",
        "title": "feat: GET /api/books/{isbn}/libraries 라우터와 입력 검증 (#9)",
        "desc": "- isbn: 13자리 + ISBN-13 체크섬, region: 정보나루 세부지역 코드표(매뉴얼 v20260620)에 있는 값만. 아니면 400\n- 정보나루는 코드표에 없는 세부지역에도 오류 없이 빈 목록을 줘서 서버에서 거른다\n- 소장처 없음 fixture를 유효한 세부지역(11010) 응답으로 교체\n\nRefs #9"
      },
      {
        "sha": "e3a71f6",
        "title": "feat: access 로그에서 쿼리 문자열 제거 (#9)",
        "desc": "uvicorn access 로그가 ?region=동네 코드를 남기지 않게 하고, httpx INFO 로그(요청 URL)를 끈다.\n\nRefs #9"
      },
      {
        "sha": "002e5ab",
        "title": "fix: 정보나루 응답 형식 이상 시 500 대신 강등, 로그 필터 fail-closed (#9)",
        "desc": "- libs 항목·bookExist result 형식이 어긋나면 그 항목만 건너뛰거나 확인 불가로 둔다\n- libs가 목록이 아니면 unavailable\n- access 로그 필터는 인자 위치를 가정하지 않고 모든 문자열 인자의 쿼리를 지운다\n- ISBN은 ASCII 숫자만(전각 숫자가 정보나루 오류로 unavailable이 되던 문제)\n\nRefs #9"
      },
      {
        "sha": "43f6fa4",
        "title": "docs: 소장 도서관 API의 OpenAPI 설명과 예시 보강 (#9)",
        "desc": "summary·tag·호출 시점·상태별 화면 설명, 파라미터·응답 필드 설명,\n200(ok/일부 확인 실패/none/unavailable)·400(isbn/region) 응답 예시 추가\n\nRefs #9"
      },
      {
        "sha": "0944147",
        "title": "docs: 추천 API의 OpenAPI 설명과 예시 보강",
        "desc": "처리 흐름·장애 시 동작 설명, 요청·응답 필드 설명(KDC 분야 이름, 분량 구간),\n요청 예시 2개와 200·400·503 응답 예시 추가. 타입과 필수 필드는 그대로\n\nRefs #9"
      },
      {
        "sha": "7de02ca",
        "title": "Merge remote-tracking branch 'origin/main' into feat/9-library-holdings",
        "desc": ""
      }
    ]
  }
}
---

## 주요 변경사항

## 개요
이슈 #9 구현 PR입니다. 추천 결과의 책 한 권에 대해 사용자가 입력한 동네(정보나루 세부지역 코드)에서 그 책을 소장한 도서관(최대 5곳)과 대출 가능 여부를 돌려주는 `GET /api/books/{isbn}/libraries?region=`을 추가합니다. 그 밖에 access 로그에서 쿼리 문자열(동네 코드)을 지우는 로그 필터를 넣고, 추천 API의 OpenAPI 설명과 예시를 보강했습니다.

## 파일·모듈별 변경

| 파일 | 변경 내용 |
| --- | --- |
| `app/features/libraries/service.py` | `find_holdings` 구현(`libSrchByBook` 1회 호출 후 도서관마다 `bookExist`를 `asyncio.gather`로 병렬 호출, 최대 5곳). 라우터용 `get_libraries`는 `UpstreamUnavailable`을 `status: "unavailable"`로 바꿈. `_library`/`_flag`/`_to_float` 파서 추가 |
| `app/features/libraries/schemas.py` | 기존 `Library`·`Holding`은 그대로 두고 API 스키마 `LibraryItem`, `LibrariesResponse`(`CamelModel`) 추가 |
| `app/features/libraries/router.py` | 라우트 추가. `isbn`은 숫자 13자리 패턴과 ISBN-13 체크섬을 검사하고, `region`은 코드표에 있는 값만 받음(그 밖에는 400). OpenAPI 설명과 예시 포함 |
| `app/integrations/data4library/regions.py` | 정보나루 매뉴얼 v20260620 세부지역 코드표 `DTL_REGIONS`(264개, 삭제된 코드 2개 제외) |
| `app/integrations/data4library/fixtures/*` | 소장처 없음, `hasBook: N`, 대출 중 실제 응답 3종 |
| `app/core/logging.py`, `app/main.py` | `uvicorn.access`에 `StripQueryString` 필터를 달고 `httpx` 로거를 WARNING으로 올림. 앱 import 시점에 설치 |
| `app/features/recommendations/router.py`, `schemas.py` | 설명, 요청·응답 예시, `Field(description=…)`만 추가(타입·필수 여부는 그대로) |
| `openapi.json` | 재생성 |
| 테스트 | `test_find_holdings`, `test_service`, `test_router`, `tests/test_logging.py`, `test_openapi` 보강 |

## 핵심 흐름
```
GET /api/books/{isbn}/libraries?region=11010
  → router: isbn 패턴·체크섬, region 코드표 검증 (실패 시 400 {error, field})
  → service.get_libraries
      → find_holdings
          → data4library.call("libSrchByBook", isbn, region=앞 2자리, dtl_region, pageSize=5)
          → libs 파싱(형식이 어긋난 항목은 건너뜀) → 앞 5곳
          → gather(bookExist × ≤5) → hasBook=N이면 제외, 개별 실패면 loanAvailable=null
      → UpstreamUnavailable이면 200 {status: "unavailable"}
  → 200 {status: ok|none|unavailable, baseDate: KST 기준 전날, libraries[]}
```

## 리뷰 요약

## 종합 판정: **Approve with Suggestions**

**근거**
- CLAUDE.md의 핵심 규칙을 지킵니다. 외부 API 실패를 `UpstreamUnavailable`로 받아 대체 응답을 `service.py`에서만 만들고, 라우터는 `response_model`과 `CamelModel`을 쓰고, `Library`·`Holding`·`find_holdings` 시그니처를 유지하고, `bookImageURL`을 쓰지 않습니다. 동네 코드도 로그에 남지 않게 막았습니다.
- 호출 상한(6회), 부분 실패, 형식 이상 강등, 로그 비노출이 테스트로 확인됩니다.
- 머지를 막을 만한 버그는 없습니다. 지적은 추천 API 문서 예시가 실제 동작과 어긋나는 점, 그리고 드문 응답 형식에서 500이 날 수 있는 경계 사례 정도입니다.

## 팀이 정할 사항

### 1. 추천 API OpenAPI 설명이 실제 동작과 다름 (BE 합의 필요)
PR 본문에 적힌 대로 설계 문서는 임베딩 장애 때 템플릿 이유를 쓰라고 하지만, 현재 `service.py`는 이 경우에도 LLM으로 이유를 만듭니다. 그런데 이번 PR의 OpenAPI 예시는 설계 문서 쪽(`reasonType: "template"`)을 사실처럼 적었습니다. `openapi.json`은 프런트가 보는 계약입니다.
- A) 이 PR에서 예시와 설명을 현재 동작에 맞추거나 중립적으로 고치고, 동작을 어느 쪽으로 맞출지는 별도 이슈로 BE-3과 정한다
- B) 문서를 그대로 두고 코드를 설계 문서에 맞추는 후속 이슈를 연다
- **권장: A.** 머지 전에 고칠 것을 권합니다. 문서가 동작을 앞서가면 프런트가 잘못된 가정을 하게 됩니다.

### 2. 추천 `schemas.py` 수정의 합의 범위
타입과 필수 여부는 바뀌지 않았고 `description`·`examples`만 추가했습니다. CLAUDE.md 기준으로 형식상 계약 변경은 아니지만, `RecommendItem`·`RecommendResponse`의 의미를 문서로 확정하는 성격이 있습니다.
- **권장:** BE-2·BE-3이 이 PR에 리뷰어로 승인하는 정도면 충분합니다. 다음부터는 기능 PR과 문서 PR을 나누는 편이 추적하기 쉽습니다.

### 3. 정보나루 호출량과 캐시 (후속 이슈)
책 한 권을 펼칠 때마다 최대 6회를 호출하고 캐시가 없습니다. 일일 호출 한도와 IP 등록 시점이 아직 정해지지 않아서, 사용자가 늘면 한도를 빨리 소진할 수 있습니다.
- **권장:** 머지는 막지 않습니다. `(isbn, dtl_region)` 단위로 당일 캐시를 두는 후속 이슈를 IP 등록 결정과 함께 다루면 됩니다.

### 4. 로그 필터의 배포 전제 (후속, 운영 문서화)
필터는 uvicorn 기본 access 로그 형식과 앱 import 시점 설치를 전제로 합니다. `--log-level trace`, gunicorn access 로그, 커스텀 `--log-config`에서는 동네 코드가 다시 남을 수 있습니다.
- **권장:** 배포 방식을 정할 때 README나 운영 문서에 금지 옵션을 적고, 배포 후 실제 로그를 한 번 점검합니다. 머지 전 필수는 아닙니다.

### 5. 세부지역 코드표 유지보수
매뉴얼 PDF를 손으로 옮긴 정적 표라 매뉴얼이 개정되면 어긋납니다. 출처 버전이 docstring에 있으니 지금은 충분합니다. 정보나루 매뉴얼 개정을 확인하는 담당(BE-1)만 정해 두면 됩니다.

## 머지 전 필수 vs 후속
- **머지 전 권장:** 1번(추천 예시와 설명을 현재 동작에 맞추기)
- **후속 이슈:** 3번(캐시), 4번(로그 운영 문서), 아래 인라인의 경계 사례(비문자열 필드, NaN 좌표)
