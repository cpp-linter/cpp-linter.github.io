---
title: Other CI systems
description: Run clang-format and clang-tidy on the files a branch changes in GitLab CI, Jenkins, Azure Pipelines and Bitbucket Pipelines, with the cpp-linter command.
---

# Other CI systems

[cpp-linter-action](getting-started.md#on-every-pull-request) is for GitHub Actions. On any other
CI system, run the `cpp-linter` command: it reads `git diff`, checks the C and C++ files your
branch changes with the LLVM version you pin, and writes a report.

What you get outside GitHub:

- The findings in the job log, and a Markdown report in `cpp-linter.md` that the job keeps.
- A failed job when there are findings.
- On GitLab, a comment on the merge request (see [GitLab CI](#gitlab-ci)). cpp-linter also
  comments on pull requests in Gitea and Forgejo Actions; see
  [Supported git servers](https://cpp-linter.github.io/cpp-linter-rs/git-servers/).

## The script

Save this as `ci/cpp-linter.sh`. It is the same for Jenkins, Azure Pipelines and Bitbucket
Pipelines; only the job definition around it differs.

```bash title="ci/cpp-linter.sh"
#!/usr/bin/env bash
# Checks the lines this branch changes with clang-format and clang-tidy.
# Usage: ci/cpp-linter.sh <target branch>
set -euo pipefail

target="$1"

python3 -m venv .venv
. .venv/bin/activate
pip install --quiet cpp-linter

git fetch --quiet origin "+refs/heads/$target:refs/remotes/origin/$target"
base="$(git merge-base "origin/$target" HEAD)"

cpp-linter --version=21 --style=file --tidy-checks='' \
  --diff-base="$base" --summary-output-file=cpp-linter.md --strict
```

- The script needs Python 3.10 or later, git and a full clone: `git merge-base` cannot find the
  point where your branch started in a shallow clone. Each job below turns shallow cloning off.
- cpp-linter installs clang-format and clang-tidy 21 if they are missing: with the system package
  manager when it can, otherwise from PyPI or the
  [static binaries](https://cpp-linter.github.io/clang-tools-static-binaries/).
  `--no-mod-sys` skips the package manager.
- `--style=file` and `--tidy-checks=''` use your `.clang-format` and `.clang-tidy`.
- Only the lines the branch adds or changes are reported. Add
  `--lines-changed-only=false --files-changed-only=true` to check the whole of each changed file.
- clang-tidy needs a [`compile_commands.json`](compilation-database.md) to find your include
  paths and flags. Build it before the script runs and add `--database=build` (the directory that
  holds it).
- `--strict` makes cpp-linter exit with 1 when a check fails, which fails the job.

Run it on your machine first, from a branch of your repository:

```bash
bash ci/cpp-linter.sh main
```

## GitLab CI

On GitLab, cpp-linter reads the merge request through GitLab's API, posts one comment on it and
writes a Code Quality report that GitLab shows in the merge request. Store an access token as a
masked CI/CD variable named `GITLAB_TOKEN`;
[cpp-linter on GitLab](https://cpp-linter.github.io/cpp-linter-rs/git-servers/#gitlab) lists the
scopes it needs and adds review suggestions.

```yaml title=".gitlab-ci.yml"
cpp-linter:
  image: python:3.13
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
  script:
    - pip install --quiet cpp-linter
    - >-
      cpp-linter --version=21 --style=file --tidy-checks=''
      --thread-comments=update --file-annotations=false
      --code-quality-file=gl-code-quality.json --strict
  artifacts:
    when: always
    reports:
      codequality: gl-code-quality.json
```

## Jenkins

For a multibranch pipeline, where Jenkins sets `CHANGE_TARGET` on pull request builds:

```groovy title="Jenkinsfile"
pipeline {
  agent { docker { image 'python:3.13' } }
  stages {
    stage('cpp-linter') {
      when { changeRequest() }
      steps {
        sh 'bash ci/cpp-linter.sh "$CHANGE_TARGET"'
      }
    }
  }
  post {
    always {
      archiveArtifacts artifacts: 'cpp-linter.md', allowEmptyArchive: true
    }
  }
}
```

## Azure Pipelines

```yaml title="azure-pipelines.yml"
pr:
  - main

pool:
  vmImage: ubuntu-latest

steps:
  - checkout: self
    fetchDepth: 0
  - task: UsePythonVersion@0
    inputs:
      versionSpec: '3.13'
  - script: bash ci/cpp-linter.sh "$(System.PullRequest.targetBranchName)"
    displayName: cpp-linter
    condition: eq(variables['Build.Reason'], 'PullRequest')
  - publish: cpp-linter.md
    artifact: cpp-linter
    condition: and(always(), eq(variables['Build.Reason'], 'PullRequest'))
```

The `pr` trigger works for repositories on GitHub and Bitbucket Cloud. For a repository in Azure
Repos, start the pipeline from a branch policy's build validation instead.

## Bitbucket Pipelines

```yaml title="bitbucket-pipelines.yml"
image: python:3.13

clone:
  depth: full

pipelines:
  pull-requests:
    '**':
      - step:
          name: cpp-linter
          script:
            - bash ci/cpp-linter.sh "$BITBUCKET_PR_DESTINATION_BRANCH"
          artifacts:
            - cpp-linter.md
```

## What was tested

The script was run as written, on Linux, with cpp-linter 2.0.0 and LLVM 21: it fails on a branch
with findings and passes on a clean one. The job definitions use each system's documented
variables, and the GitLab job follows cpp-linter's GitLab guide, but they were not run on those
systems. If one does not work for you,
[open an issue](https://github.com/cpp-linter/cpp-linter.github.io/issues).

## Only clang-format, without Python

The [Docker images](https://github.com/cpp-linter/clang-tools-docker) hold the clang tools and
nothing else to install. This GitLab job checks the formatting of every source file under `src`:

```yaml title=".gitlab-ci.yml"
clang-format:
  image: ghcr.io/cpp-linter/clang-tools:21
  script:
    - find src -name '*.cpp' -o -name '*.h' | xargs -r clang-format --dry-run --Werror
```
