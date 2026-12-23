# Changelog

## ?.?.?

- Added time labels below the weather graph ("Now", "14", "20", ...). Hide them
  with `showTimeLabels: false`.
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

## [0.10.0](https://github.com/petterhj/homeassistant-dashboard-server/compare/v0.9.0...v0.10.0) (2026-12-23)


### Features

* **frontend:** add inactive state option to tile card ([86b734c](https://github.com/petterhj/homeassistant-dashboard-server/commit/86b734c466f183bb08939173cedc04765e918240))


### Bug Fixes

* **deps:** bump the frontend group across 1 directory with 6 updates ([69d8aa2](https://github.com/petterhj/homeassistant-dashboard-server/commit/69d8aa2f99ae949d764c06ae411ad6fa6f7b0c9a))
* **deps:** bump the frontend group across 1 directory with 6 updates ([4bd06ee](https://github.com/petterhj/homeassistant-dashboard-server/commit/4bd06ee0fc9271cf6a2476233cef8edb6813df05))
* **deps:** bump the python group across 1 directory with 4 updates ([a5b9024](https://github.com/petterhj/homeassistant-dashboard-server/commit/a5b90240485968056013534edffa002972629a0c))
* **deps:** bump the python group across 1 directory with 4 updates ([d3d6f65](https://github.com/petterhj/homeassistant-dashboard-server/commit/d3d6f650a64294540bde292dfa05a5c6b2a3693b))
* **frontend:** fit co2 badges within grouped entity columns ([4acf147](https://github.com/petterhj/homeassistant-dashboard-server/commit/4acf14791cd959674cfeb0d991cbdbdde10ed41f))
* **frontend:** hide completed items in todo list card ([8c181c2](https://github.com/petterhj/homeassistant-dashboard-server/commit/8c181c2611af4abbef02397c0be4bfc2d9081b3b))

## [0.9.0](https://github.com/petterhj/homeassistant-dashboard-server/compare/v0.8.0...v0.9.0) (2026-12-07)


### Features

* **frontend:** add heater card ([61f2c67](https://github.com/petterhj/homeassistant-dashboard-server/commit/61f2c67845747afc232ea99b7df43a46557a8c56))
* **frontend:** add option to hide empty message in todo list card ([ce4d145](https://github.com/petterhj/homeassistant-dashboard-server/commit/ce4d14588d5a8808fdbf04154ea0103c0ce6f3c4))
* **frontend:** allow hiding temperature name in heater card ([68219e4](https://github.com/petterhj/homeassistant-dashboard-server/commit/68219e42b7fe69db7778d7e2bd490cb8ed8de5c8))
* **frontend:** reduce spacing between date and event in calendar card ([774761d](https://github.com/petterhj/homeassistant-dashboard-server/commit/774761d16d3625ce47058064105b23b01b233454))


### Bug Fixes

* **frontend:** darken callout tile background for e-ink displays ([1645ee2](https://github.com/petterhj/homeassistant-dashboard-server/commit/1645ee2d1aa86cde4478b37cda08db8395f6cdd9))
* **frontend:** reduce vertical padding in line chart ([540ad1f](https://github.com/petterhj/homeassistant-dashboard-server/commit/540ad1f21f7474b77177b7f05c43764e9b28d34e))

## [0.8.0](https://github.com/petterhj/homeassistant-dashboard-server/compare/v0.7.0...v0.8.0) (2026-12-07)


### Features

* **frontend:** add time labels to weather graph card ([5d5b9f7](https://github.com/petterhj/homeassistant-dashboard-server/commit/5d5b9f72d88d7734d7c675cb34faea799c69079f))
* **frontend:** show empty message in todo list card ([f99edbd](https://github.com/petterhj/homeassistant-dashboard-server/commit/f99edbdaad5fe9ad3a9553f784ec0f474afc19ea))
* **frontend:** simplify card design for e-ink displays ([90bf8a4](https://github.com/petterhj/homeassistant-dashboard-server/commit/90bf8a43cbd230a7d0cc6bda1d09e3387fffc168))
* reload server and frontend on configuration changes ([2826ed0](https://github.com/petterhj/homeassistant-dashboard-server/commit/2826ed07c1e8c1820dd3256a695676c467f5a945))


### Bug Fixes

* **logger:** attribute intercepted log records to their caller ([788b7d2](https://github.com/petterhj/homeassistant-dashboard-server/commit/788b7d2b9e191721fa9a5c91ffa384da22f8ec7f))


### Build System

* add Docker Compose setup for local development ([b980d75](https://github.com/petterhj/homeassistant-dashboard-server/commit/b980d75b5029bd7e12efa166129c7b43ab5c7dd4))
* **docker:** slim down image ([e630a00](https://github.com/petterhj/homeassistant-dashboard-server/commit/e630a00894566e84a68ea3969d247ed688f2f3ed))
* sync existing files when starting compose watch ([2c9a831](https://github.com/petterhj/homeassistant-dashboard-server/commit/2c9a8315c08b91a91c1c48a86fa57972a569398e))

## [0.7.0](https://github.com/petterhj/homeassistant-dashboard-server/compare/v0.6.0...v0.7.0) (2026-12-07)


### Features

* **inkplate:** add testing ESPHome configs for Inkplate 10 ([9264ab3](https://github.com/petterhj/homeassistant-dashboard-server/commit/9264ab3b6cd18edfd5231b13d9ddff949b6c358b))


### Bug Fixes

* **capture:** skip incomplete captures and keep capture loop running ([545e275](https://github.com/petterhj/homeassistant-dashboard-server/commit/545e275a885ff680bbd927f6792244a510881102))
* **capture:** time out captures that hang ([ec36a67](https://github.com/petterhj/homeassistant-dashboard-server/commit/ec36a67889e916a3cbb013083759c111d332a094))
* **frontend:** read current route from router instance in server store ([1a3914d](https://github.com/petterhj/homeassistant-dashboard-server/commit/1a3914dd1c72d0eaf58d83e05c21b9f52e2d1076))
* **proxy:** encode calendar query params for homeassistant-api 5.x ([cb94fe9](https://github.com/petterhj/homeassistant-dashboard-server/commit/cb94fe952e785f1bb6640f674e586360748ee188))
* restrict service proxy to allowed services and harden Docker build ([91d1365](https://github.com/petterhj/homeassistant-dashboard-server/commit/91d13657e976365281bc14f93a1b5a09078d7f5b))


### Build System

* **deps:** update dependencies ([04006d8](https://github.com/petterhj/homeassistant-dashboard-server/commit/04006d8a46370a823a9fcea7be9122972ff60678))
* **frontend:** limit Tailwind source scan to YAML files in data ([2e8ef51](https://github.com/petterhj/homeassistant-dashboard-server/commit/2e8ef5178ee37dc38da81a7d09974e57d866149a))
* **frontend:** upgrade to Tailwind CSS v4 and latest major dependencies ([5017e42](https://github.com/petterhj/homeassistant-dashboard-server/commit/5017e42953c896786385153104b44adaa5b104d5))
* replace bump-my-version with release-please ([2e4078a](https://github.com/petterhj/homeassistant-dashboard-server/commit/2e4078a213ba6b47cab1285bcd264343a2a785f4))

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
