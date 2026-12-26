# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [2.0.0-beta.1] - Prepared for testing

- **Breaking** — Requires Payload 4.0.0-beta.15 and its matching UI and translation packages. Keep 1.x for Payload 3.
- Integrates grouped links into the Collections tab alongside custom tabs, saved tab selection, the user menu and settings.
- Uses Payload’s router adapter for pathname tracking. Existing icon and link options remain available.
- Adapts row spacing, icons, typography and selected colors to the admin theme and density. The demo includes live controls in the account menu.
- Replaces sample plugin tests with sidebar configuration, navigation and browser checks.

## [1.3.0] - 2026-12-05

### Fixed
- Render Payload’s `admin.components.beforeNav` slot so the multi-tenant plugin’s tenant selector appears above the sidebar links.
- Render custom components registered in `afterNav` and restore the gear menu for `settingsMenu` items.

## [1.2.0]

### Added
- `navLinks` configuration array to support custom navigation groups and custom links, enabling sidebar links to custom Admin UI views or external sites.

## [1.1.4] - 2026-06-15

### Fixed
- Fixed issue with group name lookup in navigation component.

## [1.1.3] - 2026-06-07

### Fixed
- Persisted open navigation groups during re-renders and pathname changes, preventing unwanted expanding animations when navigating between pages.

## [1.1.2] - 2026-06-05
- *(Patch bump)* 

## [1.1.1] - 2026-06-05

### Changed
- Renamed package from `advanced-sidebar-plugin` to `payload-advanced-sidebar`.

## [1.1.0] - 2026-06-05

### Added
- Configurable sidebar group animations and improved accessibility for nav toggles.

## [1.0.2] - 2026-06-05

### Changed
- Migrated Nav component styling from Sass to pure CSS.
- Moved `lucide-react` to production dependencies.

## [1.0.1] - 2026-06-05

### Added
- Reimplemented sidebar with custom grouping, icon support, and configurable navigation structure.

### Changed
- Renamed package to `payload-advanced-sidebar` and updated project metadata and documentation.
- Fixed configuration instructions in the README.

## [1.0.0] - 2026-06-05

### Added
- Initial commit and release.
