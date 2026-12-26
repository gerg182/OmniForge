# Changelog

All notable changes to OmniForge are documented here.

## 1.13.0 - 2026-12-26

### Changed

- Every selection menu is now the same drop-down. Button rows, cards, and tabs for picking a mode, quality, output format, preview shape, creator workflow, framing, caption look, dropped-file tool, or job filter all became the menu that formats and languages already used.
- Lists where several options can be ticked, such as hash types and output shapes, use a matching drop-down with tick boxes that stays open while you tick.
- Clip from Transcript has one Preview shape menu in place of the aspect buttons and the creator board, which both set the same thing. Shapes in your output are listed first.
- After you pick an option with the keyboard, focus stays on that menu, and Escape closes an open menu before the dialog or queue behind it.
- Settings shows short version numbers for the local tools. The full build text appears when you hover.

### Fixed

- File Checksums now calculates the hash types you tick. MD5 and SHA-1 were ignored, so it always returned SHA-256 only.
- Clip from Transcript: menus in the Output tab no longer have a line through their text, the preview buttons no longer overlap or run off the panel, "Visible captions" fits on one line, and long file names no longer push the Replace button out of view.
- Add Audio no longer stretches past the window when a file has a long name.
- The legal notice in the top bar is no longer cut off at the default window size.

## 1.12.1 - 2026-12-25

### Fixed

- Folder paths longer than 80 characters are now saved whole. The end was being cut off, so OmniForge could forget the last output folder or look for updates in a folder that does not exist. If your update folder has a long path, choose it once more in Settings.
- Finished, failed, and cancelled jobs in the queue no longer keep showing their last speed and "~1s left".
- Tool pages with a two-way switch, such as Compress Files, no longer scroll sideways.

## 1.12.0 - 2026-12-25

### Added

- Sound effects in the pen-and-paper style: a page turn when you change tools, a pencil tick for choices, a sheet landing when files are added, a stamp when jobs are queued, a bell when one finishes, two low knocks when something fails, and start and stop cues for dictation. They are synthesized in the app, so nothing is downloaded. Choose Off, Quiet, Normal, or Loud under Settings > Sound and motion. OmniForge stays silent while it records dictation, so no effect ends up in a recording.
- New animations: added files land in the list and removed ones fall off the page, reordered files and jobs slide into place, finished and failed jobs are stamped, icons are redrawn by the pen, picked options get a highlighter swipe, and the queue button and running jobs scribble while work is under way. Toasts, dialogs, dropdowns, and page titles also move more like paper and ink. All of it follows the Windows Animation effects setting.

### Changed

- Running jobs now update in place, so progress bars glide instead of jumping and buttons in the queue keep their hover and focus while a job runs.

## 1.11.0 - 2026-12-05

### Added

- Clip from Transcript caption styles: pick a look in one click (Classic, Bold pop, Highlight, Boxed, or Minimal) under Output > Caption style, then fine-tune it. New controls choose the font, make captions bold or ALL CAPS, and put a background box behind the text. The live preview now matches the burned-in captions, including font weight, which the preview used to always show as bold.

## 1.10.10 - 2026-11-30

### Fixed

- YouTube downloads no longer fail with "The download completed but the output file could not be located." when the video title contains a character Windows does not allow in file names, such as "?". yt-dlp saves those titles with a look-alike character such as "？", but it reported the path in the Windows code page, which dropped that character, so OmniForge looked for a file that did not exist. yt-dlp now reports paths in UTF-8. If a reported path still cannot be found, OmniForge falls back to the newest finished file in the output folder.

## 1.10.9 - 2026-11-30

### Fixed

- Clear finished in the job queue now really clears finished, failed, and cancelled jobs. It only hid them in the open window before, so they came back, along with the queue badge count, after a refresh or restart. Clearing also removes those jobs from saved job history. Running, queued, and paused jobs are kept.

## 1.10.8 - 2026-11-30

### Fixed

- The "not legal advice" notice at the bottom of Settings -> Legal & acceptable use reads as one sentence again. Its text and the Legal & Acceptable Use notice link were being laid out as three squeezed columns, which chopped the sentence apart.

## 1.10.7 - 2026-11-30

### Fixed

- OmniForge stays pinned to the taskbar and Start menu after an update. In-app updates already kept shortcuts; running a newer installer by hand over an existing copy treated it as a fresh install and removed and unpinned the old shortcuts. It now keeps them too.

### Changed

- The installer no longer asks for an install folder. OmniForge installs to `%LOCALAPPDATA%\Programs\OmniForge`, and upgrades keep the folder of the existing install.

## 1.10.6 - 2026-11-30

### Fixed

- The top edge of the first card on every page is no longer cut off. Most visible on the YouTube legal warning, whose red outline was clipped by the scroll area under the top bar. Spacing between the top bar and the page is unchanged.

## 1.10.5 - 2026-11-30

### Changed

- Dropdowns open as a themed paper list in the app's fonts instead of the Windows system list. The chosen option is highlighted with a tick, format groups have labels, long lists scroll, and the list opens below the field unless there is no room.
- Every chosen value now uses the same yellow highlighter mark: quality and format toggles, TXT/SRT and other two-way switches, check pills, Studio chips, smart-drop choices, and dropdown options. Pen-stroke underlines are kept for navigation and tabs only.

### Fixed

- A line no longer appears through a dropdown's text after you pick an option and click away.
- The bold ink line under a dropdown now shows only while it is open or focused with the keyboard.
- A stray closing brace in the stylesheet could cause the rule after it to be ignored.

## 1.10.4 - 2026-11-30

### Changed

- Updates install in place. After you confirm, OmniForge closes, runs the verified installer in update mode without the setup wizard, keeps your install folder, install type, and settings, and reopens on the new version with an "OmniForge updated" notice. This applies to GitHub downloads and to local installers.
- Update confirmations now say the app will close, update, and reopen, and that unfinished jobs will stop.

### Notes

- This takes effect for updates installed from 1.10.4 onward. Moving to 1.10.4 from an earlier version still opens the setup wizard once.
- SHA-256 verification and the confirmation prompt are unchanged.

## 1.10.3 - 2026-11-30

### Changed

- The update notice now sits in the top bar beside the legal warning, in the same style, instead of a banner under it. It shows the new version and a Review update link. Hover it for details.
- While an update notice is showing, the legal warning shrinks to its icon and Legal details link. On narrow windows both notices show only their icon and a short link, and the page title is slightly smaller.

## 1.10.2 - 2026-11-30

### Fixed

- The minimize, maximize, and close buttons respond to clicks again. In 1.10.1 the title bar's drag area covered them, so clicks moved the window instead.

### Changed

- The acceptable-use warning now sits in the top bar as a one-line notice with a Legal details link, instead of a banner under it. Hover it for the full text. On narrow windows it shrinks to the icon and link.
- The YouTube Downloader legal warning is more compact: smaller heading, icon, and spacing. The wording and the required acknowledgment are unchanged.

## 1.10.1 - 2026-11-30

### Changed

- The minimize, maximize, and close buttons are now drawn in ink to match the rest of the window, replacing the standard Windows controls. They rest in a soft gray, fade further while OmniForge is in the background, and darken on hover; Close washes red, as in Inkwell.
- The maximize button switches to a restore icon while the window is maximized.

## 1.10.0 - 2026-11-29

### Changed

- Restyled the interface in the pen-and-ink look of the Inkwell app: hand-drawn outlines on panels, cards, buttons, and dialogs; EB Garamond page titles and headings; Newsreader body text; Courier Prime for paths, hashes, and timings; and a ruled title strip with a double pen rule.
- The sidebar is now a contents page with a red double margin. The open page is underlined with a pen stroke, and the tools card at the bottom matches Inkwell's model card.
- Fields are drawn as written lines, choices and queue tabs underline the selected option, check boxes use a hand-written tick, and status pills are rubber stamps.
- Primary buttons are a full ink wash. Secondary buttons wash in from the left on hover. Progress bars use pen hatching.
- The Overview card, transcript previews, and the hash and metadata results read as ruled notebook and ledger pages.

### Fixed

- Raised every font size below 10.5px. Settings, Studio, update, and queue details were rendering at 6-9px.
- The window-control strip now matches the title bar colour. It was still using the pre-1.9.0 background.
- Studio panel headings truncate long names with an ellipsis again.

### Added

- Bundled EB Garamond, Newsreader, Courier Prime, and Caveat (SIL OFL 1.1) in `src/renderer/fonts/` with their licences. No fonts are loaded from the internet.

## 1.9.0 - 2026-11-29

### Changed

- Restyled the interface as a paper workspace: textured paper sheets on a warm desk backdrop, serif headings, a red notebook margin on the sidebar and Overview card, index-card tool tiles, ruled lines in transcript previews, and stacked-page shadows on panels and dialogs.
- Corners are now crisper, inputs read as recessed paper fields, and status pills look like stamped labels.
- Replaced hard-coded corner radii and paper colors in the stylesheet with theme tokens.

## 1.8.5 - 2026-11-18

### Changed

- Rewrote interface labels, tool descriptions, settings copy, and update messages so they say more directly what each action does.
- Renamed tools for clarity: Convert Files, Join Files, Normalize Volume, GIF Maker, Extract Frames, Clip from Transcript, Transcribe Audio, PDF Tools, Encrypt / Decrypt, File Checksums, Inspect Media, Remove Metadata, and Shred Files.
- Replaced "engine" with "tools" in status and readiness messages.

## 1.8.4 - 2026-11-18

### Added

- Added a persistent update warning in the app shell when a newer OmniForge version is available. It switches to a ready-to-install message after the installer is downloaded and SHA-256 verified, and links to the App updates section.

### Changed

- Remove Audio now uses the same standard video format list as the other media tools, with MP4, MKV, WebM, MOV, and AVI options plus a Match source default.
- The global Legal details button now opens the Legal & acceptable use section in Settings instead of only opening the Settings page.
- The offline installer picker now opens in the configured update folder.

### Fixed

- A failed installer launch keeps the verified installer ready instead of reporting a download failure.
- Changing the update folder clears stale download state so the warning banner does not claim an unverified build is ready.

## 1.8.3 - 2026-11-18

### Added

- Added a **Remove Audio** tool that saves a silent copy of a video. The picture is copied without re-encoding, the audio track is dropped, and each result keeps the source container or is written as MP4 or MKV.
- Added project skills that document the OmniForge interface style and the end-to-end tool pipeline for future changes.

## 1.8.2 - 2026-11-16

### Added

- Added an **Add Audio** tool that puts an audio track such as an MP3 on a video and replaces the video's existing audio. The audio is cut to the video's length and padded with silence when it is shorter; the video stream is copied without re-encoding.

## 1.8.1 - 2026-11-16

### Changed

- Reworked the interface into a warm light paper theme with cream surfaces, ink text, a subtle paper grain, and soft layered shadows.
- Replaced the app icon with a cream tile showing an ink anvil draped with a clay cloth, and synced the window, build, and installer icons.

## 1.8.0 - 2026-11-16

### Changed

- Refreshed the interface with a flat, monochrome theme: neutral palette, tighter spacing, flat panels, and neutral tool icons.
- Simplified the top bar to icon-only actions and grouped Settings with the job queue; the saved-recipe count now hides when empty.
- Tool cards now use a three-column grid instead of four.
- Replaced the app icon with a monochrome anvil mark and synced the window, build, and installer icons.

### Removed

- Removed ambient background effects, gradient accents, glows, and decorative entrance animations.

## 1.7.0 - 2026-11-01

### Added

- Added creator presets for long-form, Shorts, square, portrait, and multi-format exports.
- Added a simultaneous orientation preview board, 60-second Shorts duration guidance, and preview-only safe-zone guides.
- Studio projects now remember the selected creator preset and safe-zone preference.

### Changed

- Manual ratio or framing changes switch the project to the Custom preset.

## 1.6.4 - 2026-11-01

### Added

- Added privacy-safe diagnostics with copyable support reports and local log access.
- Added development and packaged startup smoke tests.

### Fixed

- Jobs now fail when reported outputs are missing or empty instead of incorrectly succeeding.
- OmniForge recovers from one renderer crash and reports a clear error if recovery fails.
- Existing installs now acknowledge the legal notice once per app version.

## 1.6.3 - 2026-10-31

### Added

- Added a polished motion pass across the app: staggered tool cards, ambient background movement, animated hero accents, button sheen, dropzone feedback, queue entrance, live-job pulses, update confirmation motion, and smoother title and toast transitions.
- Added installer cleanup after upgrades. The exact installer used for an update and older app-managed installers are removed after the new version starts, with locked files retried on the next launch.

### Changed

- Update downloads now show accurate byte totals, speed, ETA, and separate SHA-256 verification progress.
- Settings now lives in the sidebar engine-status card for easier access.

## 1.6.2 - 2026-10-31

### Changed

- Settings now has a dedicated System navigation group and an always-visible topbar shortcut, making settings and updates easier to find.
- Refined navigation, cards, panels, file rows, and Secure Delete guidance with restrained motion and reduced-motion support.
- Rewrote the Secure Delete SSD explanation in plain language so wear leveling, backups, cloud copies, and snapshots are easier to understand.

## 1.6.1 - 2026-10-31

### Fixed

- Installer downloads now update their progress in place instead of rebuilding the entire Settings view, eliminating the flashing that occurred while large updates downloaded.

### Changed

- Application updates now appear first in Settings with a highlighted panel, dedicated navigation entry, and an update-available badge.

## 1.6.0 - 2026-10-31

### Added

- Prominent legal and acceptable-use warnings throughout the app, including a required first-run agreement that locks the workspace until accepted and a separate acknowledgment before YouTube downloads begin.
- A full Legal & Acceptable Use notice covering copyright, YouTube terms, metadata removal, encryption, secure deletion, recording consent, third-party licenses, and codec-patent risks.

## 1.5.3 - 2026-10-31

### Fixed

- Tag-driven release builds now disable electron-builder's implicit GitHub publishing, preventing the workflow from failing when `GH_TOKEN` is not configured. The release workflow remains the only component that creates GitHub releases.

## 1.5.2 - 2026-10-31

### Fixed

- Restored live job updates in the queue. Progress, speed, completion, and failure messages now reach the renderer instead of being discarded by the main process.

## 1.5.1 - 2026-10-30

### Fixed

- Restored live YouTube download speed and progress updates. yt-dlp print mode had suppressed progress output, leaving large downloads stuck at 1% in the UI.

## 1.5.0 - 2026-10-30

### Added

- GitHub Releases update discovery with streamed download progress.
- Fail-closed SHA-256 verification for GitHub-downloaded installers.
- Release notes access and a verified-installer confirmation flow in Settings.
- Offline installer fallback for unavailable networks.
- Public release workflows, community templates, and security documentation.
- Reproducible pinned tool downloads with checksum verification.
- A manual release-workflow trigger for rebuilding an existing version tag.
- Primary DeepSeek V4.1 Flash 1017 development credit and additional OpenAI Codex assistance in the project documentation.

### Changed

- Refreshed FFmpeg, FFprobe, and 7-Zip to current stable builds.
- Removed the developer-specific default update folder.
- Updated the app version and release metadata to 1.5.0.

### Security

- Unsigned builds disclose the Windows SmartScreen warning and require explicit installation confirmation.
- GitHub updates reject missing, malformed, mismatched, or incorrectly named hash sidecars.
- CI uses explicit test discovery so the suite runs correctly on Node.js 20 and newer.

## 1.4.0 - 2026-10-29

- Added configurable parallel job queue execution and aggregate taskbar progress.
- Added queue recovery, reordering, retry, speed, and ETA reporting.
