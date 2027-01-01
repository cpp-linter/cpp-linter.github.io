---
title: Compilation database
description: One command to get compile_commands.json from CMake, Meson, Ninja, Make, SCons or PlatformIO, so that clang-tidy knows how each file is compiled.
---

# Compilation database

clang-tidy compiles every file it checks, so it needs the include paths and flags your compiler
gets. Your build system writes them to `compile_commands.json`, the compilation database. Without
it, clang-tidy reports missing headers instead of problems in your code.

## Get one

<!-- markdownlint-disable-next-line MD033 -->
<div class="cl-stack" markdown>

| Build system | Command | Written to |
| --- | --- | --- |
| CMake | `cmake -S . -B build -DCMAKE_EXPORT_COMPILE_COMMANDS=ON` | `build/` |
| Meson | `meson setup builddir` | `builddir/` |
| Ninja | `ninja -t compdb > compile_commands.json` | project root |
| Make, Autotools | `bear -- make` | project root |
| SCons | `scons compile_commands.json` | project root |
| PlatformIO | `pio run -t compiledb` | project root |

</div>

- Only `bear -- make` compiles the project. The other commands write the file without building.
- CMake writes the file with its Makefile and Ninja generators only. With Visual Studio, add
  `-GNinja`.
- [Bear](https://github.com/rizsotto/Bear) records the compiler calls of a real build, so run
  `make clean` first: files that are not rebuilt are not recorded.
  `compiledb -n make`, from `pip install compiledb`, reads them from `make -n` without building.
- SCons needs two lines in `SConstruct`: `env.Tool('compilation_db')` and
  `env.CompilationDatabase()`.
- Bazel has no command of its own;
  [bazel-compile-commands](https://github.com/kiron1/bazel-compile-commands) writes one.

A few files without a build system need only a `compile_flags.txt` in the project root, with one
flag on each line, such as `-Iinclude`.

## Use it

| Tool | Setting |
| --- | --- |
| [cpp-linter-action](getting-started.md#on-every-pull-request) | `database: build` |
| [cpp-linter](getting-started.md#locally-or-in-other-ci) | `--database=build` |
| [cpp-linter-hooks](getting-started.md#before-every-commit) | none for `build/` and `builddir/`, else `--compile-commands=<dir>` |

Each setting takes the directory that holds the file.

## When a file is missing

The database lists the source files that your build compiles:

- **Headers** are not in it. clang-tidy checks a header with the flags of a source file that has a
  similar path.
- **Tests and optional parts** are missing when the build leaves them out. Turn them on when you
  configure, and clang-tidy stops reporting `file not found` for them.
- **New files** appear when you run the command again.
- **Generated headers** exist only after a build, so build once if clang-tidy cannot find one.
