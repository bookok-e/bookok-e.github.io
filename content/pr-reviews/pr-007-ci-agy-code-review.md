---
{
  "title": "PR #7: ci: Claude 코드 리뷰 워크플로 추가",
  "category": "pr-reviews",
  "date": "2026-12-03",
  "status": "open",
  "risk": "low",
  "summary": "PR마다 Opus 5.5로 구조화된 코드 리뷰를 게시하고 결과를 bookok-e.github.io 리뷰 페이지로 내보내는 CI 워크플로를 추가합니다. 보안 처리와 파서 테스트는 탄탄하지만, 페이지 슬러그 충돌 가능성과 기준 커밋 불일치 같은 운영상 보완점이 있어 제안과 함께 승인합니다.",
  "tags": [
    "ci",
    "github-actions",
    "code-review-automation",
    "claude-code",
    "github-pages"
  ],
  "author": "Opus 5.5 리뷰",
  "pr": {
    "number": 7,
    "repo": "bookok-e/bookok-api",
    "url": "https://github.com/bookok-e/bookok-api/pull/7",
    "state": "OPEN",
    "author": "zionhann",
    "branch": "ci/agy-code-review",
    "base": "main",
    "filesChanged": 4,
    "additions": 758,
    "deletions": 0
  },
  "metrics": [
    {
      "label": "AI 종합 점수",
      "value": "84 / 100",
      "tone": "warn"
    },
    {
      "label": "리뷰 지적사항",
      "value": "7건 (Medium 1 · Low 6)",
      "tone": "warn"
    }
  ],
  "review": {
    "verdict": "Approve with Suggestions",
    "score": 84,
    "highlights": [
      "PR 오픈 또는 Ready 전환 시 1회 자동 리뷰, 이후에는 권한 있는 사용자의 `/review` 코멘트로만 재리뷰하는 워크플로를 추가했습니다.",
      "claude-code-action에 JSON Schema 구조화 출력을 적용하고, post_review.py가 이를 diff 라인에 맞춘 인라인 스레드와 리뷰 본문으로 변환합니다.",
      "리뷰 결과를 JSON frontmatter 문서로 만들어 fine-grained PAT로 Pages 저장소에 push하고, 실패해도 PR 리뷰 게시는 계속합니다.",
      "fork PR 거부, 코멘트 본문의 env 전달, 읽기 전용 도구 제한, 토큰 헤더 주입으로 보안 표면을 줄였습니다.",
      "diff 파서의 경계 사례(인용 경로, 탭, 폼피드·U+2028·CR)와 main() 산출물을 검증하는 테스트를 추가했습니다."
    ],
    "aiSummary": "PR마다 Opus 5.5로 구조화된 코드 리뷰를 게시하고 결과를 bookok-e.github.io 리뷰 페이지로 내보내는 CI 워크플로를 추가합니다. 보안 처리와 파서 테스트는 탄탄하지만, 페이지 슬러그 충돌 가능성과 기준 커밋 불일치 같은 운영상 보완점이 있어 제안과 함께 승인합니다.",
    "scores": [
      {
        "label": "설계 & 아키텍처",
        "score": 83,
        "note": "단계를 잘 나눴고 실패 격리도 명확하지만, 페이지 슬러그에 저장소 네임스페이스가 없고 체크아웃 SHA와 메타데이터 시점이 어긋날 수 있습니다."
      },
      {
        "label": "에러 처리 & 복원력",
        "score": 85,
        "note": "406 diff 대체, 인라인 실패 시 폴백, 취소·타임아웃 처리, push 재시도를 갖췄지만 재리뷰가 실패하면 기존 Walkthrough가 덮어써집니다."
      },
      {
        "label": "보안 & 민감정보 보호",
        "score": 88,
        "note": "env와 파일로만 입력을 넘기고, fork를 거부하고, 토큰을 헤더로만 주입하고, JSON frontmatter를 써서 주입 경로를 잘 막았습니다."
      },
      {
        "label": "테스트 & 검증 품질",
        "score": 82,
        "note": "파서 경계 사례는 충실하지만 status 매핑(open)과 비정수 line, 슬러그 엣지 케이스 테스트가 없고 스크립트가 pyright 대상에서 빠져 있습니다."
      },
      {
        "label": "문서 & 계약 동기화",
        "score": 78,
        "note": "PR 본문 설명은 상세하지만 필요 Secret과 Pages 스키마 의존성이 저장소 문서(README, docs)에는 없습니다."
      }
    ],
    "findings": [
      {
        "id": "R1",
        "severity": "medium",
        "title": "페이지 슬러그에 저장소 식별자가 없어 다른 저장소 리뷰를 덮어쓸 수 있음",
        "location": ".github/scripts/post_review.py:141",
        "detail": "슬러그는 `pr-<번호>-<브랜치>`로만 만들어집니다. 여러 저장소가 같은 Pages 저장소(`bookok-e/bookok-e.github.io`)의 `content/pr-reviews/`에 게시하면(커밋 메시지에 `${GITHUB_REPOSITORY}`를 넣은 것을 보면 그런 의도로 보입니다), 예를 들어 bookok-api PR #12 `feat/login`과 bookok-web PR #12 `feat/login`이 같은 파일 `pr-012-feat-login.md`를 씁니다. 나중에 실행된 쪽이 앞선 리뷰를 조용히 덮어쓰고, `git diff --cached`에 변경이 잡히므로 오류도 나지 않습니다.",
        "fix": "저장소 이름을 슬러그에 포함하세요.\n```python\nrepo = \"/\".join(str(meta.get(\"url\", \"\")).split(\"/\")[3:5])\nrepo_slug = re.sub(r\"[^a-z0-9]+\", \"-\", repo.split(\"/\")[-1].lower()).strip(\"-\")\nslug = \"-\".join(filter(None, [repo_slug, f\"pr-{number:03d}\", branch_slug]))\n```\n테스트의 기대값(`pr-007-ci-agy-review`)도 함께 고치세요."
      },
      {
        "id": "R2",
        "severity": "low",
        "title": "체크아웃한 SHA와 pr_meta·diff의 head가 어긋날 수 있음",
        "location": ".github/workflows/claude-code-review.yml:128",
        "detail": "`pull_request` 이벤트는 이벤트 시점의 `head.sha`를 체크아웃하지만, `gh pr view`와 `gh pr diff`는 실행 시점의 최신 head를 가져옵니다. PR을 연 직후 추가로 push하면 diff, `headRefOid`(리뷰의 `commit_id`), 작업 트리가 서로 다른 커밋을 가리킵니다. 그러면 모델이 `Read`로 읽는 파일과 diff의 RIGHT 라인 번호가 맞지 않아 인라인 코멘트가 엉뚱한 라인에 달릴 수 있습니다. `issue_comment` 경로도 `gh pr checkout`과 `gh pr view` 사이에 같은 경쟁 구간이 있습니다.",
        "fix": "메타데이터를 받은 뒤 실제 체크아웃 SHA와 비교해 맞추세요.\n```bash\nHEAD_SHA=$(git rev-parse HEAD)\nif [[ \"$(jq -r .headRefOid .review-context/pr_meta.json)\" != \"${HEAD_SHA}\" ]]; then\n  echo \"::warning::PR head가 바뀌어 체크아웃 기준으로 diff를 만듭니다.\"\n  jq --arg s \"${HEAD_SHA}\" '.headRefOid=$s' .review-context/pr_meta.json > m && mv m .review-context/pr_meta.json\n  git diff \"origin/${BASE_REF}...HEAD\" > .review-context/pr_diff.patch\nfi\n```"
      },
      {
        "id": "R3",
        "severity": "low",
        "title": "재리뷰가 실패하면 이전에 성공한 Walkthrough가 사라짐",
        "location": ".github/workflows/claude-code-review.yml:252",
        "detail": "`/review`로 재실행하면 79~99행에서 기존 마커 코멘트를 진행 중 문구로 PATCH합니다. 이후 실패하거나 취소되면 이 단계가 같은 코멘트를 실패 메시지로 바꿉니다. 그래서 첫 리뷰에서 만든 변경사항 요약이 복구되지 않고 사라집니다. 일시적인 쿼터·네트워크 오류 하나로 PR의 요약 정보를 잃게 됩니다.",
        "fix": "진행 중으로 바꾸기 전에 기존 본문을 백업해 두고, 실패하면 백업 본문 위에 경고만 덧붙이세요.\n```bash\n# Post or update 단계\ngh api \"repos/${GITHUB_REPOSITORY}/issues/comments/${EXISTING_ID}\" --jq .body > \"${RUNNER_TEMP}/prev_walkthrough.md\"\n# failure 단계\nif [[ -s \"${RUNNER_TEMP}/prev_walkthrough.md\" ]]; then\n  { printf '%s\\n\\n> ❌ 재리뷰 실패 ([로그](%s)). 아래는 이전 요약입니다.\\n\\n' '<!-- claude-walkthrough -->' \"$RUN_URL\"; sed '1d' \"${RUNNER_TEMP}/prev_walkthrough.md\"; } > body.md\nfi\n```"
      },
      {
        "id": "R4",
        "severity": "low",
        "title": "`current_path`가 Optional인 채로 `set[tuple[str, int]]`에 추가됨 (타입 검사 대상 밖)",
        "location": ".github/scripts/post_review.py:50",
        "detail": "`current_path`의 타입은 `str | None`인데 좁히지 않은 채 `valid.add((current_path, right_line))`를 호출합니다. 런타임에서는 hunk 진입 조건 때문에 None이 들어가지 않지만, `pyproject.toml`의 pyright `include`가 `[\"app\", \"tests\"]`뿐이라 이 스크립트는 타입 검사를 받지 않습니다. 앞으로 파서를 고칠 때 이런 불일치를 잡아 주는 안전장치가 없습니다.",
        "fix": "불변식을 코드로 표현하고 pyright 대상에 스크립트를 추가하세요.\n```python\nelif raw.startswith((\"+\", \" \")) and current_path is not None:\n    valid.add((current_path, right_line))\n    right_line += 1\n```\n```toml\n[tool.pyright]\ninclude = [\"app\", \"tests\", \".github/scripts\"]\n```"
      },
      {
        "id": "R5",
        "severity": "low",
        "title": "모델이 `b/` 접두사가 붙은 경로를 주면 인라인 매칭에 실패",
        "location": ".github/scripts/post_review.py:74",
        "detail": "경로 정규화가 `./`만 제거합니다. 모델이 diff 헤더를 그대로 따라 `b/app/main.py`나 `a/...` 형태로 응답하면 `(path, line)`이 `valid_lines`와 맞지 않습니다. 이 코멘트들은 모두 '추가 코멘트 (diff 외 위치)'로 밀려나서 인라인 스레드의 가치가 떨어집니다.",
        "fix": "```python\npath = str(c.get(\"path\", \"\")).strip().removeprefix(\"./\")\nif (path.startswith((\"a/\", \"b/\")) and (path[2:], line) in valid_lines):\n    path = path[2:]\n```\n테스트에 `\"path\": \"b/a.c\"` 사례도 추가하세요."
      },
      {
        "id": "R6",
        "severity": "low",
        "title": "verdict 매핑과 비정수 line 처리 테스트가 없음",
        "location": "tests/test_post_review.py:77",
        "detail": "`main()` 테스트는 `Request Changes`(→ `changes-requested`) 한 가지만 확인합니다. 가장 흔한 판정인 `Approve with Suggestions`가 `VERDICT_STATUS`에 없어 `open`으로 떨어지는 동작, 모델이 `line`을 문자열(`\"12\"`)로 줬을 때 diff 밖 코멘트로 분류되는 동작, `score`가 없을 때의 tone(`danger`)은 검증하지 않습니다. 사이트 스키마의 status 값과 맞는지 회귀를 잡을 수 없습니다.",
        "fix": "`pytest.mark.parametrize`로 verdict별 status를 검증하세요.\n```python\n@pytest.mark.parametrize(\"verdict,status\", [(\"Approve\", \"approved\"), (\"Approve with Suggestions\", \"open\"), (\"Request Changes\", \"changes-requested\")])\ndef test_status_mapping(verdict, status):\n    _, page = post_review.build_page(META, {\"verdict\": verdict}, [], \"x\")\n    assert json.loads(page.split(\"---\\n\", 2)[1])[\"status\"] == status\n```"
      },
      {
        "id": "R7",
        "severity": "low",
        "title": "`/review` 매칭식이 concurrency와 `if:`에 중복되어 어긋날 위험",
        "location": ".github/workflows/claude-code-review.yml:17",
        "detail": "`/review` 판별식(정확 일치, 공백, `\\n`, `\\r` 접두사와 author_association)이 17행 concurrency group과 31~32행 job `if:`에 똑같이 복사되어 있습니다. 한쪽만 고치면(예: 탭 허용, 권한 목록 변경) 권한 있는 `/review`가 `run_id` 그룹으로 빠져 이전 리뷰를 취소하지 못합니다. 반대로 일반 코멘트가 진행 중인 리뷰를 취소하는 회귀가 생길 수도 있습니다.",
        "fix": "concurrency 판별을 단순화해 `if:`와 독립적으로 안전하게 만드세요. 예를 들어 `issue_comment`이면서 본문이 `/review`로 시작하는 경우만 공유 그룹을 쓰게 합니다.\n```yaml\ngroup: claude-code-review-${{ github.event.pull_request.number || github.event.issue.number }}-${{ (github.event_name == 'issue_comment' && !startsWith(github.event.comment.body, '/review')) && github.run_id || 'review' }}\n```\n권한 검사는 job `if:`에만 두세요. 권한 없는 `/review`는 job이 skip되므로 취소 영향은 짧습니다. 또는 두 식 옆에 '함께 수정' 주석을 남기세요."
      }
    ],
    "commits": [
      {
        "sha": "a07d903",
        "title": "ci: Antigravity CLI 자동 코드 리뷰 워크플로 추가",
        "desc": ""
      },
      {
        "sha": "31e35e1",
        "title": "ci: agy 설치 옵션 오류 수정 및 Claude Code 리뷰 워크플로 추가",
        "desc": ""
      },
      {
        "sha": "399a86e",
        "title": "ci: agy 결과 JSON 파싱을 출력 형식 변화에 견고하게 수정",
        "desc": ""
      },
      {
        "sha": "ae850d7",
        "title": "ci: agy 결과 진단 로그 추가",
        "desc": ""
      },
      {
        "sha": "b25d79e",
        "title": "fix(ci): agy 셸 권한 거부로 빈 리뷰가 게시되던 문제 수정",
        "desc": ""
      },
      {
        "sha": "bf5a604",
        "title": "fix(ci): agy가 헤드리스에서 거부되는 셸 명령을 시도하지 않도록 프롬프트 수정",
        "desc": ""
      },
      {
        "sha": "f9b9ef6",
        "title": "ci: Claude Code 리뷰를 agy와 같은 흐름으로 통일하고 /review 트리거를 Claude로 이전",
        "desc": ""
      },
      {
        "sha": "95bd92d",
        "title": "ci: post_review.py ruff 정렬 수정 및 Claude 실패 원인 출력",
        "desc": ""
      },
      {
        "sha": "602fb16",
        "title": "ci: Claude 디버그 출력 비활성화",
        "desc": ""
      },
      {
        "sha": "4edd121",
        "title": "ci: 리뷰 트리거 시 PR 본문에 👀 리액션 추가",
        "desc": ""
      },
      {
        "sha": "5bc68dd",
        "title": "fix(ci): 리뷰 경로 정규화에서 lstrip이 .github의 점을 지우던 문제 수정",
        "desc": ""
      },
      {
        "sha": "d27a268",
        "title": "ci: Antigravity 리뷰 워크플로 제거, Opus 5.5(medium) 고정 및 리뷰 지적 반영",
        "desc": ""
      },
      {
        "sha": "bf55b0f",
        "title": "fix(ci): Opus 5.5 리뷰 지적 반영 (동시성·마커 검색·도구 권한·diff 파서·스키마 인용)",
        "desc": ""
      },
      {
        "sha": "bb42a30",
        "title": "fix(ci): 리뷰 지적 반영 (git 인용 경로·/review 정확 매칭·diff 잘림 고지·파서 테스트)",
        "desc": ""
      },
      {
        "sha": "e4a6fd7",
        "title": "ci: 자동 리뷰는 PR 오픈 시 1회만, 이후 /review로만 재리뷰",
        "desc": ""
      },
      {
        "sha": "b7584cb",
        "title": "ci: /review 뒤 텍스트를 추가 리뷰 요청으로 전달",
        "desc": ""
      },
      {
        "sha": "4eb55c6",
        "title": "fix(ci): draft·토큰 누락 처리, 리뷰 컨텍스트 경로 통일, post_review main() 테스트 추가",
        "desc": ""
      },
      {
        "sha": "ba017e9",
        "title": "feat(ci): 리뷰 결과를 bookok-e.github.io 리뷰 페이지로 게시하고 링크 첨부",
        "desc": "- 리뷰 스키마에 페이지 메타데이터(verdict·score·risk·highlights·scores·tags)와 코멘트 title·suggestion 추가\n- post_review.py가 content/pr-reviews 스키마에 맞는 문서 생성 (frontmatter는 JSON으로 써 YAML 주입 차단)\n- PAGES_DEPLOY_KEY로 Pages 저장소에 push, 실패해도 PR 리뷰는 게시하고 링크만 생략"
      },
      {
        "sha": "35b026a",
        "title": "fix(ci): 리뷰 페이지 게시 인증을 Deploy key에서 fine-grained PAT로 변경",
        "desc": "조직 정책상 Deploy key가 비활성화되어 있어 PAGES_TOKEN을 HTTPS 인증 헤더로 전달한다.\n토큰은 URL·.git/config에 남기지 않고 GIT_CONFIG_* 환경변수로 해당 단계의 git 호출에만 쓴다."
      },
      {
        "sha": "71e6b21",
        "title": "feat(ci): 인라인 스레드는 코드 세부사항, 리뷰 코멘트는 의사결정 중심으로 역할 분리",
        "desc": ""
      },
      {
        "sha": "ebe4f27",
        "title": "fix(ci): 리뷰 진행·실패 메시지 표기를 Opus 5.5로 통일",
        "desc": ""
      },
      {
        "sha": "d2f7bf1",
        "title": "fix(ci): 리뷰 스레드 지적 반영 (라인 분할, head 체크아웃, 대형 diff, 취소 처리, rebase 커미터)",
        "desc": "- diff를 바이트로 읽어 \\n으로만 분할해 폼피드·U+2028·단독 CR에서 라인 번호가 밀리지 않게 함\n- pull_request 이벤트에서 merge ref 대신 PR head를 체크아웃\n- gh pr diff가 406으로 실패하면 로컬 git diff로 대체, 120KB 초과 시 줄 경계에서 자름\n- 타임아웃·취소도 실패 코멘트로 갱신, Dependabot PR은 실행하지 않음\n- Pages push 재시도의 rebase에도 커미터 정보 적용, 파일 입출력 utf-8 명시"
      }
    ]
  }
}
---

## 주요 변경사항

## 개요
PR마다 Opus 5.5(`claude-opus-5-5`, effort `medium`)로 자동 코드 리뷰를 다는 GitHub Actions 워크플로를 추가합니다. 모델은 구조화 출력(JSON Schema)으로 결과를 돌려주고, 파이썬 스크립트가 이를 PR Review(인라인 스레드 + 본문), Walkthrough 코멘트, `bookok-e.github.io` 리뷰 페이지 문서로 변환합니다. 애플리케이션 코드(`app/`)와 API 계약(`openapi.json`, `schemas.py`)은 건드리지 않습니다.

## 파일별 변경
| 파일 | 상태 | 주요 내용 |
|---|---|---|
| `.github/workflows/claude-code-review.yml` | 신규 (+260) | `pull_request`(opened, ready_for_review) 자동 실행과 `issue_comment`의 `/review` 수동 실행. 권한 있는 작성자(OWNER/MEMBER/COLLABORATOR)만 허용하고, fork PR과 Dependabot, Draft는 제외. 👀 리액션과 진행 중 코멘트를 남기고 PR 컨텍스트(meta, diff, 120KB 자르기)를 준비한 뒤 `claude-code-action@v1` 호출 → 페이로드 생성 → Pages 게시 → PR Review 게시 → Walkthrough 갱신(성공, 실패, 취소) |
| `.github/scripts/review_schema.json` | 신규 (+139) | `walkthrough`, `review_summary`, `comments[]`(path, line, severity, title, body, suggestion)와 페이지 메타데이터(`verdict`, `score`, `risk`, `highlights`, `scores`, `tags`) 스키마 |
| `.github/scripts/post_review.py` | 신규 (+230) | unified diff에서 RIGHT 측 유효 라인 집합 파싱(인용 경로, 탭, `\n` 전용 분할 처리). 인라인과 diff 밖 코멘트를 분류해 `review_payload.json`, `fallback_comment.md`, `walkthrough_comment.md`를 생성. frontmatter를 JSON으로 쓴 Pages 문서(`review_page.md`)와 `page_slug` 생성 |
| `tests/test_post_review.py` | 신규 (+129) | diff 파서(`++` 본문 라인, 삭제 파일, 공백·한글 경로, 폼피드·U+2028·CR)와 `main()` 산출물(페이로드, 폴백, 슬러그, frontmatter, BLOCKER 매핑) 검증 |

## 핵심 흐름
1. 트리거 → `if:` 필터(이벤트, draft, fork, 권한) → concurrency 그룹(`/review`가 아닌 코멘트는 `run_id`로 분리)
2. 토큰 확인 → (issue_comment) fork 거부 → 👀 리액션 → `<!-- claude-walkthrough -->` 마커 코멘트를 생성하거나 PATCH
3. 체크아웃(PR head) → `gh pr view`/`gh pr diff`(406이면 로컬 `git diff`로 대체) → `.review-context/`에 meta, diff, trimmed diff, extra_request 저장
4. `claude-code-action`(도구 `Read,Grep,Glob`, `--json-schema`) → `structured_output`
5. `post_review.py` → 페이로드와 문서 생성 → (`PAGES_TOKEN` 있으면) Pages 저장소에 clone, commit, push(rebase 재시도 3회) → 링크 첨부
6. `POST /pulls/{n}/reviews`(실패하면 단일 코멘트로 대체) → Walkthrough 코멘트를 결과나 실패 메시지로 PATCH

## 리뷰 요약

## 종합 판정: **Approve with Suggestions**

**근거**
- 변경 범위가 CI 파일과 보조 스크립트, 테스트에 한정됩니다. `CLAUDE.md`의 계약(추천 단계 시그니처, `schemas.py`, `openapi.json`)과 금지 규칙(로그의 `concern`, 예스24·정보나루 데이터, API 키 커밋)을 어기는 부분은 없습니다.
- 보안 기본기는 잘 갖췄습니다. 코멘트 본문은 env와 파일로만 전달하고, fork PR을 거부하며, 도구는 읽기 전용만 허용합니다. Pages 토큰은 URL이나 `.git/config`에 남기지 않고 헤더로만 전달하고, frontmatter를 JSON으로 써서 YAML 주입을 막습니다.
- diff 파서에 대해서는 경계 사례 테스트가 있습니다. 실제 이 PR diff(758줄 추가)도 파싱 결과가 추가 라인 수와 일치함을 로컬에서 확인했습니다.
- 다만 리뷰 페이지 슬러그가 저장소를 구분하지 못하는 문제, 실행 시점마다 기준 커밋이 달라질 수 있는 문제처럼 운영 중에 드러날 결함이 몇 가지 있어 제안과 함께 승인합니다.

## 팀이 정할 사항

### 1. 계약·스키마 BE 합의 필요 여부
- 앱 API 스키마와 추천 단계 계약은 바뀌지 않으므로 **BE 3명 합의 대상이 아닙니다.**
- 다만 `review_schema.json`과 Pages 문서 스키마(`content/pr-reviews`)는 다른 저장소(bookok-e.github.io)와 맺는 **새로운 암묵 계약**입니다. 선택지는 (a) 이 PR 설명에만 두기, (b) `docs/`나 README에 "리뷰 파이프라인 계약과 필요 Secret" 절을 추가하기입니다. **권장: (b)를 후속 이슈로.** 사이트 스키마가 바뀌면 이 스크립트가 조용히 깨지기 때문입니다.

### 2. 여러 저장소가 Pages를 함께 쓰는 경우의 네임스페이스
- 커밋 메시지에 `${GITHUB_REPOSITORY}`를 넣는 것을 보면 다른 저장소(예: 프론트엔드)에도 이 워크플로를 복제할 계획으로 보입니다. 지금 슬러그는 `pr-<번호>-<브랜치>`라서 저장소 간에 덮어쓰기가 일어날 수 있습니다.
- 선택지: (a) 슬러그에 저장소 이름 포함, (b) `content/pr-reviews/<repo>/` 하위 디렉터리, (c) bookok-api 전용으로 확정.
- **권장: 다른 저장소 도입 계획이 있으면 머지 전에 (a).** 사이트 라우팅을 바꾸지 않아도 되기 때문입니다.

### 3. 비용과 트리거 정책 트레이드오프
- 자동 리뷰를 PR당 1회만 돌리고 이후는 `/review`로만 실행하는 정책은 비용 면에서 합리적입니다. 다만 Draft → Ready 전환을 반복하면 매번 다시 실행됩니다. 지금 수준이면 **수용을 권장**합니다.

### 4. 시크릿 노출 범위(수용 가능한 리스크로 기록)
- 같은 저장소의 PR이면 PR head의 `post_review.py`가 쓰기 토큰과 함께 실행되고, 그 뒤 단계에서 `PAGES_TOKEN`을 씁니다. 쓰기 권한자는 이미 `pull_request` 워크플로를 고쳐 시크릿에 접근할 수 있으므로 권한이 새로 상승하지는 않습니다. **권장: PAT를 Pages 저장소 하나, Contents 권한 하나로 묶은 현재 구성을 유지하고, 만료 주기만 팀 캘린더에 등록.**

## 머지 전 필수 vs 후속
- **머지 전 권장**: 슬러그 네임스페이스 결정(2번).
- **후속 이슈로 미뤄도 됨**: 체크아웃 SHA와 `gh pr view`·`gh pr diff` 시점 불일치 보정, 재리뷰 실패 시 기존 Walkthrough 보존, `.github/scripts`를 pyright include에 추가, `/review` 매칭식 중복 정리, 리뷰 파이프라인 문서화.
