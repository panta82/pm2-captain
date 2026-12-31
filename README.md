# PM2 Captain

See your [PM2](https://pm2.keymetrics.io/) apps in a web interface like this:

https://github.com/user-attachments/assets/b92df2ab-5e63-4cfb-b746-7e03f4800092

## Quick start

Instant satisfaction:

```bash
npx pm2-captain
```

or install with:

```bash
npm install -g pm2-captain
pm2-captain
```

or download one of the desktop app builds from:

#### [GitHub releases page](https://github.com/panta82/pm2-captain/releases/latest).

## What is it?

The equivalent of:

- `pm2 status`
- `pm2 logs`
- `pm2 info <id>`
- `pm2 env <id>`

in a web UI.

### Features

- Sortable and filterable process list, grouped by daemon and PM2 namespace, with the option to hide stopped processes
- Info, environment, and logs for each process
- Multiple PM2 daemons, local and remote (via SSH)
- Start/stop/restart multiple apps at once
- Filter or highlight logs, pause, download
- Keyboard shortcuts, shown on screen while Ctrl is held, and find in page in the desktop app

## Desktop builds

Pick your build from the [releases page](https://github.com/panta82/pm2-captain/releases):

| Your system                   | Download                                   | Install                                 |
| ----------------------------- | ------------------------------------------ | --------------------------------------- |
| Debian or Ubuntu, x64         | `pm2-captain-desktop_<version>_amd64.deb`  | Open with your package manager.         |
| Fedora, RHEL or openSUSE, x64 | `pm2-captain-desktop-<version>.x86_64.rpm` | Open with your package manager.         |
| Other Linux, x64              | `PM2-Captain-x86_64.AppImage`              | Make the file executable, then open it. |
| macOS, Apple Silicon          | `PM2-Captain-<version>-arm64.dmg`          | Drag PM2 Captain into Applications.     |
| macOS, Intel                  | `PM2-Captain-<version>-x64.dmg`            | Drag PM2 Captain into Applications.     |

For AppImage-s, we recommend using the [AppImageLauncher](https://github.com/TheAssassin/AppImageLauncher). Otherwise, make the AppImage executable with:

```bash
chmod +x PM2-Captain-x86_64.AppImage
```

Desktop app logs are in these folders by default:

- Linux: `~/.config/PM2 Captain/logs`, or `$XDG_CONFIG_HOME/PM2 Captain/logs` when set.

## CLI options

| Command-line option   | Environment variable       | Default | Description                                                                                      |
| --------------------- | -------------------------- | ------- | ------------------------------------------------------------------------------------------------ |
| `-p, --port <number>` | `PM2_CAPTAIN_PORT`         | `3212`  | HTTP port on `127.0.0.1`. In fake mode the default is `3213`.                                    |
| `--pm2-home <path>`   | —                          | —       | Add the PM2 home at this path. With `ssh`, the path is on the remote server.                     |
| `--open`              | —                          | Off     | Always open a browser tab, even when a restart could reuse the one already open.                 |
| `--no-open`           | `PM2_CAPTAIN_NO_OPEN=true` | Off     | Do not open a browser automatically.                                                             |
| `--no-auth`           | `PM2_CAPTAIN_NO_AUTH=true` | Off     | Disable Captain's launch-token session. Use only behind an authenticated proxy.                  |
| `--fake [scenario]`   | `PM2_CAPTAIN_FAKE`         | Off     | Show simulated PM2 daemons instead of real ones. See [Fake mode](docs/development.md#fake-mode). |
| `-h, --help`          | —                          | —       | Print CLI help and exit. `ssh --help` and `fake --help` describe the subcommands.                |
|                       | `DEBUG=true`               | Off     | Enable diagnostic service and request logs.                                                      |

The `ssh <ssh arguments>` subcommand adds a remote PM2 daemon to Captain. You can also do this from the UI.

Remote daemons require a local `ssh` executable, OpenSSH stream-local forwarding, and an enabled SFTP subsystem on the server.

`PM2_HOME` is a hint for initial daemon detection. Once a daemon list is saved, use `--pm2-home` or the UI to add another daemon.

## Config

The app keeps its config file in `~/.config/pm2-captain/daemons.json` (or `$XDG_CONFIG_HOME/pm2-captain/daemons.json` when set).

The configured daemons are shared between the desktop app and any npm `pm2-captain` instances or services. The instances will sync the changes between themselves.

## Keyboard shortcuts

Hold `Ctrl` (`⌘` on a Mac) to see the shortcuts on the screen. Press `?` for the full list.|

To change the keys, create `~/.config/pm2-captain/keybindings.json` (or `$XDG_CONFIG_HOME/pm2-captain/keybindings.json`):

```json
{
  "bindings": {
    "tab.logs": "Alt+L",
    "find": ["Mod+F", "/"],
    "daemon.picker": null
  }
}
```

This example changes the log tab shortcut, adds two shortcuts for "find", and removes the shortcut for focusing the daemon tree. You can find available action names in the help screen (`?`). Supported modifiers: `Mod` (Ctrl or ⌘), `Alt`, `Shift`, `Meta`.

## Service setup

You can setup PM2 captain as a permanent service on your server.

Read [this guide](docs/service_setup.md) for details.

## Development

Read [development.md](docs/development.md) for more details.

## Version history

#### `2.13.1` (2026-12-31)

- Text search now overrides the permanent activity filter so hidden processes and daemons still show up in search results.
- Rows that would be hidden by the permanent filter appear dimmed during search, while the Sort and filter button keeps its customization badge and remains editable.
- The "filtered out / Show all" footer now applies only to the permanent filter and hides while searching.

#### `2.12.0` (2026-12-23)

- To stop several processes at once, hold the Stop button for a second. It fills up as you hold it. This replaces the second click on "Really stop?".
- Buttons with a count no longer move the ones next to them when the count appears or disappears.

#### `2.11.0` (2026-12-18)

- Replace the sort menu with a Sort and filter panel. Next to sorting, it can hide stopped processes or show only them. Changes apply as you click, Reset restores the defaults, and the button shows how many settings you changed.
- Show how many processes the filters hide at the end of the list. Click it to show them all again.
- Show the sort direction as a triangle.
- Declutter the daemon and namespace title bars. To go back to all processes, press Esc or click the Captain logo.

#### `2.10.1` (2026-12-09)

- Add signed and notarized macOS desktop builds for Apple Silicon and Intel. Download the DMG for your Mac and drag PM2 Captain into Applications.
- Align the log toolbar with the sidebar.

#### `2.9.0` (2026-11-08)

- Add the ability to pin processes to the top of the list
- Keep namespace names in place when the process table scrolls sideways

#### `2.8.0` (2026-11-04)

- Add support for pm2 namespaces in the sidebar.
- Detail view now shows full app path, and no longer has the X button.
- Add checkbox to namespaces and daemons, allowing you to easily select the entire subtree of apps
- New group overview widget, allowing you to see status at a glance (including failed)
- Improved keyboard navigation
- Improve search/filter so that it better matches "fuzzy" search strings

#### `2.7.0` (2026-11-03)

- Get rid of the daemon picker. All daemons and hosts are now in the same list.
- Click on daemons or logo to expand/collapse parts of the process list.
- The process list in the details view can now be sorted. Also, we show the sort value next to the process name.
- Improved cli tools

#### `2.6.0` (2026-10-29)

- Give each daemon a color in the daemon settings, to tell production from development at a glance
- Show the daemon's name, server icon and process names in its color
- Captains older than 2.6.0 that share `daemons.json` drop the colors when they save it

#### `2.5.1` (2026-10-26)

- Fix Ctrl+F returning to the log filter after Enter moves focus into the logs, even when the desktop's page search is open

#### `2.5.0` (2026-10-25)

- Link web addresses in log lines
- Add a right-click menu to the desktop app
- Parse ANSI colors in logs and show them in the view
- Change how clicking a filtered log line works: it now disables the filter, instead of cancelling the search.
- Fix layout shift in highlighting
- Improve focusing behavior between search logs input and process list filter. From logs, we now jump to the filter logs, instead of to the process list.

#### `2.4.0` (2026-10-20)

- Fix the log corner button covering the focused log pane's border

#### `2.3.0` (2026-10-19)

- Rework keyboard navigation. Add customizable keyboard shortcuts.
- Add Ctrl+F to the desktop app
- Fix visual glitch with table fixed column

#### `2.2.0` (2026-10-18)

- Filtering selected processes no longer hides them from view
- Nicer version update notice, also allows you to skip a version

#### `2.1.1` (2026-10-18)

- Fix missing Linux menu and KDE title-bar icons by packaging standard icon sizes
- Verify icon sizes and paths in AppImage, DEB, and RPM builds

#### `2.1.0` (2026-10-17)

- Improve cli help screen, add help for subcommands and the fake mode

#### `2.0.3` (2026-10-17)

- First desktop release for Linux: DEB, RPM, and AppImage, with in-app updates
- Simulate settings-file conflicts and updates in fake mode
- macOS desktop builds will follow

#### `2.0.2` (2026-10-16)

- Fix release validation of AppImage updates

#### `2.0.1` (2026-10-16)

- Fix restarting the AppImage after installing an update

#### `2.0.0` (2026-10-16)

- Introduce PM2 Captain desktop app
- Extend "fake mode" to the desktop app

#### `1.5.0` (2026-10-15)

- Redesign Log page header - line counter is now in the header, and the anchor button is now in the lower right corner
- Allow adding multiple search fields in the Logs toolbar
- Allow toggling between filter and highlight modes for the Log search bar
- Fix the issue where the non-anchor mode would stop working after the log buffer got filled up

#### `1.4.0` (2026-10-14)

- You can now select multiple processes, to perform actions on or compare their values
- Improve the process sidebar layout and performance
- Detect lost PM2 daemon connections and reconnect automatically.
- Add `--fake` mode with simulated daemons, processes, and logs for demos and testing.

#### `1.3.1` (2026-10-10)

- Try to smartly detect whether to open a new browser tab, or reuse an existing one. User can pass `--open` to always open a new tab, or `--no-open` to never open one.

#### `1.3.0` (2026-10-10)

- Add multi-daemon support. You can now connect to multiple PM2 daemons, either on the same machine or on different servers. Use the daemon picker in the top bar to switch between them.
- Improve and standardize the UI

#### `1.2.0` (2026-08-03)

- Filter the process list from the header (same search UI as logs, with match
  highlighting)
- Show namespace on the status table; drop the watch column
- Improve mobile header layout and log/process list interaction performance

#### `1.1.1` (2026-08-02)

- Keep the process sidebar scrollable when many processes are listed
- When Captain is already running, print its URL and exit cleanly even with
  `--no-open` (only exit `78` when another app owns the port)

#### `1.1.0` (2026-07-28)

- Remember the last process tab (Info / Env / Logs) in `localStorage`
- Match Pause button size to other controls in the logs toolbar

#### `1.0.0` (2026-07-27)

Initial release.

## License

MIT
