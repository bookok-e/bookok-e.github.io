---
{
  "title": "PR #8: feat: 임베딩 유사도 순위와 추천 이유 생성",
  "category": "pr-reviews",
  "date": "2026-12-03",
  "status": "open",
  "risk": "medium",
  "summary": "임베딩 유사도 순위(rank)와 근거 검사를 거친 LLM 추천 이유(explain), OpenAI 호환 클라이언트, 평가 세트를 추가한 PR입니다. CLAUDE.md 계약과 금지 규칙을 잘 지키므로 승인할 수 있지만, concern 500자 계약 합의와 degraded 의미 변화, SDK 디버그 로그 차단은 정리가 필요합니다.",
  "tags": [
    "llm",
    "embedding",
    "recommendation",
    "api-contract",
    "privacy"
  ],
  "author": "Opus 5.5 리뷰",
  "pr": {
    "number": 8,
    "repo": "bookok-e/bookok-api",
    "url": "https://github.com/bookok-e/bookok-api/pull/8",
    "state": "OPEN",
    "author": "zionhann",
    "branch": "feat/5-llm-rank-explain",
    "base": "main",
    "filesChanged": 28,
    "additions": 4203,
    "deletions": 44
  },
  "metrics": [
    {
      "label": "AI 종합 점수",
      "value": "82 / 100",
      "tone": "warn"
    },
    {
      "label": "리뷰 지적사항",
      "value": "8건 (Medium 2 · Low 6)",
      "tone": "warn"
    }
  ],
  "review": {
    "verdict": "Approve with Suggestions",
    "score": 82,
    "highlights": [
      "고민과 후보 도서를 한 번에 임베딩해 코사인 유사도 상위 3권을 고르는 rank를 구현했습니다.",
      "explain은 유사도 0.22 이상인 책만 LLM에 보내고, 입력에 없는 숫자·고유명사나 부정 표현이 들어간 이유는 템플릿으로 대체합니다.",
      "OpenAI 호환 LLM 클라이언트를 추가했습니다(10초 타임아웃, 1회 재시도, 실패 시 UpstreamUnavailable, 로그에 원문 미기록).",
      "concern에 500자 상한이 생겨 openapi.json과 API 문서가 바뀌었습니다.",
      "합성 도서 30권·케이스 25건으로 된 평가 세트와 채점 스크립트, 기준 결과를 추가했습니다."
    ],
    "aiSummary": "임베딩 유사도 순위(rank)와 근거 검사를 거친 LLM 추천 이유(explain), OpenAI 호환 클라이언트, 평가 세트를 추가한 PR입니다. CLAUDE.md 계약과 금지 규칙을 잘 지키므로 승인할 수 있지만, concern 500자 계약 합의와 degraded 의미 변화, SDK 디버그 로그 차단은 정리가 필요합니다.",
    "scores": [
      {
        "label": "설계 & 아키텍처",
        "score": 84,
        "note": "의존 방향과 단계 함수 계약을 지켰지만, 관련도 하한 템플릿이 degraded 장애 지표와 섞이는 문제가 생겼습니다."
      },
      {
        "label": "에러 처리 & 복원력",
        "score": 85,
        "note": "벡터·응답 검증과 explain의 무예외 보장은 꼼꼼하지만, 직렬 재시도로 최악 지연이 깁니다."
      },
      {
        "label": "보안 & 민감정보 보호",
        "score": 78,
        "note": "앱 로그와 예외에는 원문이 남지 않지만, OpenAI SDK 디버그 로그로 요청 본문이 남을 수 있는 경로는 막지 않았습니다."
      },
      {
        "label": "테스트 & 검증 품질",
        "score": 86,
        "note": "단위 테스트와 평가 세트가 충실하지만, 검사 휴리스틱의 우회 사례(영문 부분 문자열, 이름 끝 글자 예외)는 다루지 않습니다."
      },
      {
        "label": "문서 & 계약 동기화",
        "score": 80,
        "note": "설계·API 문서와 openapi는 갱신했지만, 05-roles.md에 explain의 score 기반 템플릿 규칙이 빠졌고 FE 합의 기록이 필요합니다."
      }
    ],
    "findings": [
      {
        "id": "R1",
        "severity": "medium",
        "title": "OpenAI SDK 디버그 로그로 고민 원문이 남을 수 있음",
        "location": "app/integrations/llm/client.py:47",
        "detail": "앱 코드에서는 예외 타입명만 남기지만, OpenAI Python SDK는 `openai` 로거가 DEBUG이거나 `OPENAI_LOG=debug`일 때 요청 옵션(`json_data`의 messages/input)을 로그로 남깁니다. 운영에서 루트 로거를 DEBUG로 올리거나 환경변수를 실수로 켜면 `concern` 원문이 로그에 남아 CLAUDE.md의 '고민 원문을 로그에 남기지 않는다' 규칙을 어기게 됩니다. 지금 테스트(`test_failures_do_not_log_concern_or_api_key`)는 실패 경로의 앱 로그만 확인합니다.",
        "fix": "모듈을 불러올 때 SDK와 전송 계층 로거의 레벨을 고정하고, 테스트로 확인하세요.\n```python\n# client.py 상단\nfor _name in (\"openai\", \"openai._base_client\", \"httpx\", \"httpcore\"):\n    logging.getLogger(_name).setLevel(logging.WARNING)\n```\n그리고 `caplog.set_level(logging.DEBUG)` 상태에서 정상 호출 후 로그에 concern 문자열이 없는지 확인하는 테스트를 추가하세요."
      },
      {
        "id": "R2",
        "severity": "medium",
        "title": "관련도 하한 미만 템플릿이 service에서 `degraded: llm`으로 기록됨",
        "location": "app/features/recommendations/explain.py:230",
        "detail": "`_wants_llm`이 False인 책(score None 또는 0.22 미만)은 LLM 호출 없이 템플릿이 됩니다. 그런데 `service.py`는 `any(r.type == \"template\")`이면 `degraded`에 `llm`을 넣습니다. 그래서 LLM이 정상이어도 관련도가 낮은 요청이나 임베딩 대체 요청에 `llm` 장애가 기록되고, 장애율 지표가 부풀려집니다. 평가 기준으로 템플릿이 8%이니 정상 요청에서도 꾸준히 섞여 들어갑니다.",
        "fix": "계약을 바꾸지 않는 방법으로, 하한 판단을 공개 헬퍼로 빼 service가 함께 쓰게 하세요(BE-1과 합의).\n```python\n# explain.py\ndef wants_llm(pick: Pick) -> bool:\n    return pick.score is not None and pick.score >= MIN_RELEVANCE_SCORE\n\n# service.py\nif any(r.type == \"template\" and explain.wants_llm(p) for p, r in zip(picks, reasons)):\n    degraded.append(\"llm\")\n```\n이 시나리오를 검증하는 service 단위 테스트도 추가하세요."
      },
      {
        "id": "R3",
        "severity": "low",
        "title": "벡터가 비정상인 책에 가짜 점수 -1.0을 넣어 Pick.score로 내보냄",
        "location": "app/features/recommendations/rank.py:53",
        "detail": "`_cosine_similarity`가 None을 돌려준 책도 `-1.0`으로 바뀌어 `Pick(score=-1.0)`로 반환됩니다. `Pick.score`는 '실제 유사도 또는 대출순 대체면 None'이라는 의미인데, 계산할 수 없었던 값이 실제 최저 유사도처럼 보입니다. 후보가 n권 이하이면 이 책이 그대로 결과에 들어가고, 나중에 score를 저장하거나 분석할 때 오해를 부릅니다.",
        "fix": "정렬 키에서만 -inf를 쓰고, Pick에는 None을 넣으세요.\n```python\nscored = [(s, idx, book) for idx, (book, s) in enumerate(zip(books, raw_scores, strict=True))]\nscored.sort(key=lambda it: (-(it[0] if it[0] is not None else float(\"-inf\")), -it[2].loan_count, it[1]))\nreturn [Pick(book=b, score=s) for s, _, b in scored[:n]]\n```\n또는 유효한 벡터가 있는 책만 먼저 채우고 부족분은 제외하는 정책을 명시하세요."
      },
      {
        "id": "R4",
        "severity": "low",
        "title": "정제 후 빈 고민을 업스트림 장애(`embedding`)로 보고함",
        "location": "app/features/recommendations/rank.py:33",
        "detail": "`concern`이 `<b></b>`처럼 태그만 있으면 스키마 검증(min_length=1)은 통과하지만 `clean_text` 후 빈 문자열이 되어 `UpstreamUnavailable(\"embedding\")`가 발생합니다. 그러면 service가 대출순으로 대체하고 `degraded`에 `embedding`을 기록해, 사용자 입력 문제가 외부 API 장애 통계로 잡힙니다.",
        "fix": "입력 문제는 스키마 단계에서 400으로 막는 편이 맞습니다. 예를 들어 `RecommendRequest`에 `field_validator(\"concern\")`를 두고 HTML 정제 후 빈 값이면 `ValueError`를 내도록 하세요(스키마 변경이므로 BE 합의 필요). 합의 전까지는 detail을 `empty_concern`으로 유지하되 service에서 `degraded`에 넣지 않는 방법도 있습니다."
      },
      {
        "id": "R5",
        "severity": "low",
        "title": "영문 토큰 검사가 부분 문자열 매칭이라 지어낸 약어를 놓침",
        "location": "app/features/recommendations/explain.py:185",
        "detail": "`token_lower not in source_lower`는 부분 문자열 검사라서, 원문에 `said`, `maintain`이 있으면 이유의 `AI`가, `history`가 있으면 `IS`가 통과합니다. 그래서 영문 원문이 섞인 소개에서는 입력에 없는 약어·브랜드명을 걸러 내지 못합니다.",
        "fix": "단어 경계로 비교하세요.\n```python\nsource_tokens = {t.lower() for t in _ENGLISH_TOKEN_RE.findall(source_text)}\n...\nif token_lower not in source_tokens and token_compact not in source_compact:\n    return False\n```\n`source_compact` 비교는 띄어쓰기 차이를 허용하려는 것이므로, 영문은 토큰 집합 비교를 우선하는 편이 낫습니다. 테스트에 `\"AI 전문가가 쓴\"`처럼 원문에 'said'만 있는 사례를 추가하세요."
      },
      {
        "id": "R6",
        "severity": "low",
        "title": "인물+직함 검사에서 끝 글자 예외 때문에 실제 이름이 통과함",
        "location": "app/features/recommendations/explain.py:201",
        "detail": "`name.endswith((\"한\", \"적\", \"과\", \"의\"))`이면 무조건 건너뛰므로, `김지한 교수`, `이동한 박사`처럼 '한'으로 끝나는 실제 인명은 입력에 없어도 통과합니다. 수식어를 거르려는 휴리스틱이지만 그만큼 이름도 놓칩니다.",
        "fix": "끝 글자 대신 '한/적' 수식어는 형용사형 어미 패턴으로만 제한하거나(예: 3글자 이상이면서 `~스러운/~적인` 같은 형태), `_NON_PERSON_MODIFIERS`에 명시적으로 추가하는 방식으로 좁히세요. 또 `\"김지한 교수가 추천한\"`이 거부되는지 확인하는 테스트를 `test_verify_reason_rejects_ungrounded_claims_and_bad_lengths`에 추가하세요."
      },
      {
        "id": "R7",
        "severity": "low",
        "title": "호출마다 AsyncOpenAI 클라이언트를 새로 만들고 닫음",
        "location": "app/integrations/llm/client.py:73",
        "detail": "`embed`와 `chat_json`이 호출될 때마다 `AsyncOpenAI`(내부 httpx 커넥션 풀)를 만들고 닫기 때문에, 요청 하나에 TLS 핸드셰이크가 최소 2번 일어납니다. p95 5.1초에서 큰 비중은 아니지만 불필요한 지연과 소켓 낭비입니다.",
        "fix": "설정 기반의 모듈 수준 지연 생성 싱글턴을 두고, FastAPI lifespan에서 닫으세요.\n```python\n_client: AsyncOpenAI | None = None\n\ndef _get_client(source) -> AsyncOpenAI:\n    global _client\n    if _client is None:\n        _client = _build_client(source)\n    return _client\n\nasync def aclose() -> None:\n    if _client is not None:\n        await _client.close()\n```\n테스트는 기존처럼 `http_client`를 주입해 계속 쓸 수 있습니다."
      },
      {
        "id": "R8",
        "severity": "low",
        "title": "max_tokens 도달로 응답이 잘린 경우를 구분하지 않음",
        "location": "app/integrations/llm/client.py:133",
        "detail": "`finish_reason == \"length\"`로 잘리면 JSON 파싱 실패로 `invalid_json`이 되어 이유 3개가 전부 템플릿이 됩니다. 원인이 토큰 부족인지 모델 오류인지 로그로 구분할 수 없어, `REASON_MAX_TOKENS`(1500)를 조정할 근거가 남지 않습니다.",
        "fix": "```python\nfinish = choices[0].finish_reason if choices else None\nif finish == \"length\":\n    log.warning(\"llm_failed error=truncated\")\n    raise UpstreamUnavailable(\"llm\", \"truncated\")\n```\n원문은 남기지 않고 사유만 남기면 됩니다."
      }
    ],
    "commits": [
      {
        "sha": "84e284b",
        "title": "chore: openai·numpy 의존성, OpenRouter 호환 설정 및 설계 결정 반영",
        "desc": ""
      },
      {
        "sha": "7644112",
        "title": "feat: OpenAI 호환 임베딩·채팅 LLM 클라이언트 구현",
        "desc": ""
      },
      {
        "sha": "17912df",
        "title": "feat: 4단계 임베딩 유사도 순위(rank) 구현",
        "desc": ""
      },
      {
        "sha": "5372b5c",
        "title": "feat: 5단계 추천 이유 생성·검사·템플릿(explain) 구현",
        "desc": ""
      },
      {
        "sha": "e4517a4",
        "title": "test: 추천 순위·이유 평가 세트 및 1회 실측 결과 추가",
        "desc": ""
      },
      {
        "sha": "ef518c3",
        "title": "fix: clean_text에서 한국어 책 제목 꺾쇠(&lt;제목&gt;) 보존되도록 수정",
        "desc": ""
      },
      {
        "sha": "794a9e0",
        "title": "test: 평가 세트 도서 샘플에 예스24 HTML·엔티티·저자 포맷 반영",
        "desc": ""
      },
      {
        "sha": "8b860de",
        "title": "fix: LLM 클라이언트 응답 검증·예외 처리 및 http_client 생명주기 보완",
        "desc": ""
      },
      {
        "sha": "a9a1061",
        "title": "fix: clean_text 이스케이프 HTML 정제 및 rank 벡터 예외 처리 보완",
        "desc": ""
      },
      {
        "sha": "c15d814",
        "title": "fix: 부정적 추천 이유 차단 및 verify_reason 미탐·오탐 보완",
        "desc": ""
      },
      {
        "sha": "1f6ea77",
        "title": "test: 프롬프트·정제 수정 반영 후 평가 세트 재실측 결과 갱신",
        "desc": ""
      },
      {
        "sha": "57849dd",
        "title": "chore: 타입 체크를 pyright에서 ty로 교체",
        "desc": ""
      },
      {
        "sha": "a7a8c2a",
        "title": "feat: 고민 500자·추천 이유 300자 상한, 관련도 하한과 부정 표현 차단 보강",
        "desc": ""
      },
      {
        "sha": "5ad9f61",
        "title": "docs: 길이 상한·보관 조건·관련도 하한 결정 반영 및 평가 세트 재실측",
        "desc": ""
      },
      {
        "sha": "9beb678",
        "title": "Merge remote-tracking branch 'origin/main' into feat/5-llm-rank-explain",
        "desc": ""
      }
    ]
  }
}
---

## 주요 변경사항

## 개요
이슈 #5 대응으로 추천 흐름의 **4단계 `rank`(임베딩 코사인 유사도 순위)**와 **5단계 `explain`(LLM 추천 이유 생성·검사)**를 실제로 구현하고, 이를 받쳐 주는 OpenAI 호환 LLM 클라이언트, 평가 세트, 설계 문서 결정사항을 함께 추가했습니다. 그 밖에 고민(`concern`)에 500자 상한을 두고(API 계약 변경), 타입 체커를 pyright에서 ty로 바꿨습니다.

## 파일·모듈별 변경
| 영역 | 파일 | 변경 내용 |
| --- | --- | --- |
| 외부 API 연동 | `app/integrations/llm/client.py`, `__init__.py` | `embed()`/`chat_json()` 추가. `AsyncOpenAI`(타임아웃 10초, `max_retries=1`, `AI_BASE_URL`로 OpenRouter 호환). 실패는 `UpstreamUnavailable("embedding"/"llm", 예외타입명)`, 로그에는 예외 타입·상태코드만 남김. `index` 기준 정렬·검증, JSON 코드펜스 제거 |
| 설정 | `app/core/config.py`, `.env.example` | `ai_base_url` 추가, 모델 기본값 `text-embedding-3-small` / `gpt-4o-mini` |
| 공통 텍스트 | `recommendations/_text.py` | HTML 엔티티 복원·태그 제거·공백 정리(`clean_text`), 임베딩 입력 조합(제목 + 소개 700자 + 목차 300자, 최대 1,000자) |
| 4단계 | `recommendations/rank.py` | 고민과 후보를 한 번에 임베딩한 뒤 numpy로 코사인 유사도 계산. 정렬은 유사도 → 대출수 → 입력 순서. 벡터가 비정상인 책은 -1.0으로 처리하고, 전부 비정상이면 `UpstreamUnavailable` |
| 5단계 | `recommendations/explain.py` | 유사도 0.22 이상인 책만 LLM 한 번 호출(strict json_schema). `verify_reason`은 길이(15~300자), 부정 표현, 입력에 없는 숫자·인용 제목·영문 토큰·기관/수상·인물+직함·과장 키워드를 검사하고 어긋나면 템플릿으로 대체. 예외는 던지지 않음 |
| 스키마·계약 | `schemas.py`, `openapi.json`, `docs/03-api-spec.md`, `test_contract.py` | `CONCERN_MAX_CHARS = 500`, `concern`에 `maxLength: 500`. 501자는 400 응답 테스트 |
| 설계 문서 | `docs/02-design.md` | 모델·비용, 임베딩 입력 범위, 길이 상한, 관련도 하한(임시), 소개 없는 책, 지연 실측(p95 약 5.1초), 제공사 30일 보관 허용 반영 |
| 평가 | `tests/eval/*` | 합성 도서 30권·케이스 25건, `run_eval.py`(dry-run/live), `score.py` 채점, 기준 결과(`baseline.json/md`) |
| 도구 | `pyproject.toml`, `uv.lock`, `ci.yml`, `CLAUDE.md` | `openai>=3.61.0`, `numpy>=2.5.5` 추가. pyright를 `ty`로 교체(`uv run ty check`) |
| 테스트 | `test_rank.py`, `test_explain.py`, `test_client.py` | 정렬·동점 처리, 0벡터, HTML 정제, 템플릿 대체, 순서 보존, 재시도, 로그 미노출 등 |

## 핵심 흐름
```
service.recommend
  └─ rank(concern, found, n=3)
       clean/truncate(concern ≤500) + format_book_for_embedding(book…)
       → llm.embed([concern, *books])  # 1회 배치, 벡터는 메모리에서만 사용
       → cosine → sort(score desc, loan_count desc, idx) → Pick(score)
     (UpstreamUnavailable → service가 대출순 대체, score=None)
  └─ explain(concern, picks)
       picks 중 score ≥ 0.22만 → llm.chat_json(system, {concern, books}, strict schema)
       → isbn별 reason → verify_reason → 통과하면 type="llm", 아니면 "template"
       score None/하한 미만/LLM 실패 → template (예외 없음)
```

## 리뷰 요약

## 종합 판정: **Approve with Suggestions**

**근거**
- CLAUDE.md 계약을 지킵니다. `rank`/`explain` 시그니처는 그대로이고, 외부 실패는 `UpstreamUnavailable(source)`로 알리며, 대체는 `service.py`가 맡고, `explain`은 예외를 던지지 않습니다. 의존 방향도 `features → integrations, core`만 씁니다.
- 금지 규칙도 지킵니다. 로그·예외 메시지에는 예외 타입명과 상태코드만 남기고 고민 원문을 남기지 않습니다(테스트로 확인). 벡터는 DB에 저장하지 않습니다. 평가 fixture는 합성 도서라 예스24 원문을 커밋하지 않았습니다. `openapi.json`은 생성 결과로 보입니다.
- 머지를 막을 만한 결함은 찾지 못했습니다. 다만 `degraded` 의미 변화와 SDK 디버그 로그 경로 등 운영 해석과 개인정보 방어선에 관한 항목이 있어 아래 결정이 필요합니다.
- 참고: 리뷰 환경에 `uv`가 없어 테스트·`ty check`·ruff는 직접 실행하지 못했고, 코드와 테스트를 읽는 것으로 검증했습니다.

## 팀이 정할 사항

### 1. `concern` 500자 상한 (API 계약 변경), **머지 전 필수**
- 선택지: (a) 이대로 머지하고 FE에 통보 / (b) FE 확인 후 머지
- **권장: (b).** `schemas.py`의 요청 타입이 바뀌는 계약 변경이라 `docs/05-roles.md`에 따라 BE 3명 합의가 필요하고, PR 본문대로 FE도 입력란 `maxlength`와 글자 수 안내를 맞춰야 합니다. PR에 합의 기록(코멘트나 승인)을 남겨 주세요.

### 2. 관련도 하한 때문에 생긴 템플릿과 `degraded: ["llm"]`, **머지 전 합의 권장**
- 현재 `service.py`는 템플릿이 하나라도 있으면 `degraded`에 `llm`을 넣습니다. 이 PR부터는 LLM이 정상이어도 유사도 0.22 미만이면 템플릿이 나오므로, 장애 지표(`degraded`)에 **정상적인 품질 판단**이 섞입니다. 임베딩 장애로 대출순 대체(`score=None`)가 되면 LLM을 아예 부르지 않는데도 `llm`이 함께 기록됩니다.
- 선택지: (a) 지금처럼 유지하고 문서에 "template 포함 = llm"이라고 명시 / (b) `explain`이 실패 원인을 구분해 돌려주도록 `Reason`에 필드 추가(계약 변경이므로 BE 합의 필요) / (c) `service.py`가 `pick.score`를 보고 하한 미만·None인 경우는 `llm` degraded에서 빼기
- **권장: (c)를 BE-1과 후속 이슈로 진행.** 계약을 바꾸지 않고 해결할 수 있습니다. 다만 하한 상수가 `explain.py`에 있어 기준이 두 군데로 나뉘지 않게 정리해야 합니다.

### 3. 임베딩 장애 시 이유 생성 정책
- 대출순 대체에서는 LLM이 정상이어도 이유 3개가 전부 템플릿입니다. 장애 시 응답을 단순하게 유지한다는 점에서는 합리적이지만, `05-roles.md`의 `explain` 행에는 이 동작이 적혀 있지 않습니다.
- **권장:** 문서에 "score가 None이거나 하한 미만이면 template"을 한 줄 추가합니다(머지 전, 간단).

### 4. 지연 최악값
- 타임아웃 10초에 재시도 1회이고 임베딩과 LLM이 직렬이라, 최악의 경우 외부 도서 API를 빼고도 약 40초+가 걸립니다. 설계 문서의 "10초 무응답이면 1회 재시도" 규칙과는 맞지만, FE 타임아웃·로딩 UX와 맞는지 확인이 필요합니다.
- 선택지: (a) 유지 / (b) 요청 전체 예산(deadline) 도입 / (c) LLM 단계만 재시도 없음
- **권장:** 후속 이슈로 전체 흐름 p95를 실측한 뒤 결정합니다.

### 5. 제공사 30일 보관 수용과 개인정보 방어선
- 설계 문서에 수용 결정이 들어갔으므로, 고민 입력란 안내 문구(FE)와 법무 검토 항목("고민 보관 동의")에도 연결해 주세요. 코드 쪽에서는 OpenAI SDK 디버그 로그로 요청 본문(고민 원문)이 남을 수 있는 경로를 막아 두는 편이 안전합니다(인라인 코멘트 참고). **머지 전 처리 권장**입니다.

### 6. PR 범위 (pyright → ty 교체)
- 기능 PR에 도구 교체가 섞여 리뷰·롤백 단위가 커졌습니다. 이미 main에 같은 커밋(57849dd)이 있으니 문제는 없지만, 앞으로는 별도 PR로 나누길 권장합니다. OpenRouter에서 strict `json_schema`를 지원하지 않는 모델을 고르면 이유가 전부 템플릿이 되므로, 모델 교체 시 체크리스트에 넣어 두세요(후속).

## 머지 전 필수 vs 후속
- **머지 전:** 1(FE·BE 합의 기록), 3(문서 한 줄), 5(SDK 디버그 로그 차단)
- **후속 이슈:** 2(degraded 의미 분리), 4(지연 예산), 하한 0.22 재보정, 클라이언트 재사용 최적화
