---
title: Get started
description: Set up cpp-linter-action, the cpp-linter pre-commit hooks, the cpp-linter command or the clang tools, with the LLVM version you pin.
---

# Get started

cpp-linter runs `clang-format` and `clang-tidy` on pull requests, in pre-commit hooks and on the
command line. Every tool reads the `.clang-format` and `.clang-tidy` files in your repository.
Their default LLVM versions differ, so set the same version in each.

| Where the checks run | Tool |
| --- | --- |
| On every pull request | [cpp-linter-action](#on-every-pull-request) |
| Before every commit | [cpp-linter-hooks](#before-every-commit) |
| Locally or in other CI | [cpp-linter](#locally-or-in-other-ci) |
| Just the clang tools | [clang-tools and packages](#just-the-clang-tools) |

## On every pull request

[cpp-linter-action](https://cpp-linter.github.io/cpp-linter-action/) checks the C and C++ files a
pull request changes. Save this as `.github/workflows/cpp-linter.yml`:

```yaml title=".github/workflows/cpp-linter.yml"
name: cpp-linter
on: pull_request

jobs:
  cpp-linter:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      pull-requests: write
    steps:
      - uses: actions/checkout@v7
      - uses: cpp-linter/cpp-linter-action@v3
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
        with:
          version: '21'
          pr-review: true
```

- The action reads your `.clang-format` and `.clang-tidy` and checks only the lines the pull
  request changes. `version` takes an LLVM major from 12 to 23; leave it out for the newest.
- On pull requests it posts one comment and edits it on each push, writes a step summary and
  annotates the diff. `pr-review` posts the fixes as review suggestions. The comment and the review
  need `pull-requests: write`; `auto-fix` commits the fixes and needs `contents: write`.
- The step fails when a check fails. Set `strict: false` to let it pass and read the
  `checks-failed` output instead.
- Pull requests from forks get a read-only token: annotations still appear, but the comment and
  the review are not posted. The [PR comments from forks](https://cpp-linter.github.io/cpp-linter-action/examples/) recipe
  posts the comment from a second workflow. Draft pull requests get no review.

Coming from `@v2`? [Migrating to v3](https://cpp-linter.github.io/cpp-linter-action/migration/)
lists every default that changed.

The [action docs](https://cpp-linter.github.io/cpp-linter-action/) list every input, output and
permission. [Moving to cpp-linter](blog/posts/2026-09-12-moving-to-cpp-linter.md) shows a
workflow with clang-tidy reviews and a compilation database.

## Before every commit

[cpp-linter-hooks](https://github.com/cpp-linter/cpp-linter-hooks) are pre-commit hooks that
pip-install the clang-format and clang-tidy version you pin:

```yaml title=".pre-commit-config.yaml"
repos:
  - repo: https://github.com/cpp-linter/cpp-linter-hooks
    rev: v1.12.0
    hooks:
      - id: clang-format
        args: [--style=file, --version=21]
      - id: clang-tidy
        args: [--version=21]
```

Run `pre-commit install` once in each clone. `--version=21` installs the newest 21.x wheel;
clang-tidy wheels cover LLVM 13 to 23. The clang-tidy hook needs a
[`compile_commands.json`](compilation-database.md), which it looks for in `build/` and a few other
directories; leave it out if you only run clang-tidy in CI.
[Set up a clang-format pre-commit hook](blog/posts/2026-09-20-clang-format-pre-commit-hook.md)
walks through the whole setup.

## Locally or in other CI

[cpp-linter](https://cpp-linter.github.io/cpp-linter-rs/) is the command behind the action:

```bash
pip install cpp-linter
cpp-linter --version=21 --style=file --tidy-checks='' --strict
```

- It installs clang-format and clang-tidy 21 if they are missing, from PyPI or from the
  [static binaries](https://cpp-linter.github.io/clang-tools-static-binaries/).
- `--strict` exits 1 when a check fails. Without it, cpp-linter exits 0 and logs the counts.
- Locally it checks the lines `git diff` shows; `--diff-base` sets the commit to compare against.
  On GitHub, GitLab, Gitea and Forgejo it reads the pull request and can comment on it.
- It is also on npm (`@cpp-linter/cpp-linter`) and crates.io. [Other CI systems](other-ci.md)
  has job definitions for GitLab CI, Jenkins, Azure Pipelines and Bitbucket Pipelines.

Version 1, the Python package, stays available with `pip install 'cpp-linter<2'` and gets bug
fixes only.

## Just the clang tools

These install `clang-format`, `clang-tidy` and other LLVM tools without building LLVM. clang-tools,
the npm packages, asdf and the Homebrew tap use the same
[static binaries](https://cpp-linter.github.io/clang-tools-static-binaries/). Their
download page links every file, shows which versions LLVM, PyPI, conda-forge and Homebrew
have, and explains how to check a download.

<!-- markdownlint-disable-next-line MD033 -->
<div class="cl-stack" markdown>

| Package | LLVM | Runs on | Install |
| --- | --- | --- | --- |
| [clang-tools](https://cpp-linter.github.io/clang-tools-pip/) | 12 to 23 | Linux, macOS, Windows | `pip install clang-tools`, then `clang-tools install clang-format clang-tidy --version 21` |
| [npm packages](https://github.com/cpp-linter/clang-tools-npm) | 12 to 23 | Linux, macOS, Windows on x86-64 and ARM64 | `npm install --save-dev @cpp-linter/clang-format@21 @cpp-linter/clang-tidy@21`, then `npx clang-tidy` |
| [asdf plugin](https://github.com/cpp-linter/asdf-clang-tools) | 12 to 23 | wherever asdf runs | `asdf plugin add clang-format https://github.com/cpp-linter/asdf-clang-tools.git` |
| [Homebrew tap](https://github.com/cpp-linter/homebrew-tap) | 19 to 23 | macOS only | `brew install cpp-linter/tap/clang-format@21` |
| [Static binaries](https://cpp-linter.github.io/clang-tools-static-binaries/) | 12 to 23 | Linux, macOS, Windows on x86-64 and ARM64 | download one file from the download page |
| [Docker images](https://github.com/cpp-linter/clang-tools-docker) | 7 to 23 | Docker on x86-64 and ARM64 | `docker pull ghcr.io/cpp-linter/clang-tools:21` |

</div>

The static binaries include clang-format, clang-tidy, clang-query, clang-apply-replacements,
clang-include-cleaner and clangd (LLVM 18 and later), clang-scan-deps, llvm-cov, llvm-profdata
and llvm-symbolizer. The Docker images for LLVM 12 to 23 are built from these static binaries, with
clang's builtin headers and the C and C++ standard library headers; the images for 7 to 11 carry
Ubuntu's packages and are no longer rebuilt. The same images are on Docker Hub as
`xianpengshen/clang-tools`.

Single tools are also on PyPI as Python wheels: `clang-format` and `clang-tidy` (the wheels
cpp-linter-hooks installs), and from cpp-linter
[clang-include-cleaner](https://pypi.org/project/clang-include-cleaner/),
[clang-apply-replacements](https://pypi.org/project/clang-apply-replacements/),
[llvm-cov](https://pypi.org/project/llvm-cov/), [clangd-bin](https://pypi.org/project/clangd-bin/),
[ccache-bin](https://pypi.org/project/ccache-bin/) and
[include-what-you-use](https://pypi.org/project/include-what-you-use/).
[C and C++ tools, packaged](packages.md) lists every package, with the LLVM versions each one has.
