# skq-snippet

数学公式的快捷词规则，供多个编辑器共用。同一个词在每个编辑器里展开成同样的公式。

Math shortcuts shared by several editors, so that a trigger expands to the same formula everywhere.

| 路径 / Path | 内容 / Content |
| --- | --- |
| `rules/latex.snippets` | LaTeX 规则 / LaTeX rules |
| `rules/typst.snippets` | Typst 规则 / Typst rules |
| `tests/cases.json` | 输入与结果的对照，`\t` 是 Tab / Typed keys and their result, `\t` is Tab |
| `tests/check.cjs` | 用引擎核对上面的用例 / Replays the cases in an engine |
| `UltiSnips/` `plugin/` `autoload/` `pythonx/` | 原来的 Vim 插件，没有改动 / The original Vim plugin, unchanged |

## 规则写法 / Format

每条规则写成 [UltiSnips](https://github.com/SirVer/ultisnips) 的块，不含代码。

Rules are UltiSnips blocks without code:

```text
context "math()"
snippet pmat "" iA
\begin{pmatrix} $1 \end{pmatrix}$0
endsnippet
```

| 写法 / Syntax | 含义 | Meaning |
| --- | --- | --- |
| `A` | 打完就展开。不写则按 Tab | Expands at once. Without it, press Tab |
| `i` / `w` / `b` | 前面可以紧挨字母 / 不能是字母或数字 / 只在行首 | May follow a letter / may not follow a letter or digit / line start only |
| `r` | 触发词是正则 | The trigger is a pattern |
| `context "math()"` | 只在公式里生效 | Only in math |
| `priority 10` | 之后的规则优先级更高 | Raises the rules that follow |
| `$1` `$2` `$0` | Tab 依次到达，`$0` 最后 | Places Tab visits, `$0` last |
| `${1:n}` | 带默认值，其他 `$1` 跟着改 | Default text, mirrored by every other `$1` |
| `${VISUAL}` | 放选中的文字 | The selected text |
| `` `!p snip.rv = match.group(1)` `` | 正则第一个括号里的内容。只按文字识别，不运行 Python | The first capture. Recognized as text, never run as Python |

替换内容里 `\\`、`\{`、`\$` 分别输出 `\`、`{`、`$`。其他反斜杠原样输出。

In an expansion, `\\`, `\{` and `\$` produce `\`, `{` and `$`. Other backslashes stay as they are.

简单的规则可以写成一行：触发词、空格、替换内容。它只在公式里生效，打完就展开，Tab 从 `$0` 开始，编号最大的是最后一处。以 `re:` 开头的是正则，`[[0]]` 代表第一个括号。这种写法 Vim 读不了。

Simple rules fit on one line: trigger, space, expansion. They work in math, expand at once, and Tab starts at `$0` with the highest number last. `re:` starts a pattern and `[[0]]` is its first capture. Vim cannot read this short form.

```text
ff \frac{$0}{$1}$2
re:([0-9])rt \sqrt[[[0]]]{$0}$1
```

**行尾的空格是替换内容的一部分**，编辑时不要让编辑器自动删掉。

**Trailing spaces belong to the expansion.** Do not let your editor strip them.

## 上游约定 / Upstream

这里是所有公式替换规则的上游，其他项目都以它为准：

- 新增、修改或删除默认规则，先改这里，再同步到各项目。不要在下游项目里直接改默认规则。
- 下游打包时带上某个固定提交的 `rules/`，并记下提交编号，运行时不联网下载。这样改错一条规则不会立刻影响所有人。
- 下游用 `tests/cases.json` 核对自己的引擎。改变某条规则的结果时，一并更新用例。
- 用户自己的规则留在各编辑器的设置里，优先于这里的规则。

This repository is the upstream for all math shortcuts. Other projects follow it:

- Add, change or remove default rules here first, then sync them. Do not edit the defaults in a downstream project.
- Bundle `rules/` from a fixed commit, record that commit, and do not download rules at run time. One wrong rule then cannot reach everyone at once.
- Check your engine against `tests/cases.json`. Update the cases when a rule changes its result.
- Users' own rules stay in the settings of each editor and take precedence.

| 下游 / Downstream | 同步方式 / Sync |
| --- | --- |
| [Mathdown](https://github.com/skq1998/zotero-md-annotations) (Zotero) | `python3 -B update_rules.py <skq-snippet>` |

改规则后，用 [Mathdown](https://github.com/skq1998/zotero-md-annotations) 的引擎核对：

After changing a rule, check it with the engine of Mathdown:

```bash
node tests/check.cjs ../zotero-md-annotations/lib/latex-suite.js
```

## 来源 / Sources

- Mathdown 的默认规则 / The defaults of Mathdown.
- [Gilles Castel 的规则](https://github.com/gillescastel/latex-snippets)，MIT，见 `rules/LICENSE-castel` / MIT, see `rules/LICENSE-castel`.
- 本仓库原有的 Vim 规则，来自 [sillybun/zyt-snippet](https://github.com/sillybun/zyt-snippet)。只取了触发词和含义，按上面的写法重写，没有复制 Python 代码 / The Vim rules of this repository, from zyt-snippet. Triggers and meanings were kept and rewritten in the format above, without the Python code.

## Vim

### LaTeX snippet depends on vimtex
The LaTeX snippet use [vimtex](https://github.com/lervag/vimtex) to tell whether the current consor is in a math environment so you need to install it first.

### helper function
We make helper functions available to multiple snippet files by defining helper functions in a file `pythonx/snippet_helpers.py`.
Note that Vim will load the `snippet_helpers.py` one time only. That means that any changes you make to the helper functions in `snippet_helpers.py` won’t be seen by your snippet files until you reboot Vim.
See [here](http://vimcasts.org/episodes/ultisnips-python-interpolation/) and `:help UltiSnips-globals` for more infomation.

### Development

1. Snippets for math expressions that can be commonly used in markdown and LaTeX are collected into one place `Ultisnips/mathtex.snippets`. Any snippet in this file can be used and will be triggered in markdown and LaTeX files. `tex.snippets` and `markdown.snippets` are for snippets that only works for that filetype.
