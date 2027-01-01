# Issue queue

Ready-written issues that are posted automatically, so there are always issues for contributors to pick up.

The workflow `.github/workflows/issue-queue.yml` counts the **available** issues: open, labelled `good first issue` or `help wanted`, with nobody assigned and no comment from anyone but the maintainer. When fewer than 20 are available, it posts the next files from this folder, in file-name order, until there are 20 again.

## Add an issue

Add a Markdown file named with a number and a short topic, such as `120-my-topic.md`:

```markdown
---
title: The issue title
labels: good first issue, enhancement
---

The issue description, in Markdown.
```

- A file is posted only once: the workflow skips any file whose title is already used by an issue, open or closed. Posted files can stay here or be deleted.
- `labels` must be labels that exist in the repository.
- Files whose name starts with `_`, and this README, are never posted.

## Setup

The issues are posted with the `ISSUE_QUEUE_TOKEN` secret, so they show as opened by the token's owner. It needs a fine-grained personal access token with access to this repository only and the **Issues: Read and write** permission. Without it the workflow posts nothing and shows a warning in the Actions tab.

1. Create the token under **Settings** › **Developer settings** › **Fine-grained tokens** on GitHub.
2. In this repository, open **Settings** › **Secrets and variables** › **Actions** and save it as `ISSUE_QUEUE_TOKEN`.
3. Open **Actions** › **Issue queue** › **Run workflow** to test it.

When the token expires, replace the secret with a new one.
