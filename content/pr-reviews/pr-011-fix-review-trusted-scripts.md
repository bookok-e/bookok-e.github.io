---
{
  "title": "PR #11: fix(ci): /review가 워크플로와 같은 브랜치의 리뷰 스크립트를 쓰도록 고정",
  "category": "pr-reviews",
  "date": "2026-12-03",
  "status": "open",
  "risk": "low",
  "summary": "/review가 PR 브랜치가 아니라 워크플로와 같은 브랜치의 리뷰 스크립트 사본을 쓰도록 바꿔, 오래된 브랜치에서 리뷰가 실패하던 문제를 정확히 고쳤습니다. 다만 pipefail이 없어 스키마 읽기가 실패해도 스텝이 중단되지 않으므로, 이 부분만 보완하면 됩니다.",
  "tags": [
    "ci",
    "github-actions",
    "code-review-bot",
    "workflow-security"
  ],
  "author": "Opus 5.5 리뷰",
  "pr": {
    "number": 11,
    "repo": "bookok-e/bookok-api",
    "url": "https://github.com/bookok-e/bookok-api/pull/11",
    "state": "OPEN",
    "author": "zionhann",
    "branch": "fix/review-trusted-scripts",
    "base": "main",
    "filesChanged": 1,
    "additions": 12,
    "deletions": 2
  },
  "metrics": [
    {
      "label": "AI 종합 점수",
      "value": "84 / 100",
      "tone": "warn"
    },
    {
      "label": "리뷰 지적사항",
      "value": "3건 (Medium 1 · Low 2)",
      "tone": "warn"
    }
  ],
  "review": {
    "verdict": "Approve with Suggestions",
    "score": 84,
    "highlights": [
      "첫 체크아웃 직후 .github/scripts를 RUNNER_TEMP로 복사해 워크플로와 같은 브랜치의 스크립트를 고정합니다.",
      "/review에서 PR 브랜치로 체크아웃한 뒤에도 스키마와 post_review.py는 이 사본에서 읽고 실행합니다.",
      "스키마 JSON을 echo 안에서 바로 치환하지 않고 변수에 먼저 받도록 바꿨지만, pipefail이 없어 실패를 감지하지 못합니다.",
      "앱 코드, API 계약, openapi.json에는 영향이 없는 CI 전용 변경입니다."
    ],
    "aiSummary": "/review가 PR 브랜치가 아니라 워크플로와 같은 브랜치의 리뷰 스크립트 사본을 쓰도록 바꿔, 오래된 브랜치에서 리뷰가 실패하던 문제를 정확히 고쳤습니다. 다만 pipefail이 없어 스키마 읽기가 실패해도 스텝이 중단되지 않으므로, 이 부분만 보완하면 됩니다.",
    "scores": [
      {
        "label": "설계 & 아키텍처",
        "score": 88,
        "note": "신뢰 브랜치의 스크립트를 스냅샷으로 고정하는 방식이 원인에 정확히 대응하고, 스키마와 스크립트의 버전도 함께 맞춥니다."
      },
      {
        "label": "에러 처리 & 복원력",
        "score": 72,
        "note": "의도와 달리 pipefail이 없어 jq 실패가 sed의 종료 코드에 가려지므로, 빈 스키마를 막지 못합니다."
      },
      {
        "label": "보안 & 민감정보 보호",
        "score": 82,
        "note": "리뷰 스크립트는 더 이상 PR 코드에서 실행되지 않지만, Claude 실행은 여전히 PR 작업 트리의 설정을 로드할 수 있습니다."
      },
      {
        "label": "테스트 & 검증 품질",
        "score": 75,
        "note": "#8에서 겪은 실패 사례를 근거로 들었지만, 수정 후 오래된 브랜치에서 /review를 실행해 본 검증 기록은 없습니다."
      },
      {
        "label": "문서 & 계약 동기화",
        "score": 85,
        "note": "스텝 주석과 PR 설명이 의도를 잘 설명하지만, 실패 시 중단과 보안 보장 범위는 실제보다 넓게 적혀 있습니다."
      }
    ],
    "findings": [
      {
        "id": "R1",
        "severity": "medium",
        "title": "pipefail이 없어 jq가 실패해도 SCHEMA가 빈 값으로 통과합니다",
        "location": ".github/workflows/claude-code-review.yml:164",
        "detail": "이 워크플로에는 `shell:`이나 `defaults.run.shell`이 지정되어 있지 않습니다. 그래서 `run` 스텝은 `bash -e {0}`로 실행되고 `pipefail`은 꺼져 있습니다. 이 상태에서 `SCHEMA=$(jq ... | sed ...)`의 종료 코드는 **마지막 명령인 `sed`의 종료 코드**입니다.\n\n그 결과 스키마 파일이 없거나 JSON이 깨져 `jq`가 실패해도 다음처럼 흘러갑니다.\n- `sed`는 빈 입력을 받아 0으로 종료하고, `SCHEMA=\"\"`가 됩니다.\n- `set -e`가 걸리지 않아 스텝이 계속 진행됩니다.\n- `schema=`가 빈 값으로 출력되고, #8과 같은 `--json-schema argument missing` 실패가 다시 납니다.\n\n주석(163행)의 \"실패 시 바로 중단한다\"는 의도가 실제로는 지켜지지 않습니다. 지금은 스냅샷 스텝의 `cp`가 디렉터리 부재를 먼저 잡아 주어 문제가 드러나지 않을 뿐입니다. 스키마 JSON 문법 오류 같은 경우에는 여전히 그대로 통과합니다.",
        "fix": "파이프 실패를 전파하고 빈 값을 명시적으로 막으세요.\n\n```bash\n          set -o pipefail\n          SCHEMA=$(jq -c . \"${SCRIPTS_DIR}/review_schema.json\" | sed \"s/'/\\\\\\\\u0027/g\")\n          if [[ -z \"${SCHEMA}\" ]]; then\n            echo \"::error::리뷰 스키마를 읽지 못했습니다: ${SCRIPTS_DIR}/review_schema.json\"\n            exit 1\n          fi\n          echo \"schema=${SCHEMA}\" >> \"$GITHUB_OUTPUT\"\n```\n\n워크플로 전체에 `defaults: { run: { shell: bash } }`를 지정하는 방법도 있습니다. 다만 그러면 다른 스텝의 파이프라인 동작도 바뀌므로 별도로 점검해야 합니다."
      },
      {
        "id": "R2",
        "severity": "low",
        "title": "스냅샷 실패 시 원인을 알 수 있는 오류 메시지가 없습니다",
        "location": ".github/workflows/claude-code-review.yml:122",
        "detail": "`cp -R .github/scripts ...`가 실패하면 로그에는 `cp: cannot stat '.github/scripts'`만 남습니다. 이 스텝이 새로 생긴 실패 지점인데, 운영자가 \"워크플로 브랜치에 스크립트가 없다\"는 원인을 바로 알아보기 어렵습니다.\n\n같은 워크플로의 `Check Claude token` 스텝은 이미 `::error::`로 원인을 안내하고 있습니다. 이 스텝도 같은 방식을 따르면 일관됩니다.",
        "fix": "```bash\n          if [[ ! -d .github/scripts ]]; then\n            echo \"::error::.github/scripts가 없습니다. 워크플로가 실행된 브랜치(${GITHUB_REF})에 리뷰 스크립트가 있는지 확인하세요.\"\n            exit 1\n          fi\n          cp -R .github/scripts \"${RUNNER_TEMP}/review-scripts\"\n          echo \"SCRIPTS_DIR=${RUNNER_TEMP}/review-scripts\" >> \"$GITHUB_ENV\"\n```"
      },
      {
        "id": "R3",
        "severity": "low",
        "title": "주석의 보안 보장 범위가 실제보다 넓습니다",
        "location": ".github/workflows/claude-code-review.yml:120",
        "detail": "주석에는 \"PR 브랜치의 코드가 토큰과 함께 실행되지 않는다\"고 적혀 있습니다. 하지만 이 변경이 보장하는 것은 **리뷰 스크립트(`post_review.py`, 스키마)** 를 신뢰 브랜치에서 가져온다는 점까지입니다.\n\n`/review`일 때 다음 단계인 `anthropics/claude-code-action`은 PR 작업 트리에서 실행됩니다. 이때 PR 브랜치의 `CLAUDE.md`와 `.claude/` 설정을 OAuth 토큰·`GITHUB_TOKEN`과 함께 로드할 수 있습니다. 주석을 근거로 다른 스텝도 안전하다고 오해할 여지가 있습니다.",
        "fix": "주석의 범위를 정확히 좁히세요.\n\n```yaml\n        # 워크플로 파일과 같은 브랜치의 리뷰 스크립트(스키마·post_review.py)를 고정한다 (/review는 main, 자동 리뷰는 PR head).\n        # /review가 PR 브랜치로 체크아웃한 뒤에도 이 사본을 쓰므로 오래된 브랜치에서도 동작하고,\n        # 리뷰 스크립트만큼은 PR 브랜치 버전이 토큰과 함께 실행되지 않는다 (Claude 실행은 여전히 PR 작업 트리 기준)\n```"
      }
    ],
    "commits": [
      {
        "sha": "c7f68b4",
        "title": "fix(ci): /review가 PR 브랜치 대신 워크플로와 같은 브랜치의 리뷰 스크립트를 쓰도록 고정",
        "desc": "- 첫 체크아웃 직후 .github/scripts를 RUNNER_TEMP로 복사하고 이후 단계는 이 사본을 사용\n- main 머지 전에 딴 PR 브랜치에서도 /review가 동작하고, PR 브랜치 코드가 토큰과 함께 실행되지 않음\n- 스키마를 변수로 먼저 읽어 파일이 없으면 Claude 실행 전에 스텝이 실패하도록 함"
      }
    ]
  }
}
---

## 주요 변경사항

## 개요
`/review` 코멘트로 리뷰를 실행할 때, PR 브랜치로 체크아웃한 뒤 그 브랜치의 `.github/scripts`(스키마·`post_review.py`)를 쓰던 방식을 바꿨습니다. 이제 **워크플로 파일과 같은 브랜치의 스크립트 사본**을 씁니다. #7 머지 전에 만든 브랜치(#8)에서 `.github/scripts`가 없어 `--json-schema` 인자가 비고, 그 결과 Claude 실행이 실패한 문제를 고치려는 변경입니다.

## 파일별 변경
| 파일 | 변경 내용 |
|---|---|
| `.github/workflows/claude-code-review.yml` | ① 첫 `actions/checkout` 직후 `Snapshot review scripts` 스텝 추가: `.github/scripts`를 `${RUNNER_TEMP}/review-scripts`로 복사하고 `SCRIPTS_DIR`를 `GITHUB_ENV`에 등록<br>② `Prepare PR context`: 스키마를 `${SCRIPTS_DIR}/review_schema.json`에서 읽고, `echo` 안에서 바로 치환하지 않고 `SCHEMA` 변수에 먼저 담은 뒤 출력<br>③ `Build review payloads`: `python3 "${SCRIPTS_DIR}/post_review.py"`로 사본 실행 |

## 핵심 흐름
1. **체크아웃**: `pull_request` 이벤트는 PR head SHA를, `issue_comment` 이벤트는 기본 브랜치(main)를 체크아웃합니다.
2. **스크립트 스냅샷**: 이 시점의 `.github/scripts`를 `RUNNER_TEMP`로 복사합니다. 워크플로 정의와 같은 커밋의 스크립트가 고정됩니다.
3. **PR 체크아웃**: `/review`일 때만 `gh pr checkout`으로 작업 트리를 PR 브랜치로 바꿉니다.
4. **컨텍스트 준비**: diff·메타는 PR 작업 트리를 기준으로 만들고, 스키마는 스냅샷에서 읽습니다.
5. **Claude 리뷰 → payload 생성**: `post_review.py`는 스냅샷 경로에서 실행하고, 입출력 대상은 작업 트리의 `.review-context`입니다.

## 리뷰 요약

## 종합 판정: **Approve with Suggestions**

**근거**
- 이 PR이 고치려는 문제는 "오래된 브랜치에서 `/review` 실패"이고, 원인은 스크립트를 PR 작업 트리에서 찾던 것입니다. 원인을 정확히 짚었습니다.
- 스키마와 `post_review.py`를 같은 스냅샷에서 꺼내므로 둘의 버전도 항상 맞습니다.
- `post_review.py`는 표준 라이브러리만 쓰고 저장소 내부 모듈을 import하지 않습니다. 그래서 cwd가 PR 트리여도 PR 코드를 로드하지 않습니다.
- 다만 "스키마 읽기가 실패하면 바로 중단"한다는 두 번째 목표는 현재 셸 옵션에서는 실제로 보장되지 않습니다(인라인 코멘트 참고). 지금은 스냅샷 스텝의 `cp`가 먼저 실패해 주므로 당장 문제가 생기지는 않습니다. 그래서 머지를 막을 사안은 아니라고 판단했습니다.

## 팀이 정할 사항

### 1. 스키마 읽기 실패 감지를 확실히 할지 (머지 전 권장)
- **선택지 A**: 해당 줄에 `set -o pipefail`을 추가하거나 `[[ -n "$SCHEMA" ]]` 가드를 둔다.
- **선택지 B**: 워크플로 전체에 `defaults.run.shell: bash`를 지정해 모든 스텝에 `-eo pipefail`을 적용한다.
- **권장안**: 이번 PR에서는 A를 적용합니다(한두 줄 수정). B는 다른 스텝(`gh api ... | head -n1` 등)의 동작까지 바꿀 수 있으니 따로 점검한 뒤 후속 이슈로 다룹니다.

### 2. "PR 브랜치 코드가 토큰과 함께 실행되지 않는다"는 보안 주장의 범위 (후속 이슈)
- 이번 변경으로 **스크립트**는 신뢰 브랜치에서 실행됩니다. 하지만 `/review`의 Claude 실행 자체는 여전히 PR 작업 트리에서 이뤄집니다. 따라서 PR 브랜치의 `CLAUDE.md`, `.claude/` 설정(hooks 등)이 OAuth 토큰과 쓰기 `GITHUB_TOKEN`이 있는 환경에서 로드될 여지가 남아 있습니다.
- 같은 저장소의 PR만 허용하므로(포크 차단) 위험은 제한적입니다. 그래도 PR 설명과 주석의 표현은 실제 보장 범위보다 넓습니다.
- **선택지**: (a) 주석 표현을 "리뷰 스크립트는"으로 좁힌다. (b) Claude 실행 시 프로젝트 설정 로드를 막는다(예: `--setting-sources` 제한 등 액션이 지원하는 옵션 확인). (c) 지금 그대로 둔다.
- **권장안**: (a)는 이번 PR에서, (b)는 후속 이슈로 검토합니다.

### 3. 계약·스키마 합의
- CI 워크플로만 바뀌었고 `app/`의 API 스키마, 추천 단계 시그니처, `openapi.json`에는 영향이 없습니다. BE 합의는 필요하지 않습니다.
