# Using the v6.9.0 settings atlas

Read `public/screenshots/v6.9.0/settings-atlas/hotspots.json` as JSON. The website serves the same file at `/screenshots/v6.9.0/settings-atlas/hotspots.json`. Its schema is `tc.help-atlas-hotspots/v1`.

- Match the version to the release Help export and match each image to the screen’s SHA-256. Resolve `image` relative to `imageBase`, or to the corresponding local release directory.
- Render the entire 2880 × 1800 image at its original aspect ratio. Measure from the image’s top-left corner, excluding margins and letterboxing. Each `bounds` field is a percentage. Multiply `x` and `w` by the rendered width divided by 100, and `y` and `h` by the rendered height divided by 100.
- Use each hotspot’s `id` for the region, chip and Help selection. Multiple controls can share a setting. Hover or focus previews a target. Activation pins it. Leaving a preview returns to the pinned target.
- For a `registryKey`, look up the entry using both `scope` and `key` in the same release’s settings registry. Use the exported title, summary, type, risk, exposure and default. Distinguish an absent default from a literal null. Never display a live value or secret. Optional `uiHint` text describes the release form, including displayed units when different from storage units.
- Operational targets carry a description, scope and safety note instead of a setting. The atlas only displays information. It never invokes the pictured action.
- Strip the leading `/docs/` from `docHref` for the matching local search-index citation. The website checks these citations and setting associations in `src/data/hotspots.ts`.

Recheck alignment whenever a PNG changes. Preserve the original coordinate system when sharing the file with other Help clients.

## Plain-language card fields

The v1 file also includes additive display fields. Use `shortSummary` for collapsed rows, then `plainEnglish`, `whenToChange` and `optionsExplained` for expanded cards. Show `watchOut` only when provided. Examples describe the release screenshots. Read actual technical defaults from the matching registry entry. Clients using earlier v1 exports can fall back to the registry summary or operational description and safety note.

## Navigation inside a capture

Each screen may include a `navRegions` array. Each item has a `label`, a numeric `target` matching a screen ID and percentage `bounds` in the same coordinate system as the help controls. Selecting one changes the displayed screen. It never changes an application setting. Keep these regions separate from `hotspots` so older clients can continue to display the same help.

To link to a screen, use its PNG filename without the folder or extension, for example `/docs?screen=12-global-settings-storage#atlas`. The four window buttons open screens 11, 16, 20 and 26. The menu picker provides a larger alternative to the pictured tabs.
