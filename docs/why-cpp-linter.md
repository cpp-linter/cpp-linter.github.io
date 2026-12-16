---
title: Why cpp-linter?
description: How cpp-linter compares with other clang-format and clang-tidy GitHub Actions and pre-commit hooks, and how to migrate.
---

# Why cpp-linter?

There are several ways to run `clang-format` and `clang-tidy` on a pull request. Most of them run
one tool in one place, each with its own way of choosing the clang version. cpp-linter runs both
tools in pre-commit hooks, on the pull request and in other CI. Set the same LLVM version in each
and they all run the same major release.

## What does cpp-linter-action do?

cpp-linter-action runs `clang-format` and `clang-tidy` in one step. Annotations in the diff view
are on by default (`file-annotations`); GitHub shows up to 10 warnings per step. On pull requests
it also posts one comment that is edited on each push (`thread-comments`) and writes the job step
summary (`step-summary`). `pr-review: true` adds a pull request review with the clang-format and
clang-tidy fixes as suggestions, and `sarif-file` writes the clang-tidy findings for GitHub code
scanning. The step fails when a check fails, unless you set `strict: false`.

Reviews and the comment need `GITHUB_TOKEN` with `pull-requests: write`. Pull requests from forks
get a read-only token: annotations still work, reviews and the comment are not posted. The
[PR comments from forks](https://cpp-linter.github.io/cpp-linter-action/examples/) recipe posts the comment from a
second workflow. `auto-fix: true` with `contents: write` commits the clang-format and clang-tidy
fixes to the branch of a pull request from the same repository.

Only the lines a pull request changes are checked (`lines-changed-only`), so clang-tidy findings
outside them are dropped. That is how a strict `.clang-tidy` becomes usable on a code base that has
never run it. Set `lines-changed-only: false` and `files-changed-only: false` to check every file.

The `version` input picks the clang tools: an LLVM major version from 12 to 23, a version
requirement such as `>=17, <20`, `latest` (the default), a path to tools you installed yourself,
or an empty string for whatever the runner already has. The
[input reference](https://cpp-linter.github.io/cpp-linter-action/inputs-outputs/#version) has the
details. The action installs the tools itself, from the runner's package manager, PyPI or the
[static binaries](https://cpp-linter.github.io/clang-tools-static-binaries/), so there is no Docker
image to build before the first result.

The same tools run outside the action too. The pre-commit hooks in
[cpp-linter-hooks](https://github.com/cpp-linter/cpp-linter-hooks) take the same version number
(the clang-tidy hook covers LLVM 13 to 23). The [cpp-linter](https://pypi.org/project/cpp-linter/)
CLI runs from a script or another CI system, installs the clang tools it needs, and posts to
GitHub, GitLab, Gitea and Forgejo. On a laptop, `clang-tools` installs the binaries.

## Which clang-format or clang-tidy action should I use?

Checked on 2026-12-11 against each project's current README, `action.yml` and source. Follow the
header links to verify a cell. ✓ yes · ✗ no · — not applicable.

<!-- markdownlint-disable MD013 MD033 -->

<div class="compare" markdown>

| | [cpp-linter-action](https://github.com/cpp-linter/cpp-linter-action) | [jidicula/<br>clang-format-action](https://github.com/jidicula/clang-format-action) | [DoozyX/<br>clang-format-lint-action](https://github.com/DoozyX/clang-format-lint-action) | [ZedThree/<br>clang-tidy-review](https://github.com/ZedThree/clang-tidy-review) | [platisd/<br>clang-tidy-pr-comments](https://github.com/platisd/clang-tidy-pr-comments) | [JacobDomagala/<br>StaticAnalysis](https://github.com/JacobDomagala/StaticAnalysis) | [pre-commit/<br>mirrors-clang-format](https://github.com/pre-commit/mirrors-clang-format) |
| --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Runs clang-format | ✓ check, or fix with `auto-fix` | ✓ check only | ✓ check or fix | ✗ | ✗ | ✗ | ✓ fix |
| Runs clang-tidy | ✓ | ✗ | ✗ | ✓ | ✗ (reads your `-export-fixes` YAML) | ✓ plus cppcheck | ✗ |
| PR review with suggested fixes | ✓ | ✗ | ✗ | ✓ | ✓ | ✗ | — |
| File annotations | ✓ (10 per step) | ✗ | ✗ | ✓ instead of the review (10 max) | ✗ | ✗ | — |
| Thread comment, updated per push | ✓ | ✗ | ✗ | LGTM only | ✗ | ✓ | — |
| Job step summary | ✓ | on failure | ✗ | timings only | ✗ | ✗ | — |
| Reviews or comments on fork PRs | comment via [`workflow_run`](https://cpp-linter.github.io/cpp-linter-action/examples/), no review | — | — | ✓ split workflow | ✓ `workflow_run` | ✓ `pull_request_target` | — |
| Only changed files / lines | ✓ both | ✗ | ✗ | ✓ diff | changed lines only | ✓ lines | staged files |
| Choose the LLVM version | [12–23, a range, a path, or the runner's](https://cpp-linter.github.io/cpp-linter-action/inputs-outputs/#version) | 3–23, 24 snapshot | 5–20 | 14, 17–21 | — | ✗ | via `rev` |
| Installs the tools itself | ✓ | Docker run | Docker | Docker (2–3 min build) | ✗ | Docker | ✓ wheel |
| Runners | Linux, macOS, Windows | Linux (Docker) | Linux (Docker) | Linux (Docker) | Linux | Linux (Docker) | — |
| Compilation database input | ✓ `database` | — | — | ✓ `build_dir` | — | ✓ | — |
| pre-commit hook from the same project | ✓ cpp-linter-hooks | ✗ | ✗ | ✗ | ✗ | ✗ | is one |

</div>

<!-- markdownlint-enable MD013 MD033 -->

The table is there to help people pick a tool. If you maintain one of these projects and a cell is
out of date, [open an issue](https://github.com/cpp-linter/cpp-linter.github.io/issues/new) or
edit this page and we will correct it.

[reviewdog](https://github.com/reviewdog/reviewdog) is not in the table because it is a reporting
framework rather than a linter: it has no built-in clang-format or clang-tidy support and needs a
wrapper plus an error-format definition. It is a good choice when you already run many linters
through it.

## When is another tool the better fit?

If all you want is a red check when formatting is off, jidicula/clang-format-action is a single
step with no required inputs. cpp-linter-action does the same with `tidy-checks: '-*'` (see
below), but it also comments on the pull request. If you already run clang-tidy in
your own build job and only want its YAML turned into review comments,
platisd/clang-tidy-pr-comments does exactly that step, and nothing else.

cpp-linter does not run cppcheck; JacobDomagala/StaticAnalysis runs it next to clang-tidy. If most
pull requests come from forks, clang-tidy-review's split workflow or clang-tidy-pr-comments'
`workflow_run` recipe can post reviews on them; cpp-linter-action's
[recipe](https://cpp-linter.github.io/cpp-linter-action/examples/) posts the comment, not a review. If
you lint many languages through one framework, reviewdog or MegaLinter fit better; neither ships
clang-tidy support, and MegaLinter's C/C++ linters are clang-format, cpplint and cppcheck.

## How do I migrate?

### From jidicula/clang-format-action

```yaml title="Before"
- uses: jidicula/clang-format-action@v4.18.0
  with:
    clang-format-version: '21'
    check-path: 'src'
```

```yaml title="After"
- uses: cpp-linter/cpp-linter-action@v3
  env:
    GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
  with:
    version: '21'
    tidy-checks: '-*'      # keep it format-only for now
    ignore: '|!src'        # check only src/, like check-path
```

`check-path` scanned all of `src` on every run; cpp-linter checks only the lines the pull request
changes. Set `lines-changed-only: false` and `files-changed-only: false` to check every file the
`ignore` filter lets through. When you are ready for clang-tidy, remove the `tidy-checks` line so
your `.clang-tidy` applies. `pr-review: true` turns findings into review suggestions and needs
`pull-requests: write`.

### From ZedThree/clang-tidy-review

```yaml title="Before"
- uses: ZedThree/clang-tidy-review@v0.23.1
  with:
    clang_tidy_version: '21'
    build_dir: build
    config_file: .clang-tidy
```

```yaml title="After"
- uses: cpp-linter/cpp-linter-action@v3
  env:
    GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
  with:
    version: '21'
    database: build        # directory holding compile_commands.json
    style: ''              # skip clang-format, or leave out to use .clang-format
    pr-review: true
    passive-reviews: true  # comment, don't request changes
```

The review comes from the same step, without waiting for a Docker image to build, and a new one
is posted on each push. Keep `pull-requests: write` on the job. Pull requests from forks get no
review; the [PR comments from forks](https://cpp-linter.github.io/cpp-linter-action/examples/) recipe posts the
comment instead. If you need review suggestions on fork pull requests, stay with the split workflow.

### From pre-commit/mirrors-clang-format

```yaml title="Before"
- repo: https://github.com/pre-commit/mirrors-clang-format
  rev: v21.1.0
  hooks:
    - id: clang-format
```

```yaml title="After"
- repo: https://github.com/cpp-linter/cpp-linter-hooks
  rev: v1.10.0
  hooks:
    - id: clang-format
      args: [--style=file, --version=21]
    - id: clang-tidy
      args: [--version=21]
```

`--version=21` installs the newest 21.x wheel on PyPI whatever the hooks `rev` is; write
`--version=21.1.0` to keep exactly what the mirror pinned. The `clang-tidy` hook is optional; it
auto-detects `compile_commands.json` in common build directories. The clang-format hook only runs
on C and C++ files, so keep the mirror if you also format CUDA, Objective-C, proto, Java or JSON.

## Next steps

- [Getting started](getting-started.md) lists every integration and how to install the tools.
- [Who uses cpp-linter](showcase.md) lists open-source projects that run it.
- The [cpp-linter-action docs](https://cpp-linter.github.io/cpp-linter-action/) describe every
  input, output and permission.
