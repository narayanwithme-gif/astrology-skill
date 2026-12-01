# Free Services Setup for astrology-skill
## Step-by-step configuration from free-for.dev services

---

### STEP 1: Add Coverage Tracking (Codecov — FREE for public repos)

**What it does:** Shows % of code covered by tests. Makes PRs trustworthy.

**Step A:** Install coverage tool into project (one-time):
```powershell
cd E:\AppData\CLAUDE WORKSPACE\astrology-skill
pip install coverage pytest-cov
```

**Step B:** Update `.github/workflows/ci.yml` — add coverage run + upload step:

Find the CI file at: `.github/workflows/ci.yml`

Replace its content with:
```yaml
name: CI
on: [push, pull_request]
jobs:
  test:
    strategy:
      matrix:
        os: [ubuntu-latest, windows-latest]
        python-version: ["3.11", "3.12", "3.13"]
    runs-on: ${{ matrix.os }}
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: "${{ matrix.python-version }}"
      - run: pip install -r requirements.txt reportlab pillow coverage
      - run: coverage run -m unittest discover -s tests -v
      - run: coverage xml
      - name: Upload coverage to Codecov
        if: matrix.os == 'ubuntu-latest' && matrix.python-version == '3.12'
        uses: codecov/codecov-action@v4
        with:
          token: ${{ secrets.CODECOV_TOKEN }}
  lint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: "3.12"
      - run: pip install ruff
      - run: ruff check .
```

**Step C:** Create `pyproject.toml` coverage config — add under existing `[tool.ruff]`:
```toml
[tool.coverage.run]
source = ["chart_engine"]
omit = ["tests/*"]

[tool.coverage.report]
show_missing = true
fail_under = 80
```

**Step D:** Get Codecov token (takes 2 minutes):
1. Go to https://app.codecov.com/github/<your-github-username>/astrology-skill
2. Click "Set Up Repository"
3. Copy the "Upload Token" (starts with `ghp_...`)
4. In GitHub: go to repo → Settings → Secrets and variables → Actions → New repository secret
5. Name: `CODECOV_TOKEN`, Value: paste your token, Save

---

### STEP 2: Add Dependency Review (Dependabot — FREE, built into GitHub)

**What it does:** Automatically opens PRs when packages have security fixes.

**Step A:** Create directory (if not exists):
```powershell
mkdir E:\AppData\CLAUDE WORKSPACE\astrology-skill\.github
```

**Step B:** Create file `E:\AppData\CLAUDE WORKSPACE\astrology-skill\.github\dependabot.yml`:
```yaml
version: 2
updates:
  # Python packages
  - package-ecosystem: "pip"
    directory: "/"
    schedule:
      interval: "weekly"
      day: "monday"
    open-pull-requests-limit: 10
    reviewers:
      - "narayanwithme-gif"
    labels:
      - "dependencies"

  # GitHub Actions
  - package-ecosystem: "github-actions"
    directory: "/"
    schedule:
      interval: "weekly"
    labels:
      - "ci"
      - "dependencies"
```

That's all. GitHub will now create PRs every Monday.

---

### STEP 3: Enable Secret Scanning (FREE, GitHub native)

**What it does:** Detects accidentally committed API keys, tokens, passwords.

**Steps (GitHub UI only, no code):**
1. Go to your repo: https://github.com/narayanwithme-gif/astrology-skill
2. Click **Settings** tab
3. Click **Code security and analysis** (left sidebar)
4. Under "Secret scanning", click **Configure** next to "Secret scanning"
5. Toggle **"Enable secret scanning"** to ON
6. Also enable **"Push protection"** to block commits containing secrets

---

### STEP 4: Enable GitHub Pages (FREE)

**What it does:** Hosts a docs site at https://narayanwithme-gif.github.io/astrology-skill

**Steps (two options — pick one):**

**Option A — Auto from README (easiest):**
1. Repo Settings → Pages (left sidebar)
2. Source: **Deploy from a branch**
3. Branch: `main` / Folder: `/docs`
4. Save

Then add a `docs/index.md`:
```markdown
---
layout: default
title: Astrology Skill Docs
---

# Hermes Astrology

A Hermes skill and local calculator for Western astrology and Jyotisha.

[View on GitHub](https://github.com/narayanwithme-gif/astrology-skill)
```

**Option B — Static site generator (better long-term):**
Use [MkDocs](https://squidfunk.github.io/mkdocs-material/) — add later when ready.

Pages URL will be: https://narayanwithme-gif.github.io/astrology-skill/

---

### STEP 5: Add CodeQL Security Scanning (FREE, GitHub native)

**What it does:** Analyzes Python code for vulnerabilities automatically.

Create `E:\AppData\CLAUDE WORKSPACE\astrology-skill\.github\workflows\security.yml`:
```yaml
name: Security Scan
on:
  push:
    branches: [main]
  pull_request:
    branches: [main]
  schedule:
    - cron: "0 6 * * 1"  # every Monday 6am UTC

permissions:
  contents: read
  security-events: write

jobs:
  scan:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: github/codeql-action/init@v3
        with:
          languages: python
      - uses: github/codeql-action/autobuild@v3
      - uses: github/codeql-action/analyze@v3
        with:
          category: "/language:python"
```

Results appear at: repo → Settings → Code security and analysis

---

## Summary Checklist

| Service | Status | URL after setup |
|---------|--------|----------------|
| Tests (CI) | ✅ Already running | — |
| Coverage (Codecov) | ⬜ Do Steps 1A–1D | app.codecov.io/github/... |
| Deps (Dependabot) | ⬜ Do Step 2 | PRs auto-created weekly |
| Secret Scanning | ⬜ Do Step 3 | repo Settings → Code security |
| Pages (docs) | ⬜ Do Step 4 | narayanwithme-gif.github.io/astrology-skill |
| CodeQL | ⬜ Do Step 5 | repo Settings → Code security |
