# mailspring-github

Two small plugins that make [Mailspring](https://getmailspring.com) better for
reading GitHub notification emails.

| Plugin | What it does |
|---|---|
| [`github-state-icons`](plugins/github-state-icons) | Shows an icon in the thread list for GitHub pull request and issue emails: merged, closed, open, or closed as not planned. Looks the state up on the GitHub API. |
| [`message-view-on-github-latest`](plugins/message-view-on-github-latest) | A toolbar button (and the `github:open-latest` command) that opens the link from the **newest** message in a thread. Mailspring's built-in "View on GitHub" opens the oldest. |

![Thread list with status icons: merged, open, closed and not-planned](docs/thread-list.png)

Tested on Mailspring 2.0.0-rc1 on macOS. Not tested on Windows or Linux.

## github-state-icons

- Reads the repo and number from the subject (`[owner/repo] Title (PR #123)` or `(Issue #123)`), so it does not need message bodies.
- Gets a token by running `gh auth token` once at startup and keeps it in memory only. Without the `gh` CLI it uses an optional `github-state-icons.token` value in `config.json`, and without a token it makes unauthenticated calls (60 an hour; no private repos).
- Caching: merged is cached forever. Everything else is cached across restarts, shown immediately on launch, and re-checked in the background at most every 10 minutes.
- A **GitHub** tab in Preferences toggles icons for open PRs and open issues (both on by default) and clears the cache.

Icons: PR merged (purple), PR closed (red), PR open (green), issue open (green), issue closed (purple check), issue not planned (gray slash).

## message-view-on-github-latest

Adapted from Mailspring's built-in `message-view-on-github`. Disable the built-in so there is one button, and bind a key:

```json
{ "github:open-latest": "mod+g" }
```

Put that in `keymap.json` (see below).

## Install

Either use Mailspring's own installer: download or clone this repo, choose **Developer → Install a Plugin...**, and select a plugin folder (for example `plugins/github-state-icons`). Or install by hand:

1. Quit Mailspring.
2. Copy (or symlink) the plugin folders you want into Mailspring's packages folder:
   - macOS: `~/Library/Application Support/Mailspring/packages/`
   - Linux: `~/.config/Mailspring/packages/`
   - Windows: `%APPDATA%\Mailspring\packages\`
3. For `message-view-on-github-latest`, add `"message-view-on-github"` to `core.disabledPackages` in `config.json` (edit it only while Mailspring is closed; Mailspring rewrites that file on exit), and add the key binding to `keymap.json` in the same folder as `config.json`.
4. Start Mailspring.

To remove a plugin, delete its folder.

## Notes for plugin authors

User plugins cannot `require('react')`. Take `React` from `mailspring-exports`, or the plugin silently fails to activate. Run Mailspring with `--enable-logging=stderr` to see activation errors.

## Related

[mailspring-thunderbird-keys](https://github.com/RayBB/mailspring-thunderbird-keys): a `keymap.json` that makes Mailspring's keyboard shortcuts follow Thunderbird's defaults, including a working `m` read/unread toggle.

## License

Each plugin has its own license:

- [`github-state-icons`](plugins/github-state-icons/LICENSE): MIT. Icons are based on [Octicons](https://github.com/primer/octicons) (MIT); see its `NOTICE`.
- [`message-view-on-github-latest`](plugins/message-view-on-github-latest/LICENSE): GPL-3.0, because it is derived from Mailspring's GPL-3.0 `message-view-on-github` plugin.
