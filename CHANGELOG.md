# Changelog

## ?.?.?

- Upgraded to Tailwind CSS v4. Classes used in `style` options keep working,
  with these exceptions:
  - `shadow-sm`, `drop-shadow-sm`, `rounded-sm`, `blur-sm` and
    `backdrop-blur-sm` are larger; use the new `-xs` sizes for the previous
    look.
  - Rings default to the current text color instead of blue.
  - `*-opacity-*` classes have been removed; use the opacity modifier instead,
    e.g. `bg-dark/50`.
  - `blur-0` and `backdrop-blur-0` are now `blur-none` and `backdrop-blur-none`.
  - Spacing classes are no longer limited to a fixed scale (e.g. `h-42` now
    works).
- Upgraded frontend dependencies (Vite 8, Vue Router 5, ESLint 10 and more).
- Upgraded server dependencies (FastAPI, Starlette 1.x, Pydantic,
  homeassistant-api 5, websockets, Playwright).
- Fixed `/api/views` failing for views without captures.
- Fixed out of sync frontend lockfile breaking the Docker build.
- Node.js 22.12 or newer is required to build the frontend.

## 0.6.0

- Added support for multiple dashboard views.
- Added optional styling configuration for individual views and main container.
- Added option to enable/disable the footer display.
- Fixed security vulnerability in user-provided URL parameter for captures.

## 0.5.1

- Migrated from bump2version to bump-my-version with pyproject.toml configuration.
- Fix Docker image permissions for virtual environment files.

## 0.5.0

- Rootless container with configurable UID/GID build arguments.
- Added minimal sample configuration data.
- Moved to `uv`.
- Component type is now shown on cards when in error state.
- Bumped dependencies and reworked linting regime.
- Improved error handling for calendar data.

## 0.4.0

- Added tile card for single entities.
- Tolerate empty configuration file.
- Tolerate trailing slash in configured Home Assistant URL.
- Ignore events returned correctly from the Home Assistant API.
- Upgraded dependencies.

## 0.3.2

- Weather graph labels are now shown above annotation lines.

## 0.3.1

- Overflowing cards are now faded towards the bottom.
- Calendar cards can now be configured to display a limited amount of events.
- The margin of list card items (list, calendar, todo) have been reduced.
- The Y axis in the temperature graph are now padded by 10%.

## 0.3.0

- Fixed docker build.
- Upgraded to Playwright 1.41.0.
- Error card should now be rendered without a blue border.
- Fixed overlapping graph labels after building by specifying `LabelLayout` in
  order to prevent unwanted tree-shaking.

## 0.2.3

- Removed dependency on daisyUI.
- Upgraded dependencies.

## 0.2.2

- Added current version to dashboard footer.
- Frontend `package*.json` files are now also version bumped.

## 0.2.1

- Added a CHANGELOG and configured `bump2version` in order to keep track of
  changes.
