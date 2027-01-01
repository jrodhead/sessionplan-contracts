# Changelog

All notable changes to `@sessionplan/contracts` are documented here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).
While in `0.x`, minor version bumps may include breaking changes.

## [Unreleased]

## [0.15.0] - 2027-01-01

### Added

- **An exercise can be a pass/fail test.** `RecentSessionTemplateItem.test` tells the planner that an item was scheduled as a test, `TestResult` (`'passed' | 'not_passed'`) names the two results, and `PerformanceItem.testResult` holds one on a logged exercise. Absent means no result was recorded, never that the test was failed. All optional.
- **A short session list.** `SessionListParams.view` (`'full' | 'short'`), and `SessionShortListResponse` with its `SessionShortListItem` and `SessionTestStatus`: each session without its content, and each of its tests with the caller's newest result and when it was performed. `SessionListResponse` is unchanged.
- **A shared rule for when two test names are the same.** `testNameKey` ignores case, spacing, the kind of dash and Unicode compatibility forms, and nothing else, so "C# major scale" and "C major scale" stay two tests. It is for comparing, not a slug.

### Changed

- `ContractVersion` and package version bumped to `0.15.0`.

## [0.14.0] - 2026-12-15

### Added

- **A prescription can give some sets their own numbers.** `SetOverride` (`set`, counted from 1 and meaning the round inside a superset or circuit, plus optional `weight`, `reps` and `rpe`) and `CompactPrescription.setOverrides`, so a recent session's top set and back-off sets reach the AI as data. A value an override leaves out, or gives as null, is the base prescription's. Additive and optional: a reader that ignores it sees the base on every set.

### Changed

- `ContractVersion` and package version bumped to `0.14.0`.

## [0.13.0] - 2026-11-21

### Added

- **A breath item's drone can be several voices, and glides between items.** `BreathDrone` gains `voices` (`BreathDroneVoice`: a `ratio` to the drone's pitch, 0.5–4, and a `level` share, 0–1; one to six voices), `spreadRatio` / `toSpreadRatio` (1–2), `lowerPan` / `upperPan` (−1 to 1) and `transitionSeconds` (0–60). A part an item leaves out stays as the items before it left it, and `null` means the same as leaving it out. Voices are matched across items by position.

### Changed

- `BreathDrone.spreadHz` is optional, so an item can change voices or pans without restating, and so overriding, the spread. Its range is 0–100 Hz (was 0–30). A drone with only a spread means what it did.
- `ContractVersion` and package version bumped to `0.13.0`.

## [0.12.0] - 2026-11-13

### Added

- **An exercise can name its movement figure.** `ExerciseMedia` types an exercise's `media`: `figure` (the ID of its movement figure), plus the existing `video` and `images`, which nothing shows. Other keys are allowed, and readers must tolerate keys they do not know. No list of valid figure IDs lives here; an ID nothing recognises shows no figure.

### Changed

- `ExerciseCreateRequest.media` and `ExerciseUpdateRequest.media` are `ExerciseMedia` instead of `Record<string, unknown>`, and `ExerciseWithScope.media` is `ExerciseMedia | null` instead of `JsonValue | null`. Any JSON object still fits, but code that passed non-JSON values in `media`, or read `media` as a string or array, no longer type-checks.
- `ContractVersion` and package version bumped to `0.12.0`.

## [0.11.0] - 2026-11-02

### Added

- **A breathwork item can set the drone.** `BreathPrescription.drone` (`BreathDrone`) gives the reference drone's spread in hertz, the rate its two tones beat at, held or ramped to `toSpreadHz` over the item. An item that sets one switches the drone on.

### Changed

- `ContractVersion` and package version bumped to `0.11.0`.

## [0.10.0] - 2026-10-31

### Changed

- **A public catalog can have no location.** `PublicLocationCatalogResponse.catalog.location`, `LinkedSessionProvenance.effectiveLocationId` and `LinkedSessionProvenance.locationEquipmentSnapshot` are optional, so a breathwork catalog lists and copies without a location. Location catalogs still carry all three; code that reads them needs to allow for their absence.
- `ContractVersion` and package version bumped to `0.10.0`.

## [0.9.0] - 2026-10-30

### Added

- **A logged breath reaches the AI's history.** `ExerciseSummary.lastBreath` records the breath of the last set or round that logged one; `ExerciseHistorySummary.lastBreath` and `ExerciseHistorySnapshot.breath` carry it to the AI as a `BreathCycle`, the shape a prescription's `breath` takes.

### Changed

- `ContractVersion` and package version bumped to `0.9.0`.

## [0.8.0] - 2026-10-30

### Added

- **Breathwork is a training type and a log type.** `breathwork` joins `TrainingType` and `DefaultLogType`; its logger row shows `time` and a new `pace` input, and `inferLogType` gives it to an item whose only measure is a breath with a clock, while a breath alongside reps, load, distance or a hold keeps the type those call for.
- **A breath can be prescribed on any item.** `BreathCycle` and `BreathPrescription` (a cycle, an optional `to` ramp, an optional `breaths` count); `PrescribedInputs.breath`; and `SetEntry.breath` / `ExercisePerformance.breath` for the pace actually breathed.

### Changed

- `TrainingType`, `DefaultLogType` and `LoggerInput` are wider unions, so an exhaustive switch or `Record` over them needs the new member.
- `ContractVersion` and package version bumped to `0.8.0`.

## [0.7.0] - 2026-10-16

### Added

- **One rule decides whether an effort was recorded.** `isRecordedRpe` (a number from 1 to 10) and `meanRecordedRpe` (the mean of the recorded values, or undefined) are what the API and the app use, so the log page and the coach report the same effort. `RPE_MIN` and `RPE_MAX` publish the scale.

### Changed

- `ContractVersion` and package version bumped to `0.7.0`. 0.6.0 was staged but not released; its change (optional `avgRPE`) ships in this version.

## [0.6.0] - 2026-10-16

### Changed

- `ExerciseHistorySummary.avgRPE` and `PerformanceSummary.avgRPE` are now optional: each is present only when an RPE was recorded, and is never 0. Readers that assumed them must handle their absence.
- `ContractVersion` and package version bumped to `0.6.0`.

## [0.5.0] - 2026-10-15

### Added

- **Exercise history can describe a run, not just a lift.** `formatDistance`, `formatDuration`, `parseDuration` and `formatPace` are the one way every service writes distance, time and pace. `ExerciseSummary` gains optional time, hold and distance totals, and `ExerciseHistorySummary` and `ExerciseHistorySnapshot` gain optional set count, distance, time, hold and pace.

### Changed

- `ExerciseHistorySummary.lastLoad` and `lastReps`, and `ExerciseHistorySnapshot.load`, `reps` and `rpe`, are now optional: each is present only when it was recorded. Readers that assumed them must handle their absence.
- `ContractVersion` and package version bumped to `0.5.0`.

### Fixed

- `inferLogType` ignores a null inside an exercise's tags instead of throwing.

## [0.4.0] - 2026-10-14

### Added

- **One rule decides how an exercise is logged when its author didn't say.** `inferLogType` picks the log type from what was prescribed and the exercise's library classification, and always keeps a box for a prescribed load, rep count or distance. `LOG_TYPE_INPUTS` and `DISTANCE_MODALITIES` publish the data it reads.

### Changed

- The package may now hold shared rules: pure, import-free functions two or more services must agree on. See `AGENTS.md` for the four conditions.
- `ContractVersion` and package version bumped to `0.4.0`.

## [0.3.0] - 2026-10-11

### Added

- **Every listed session says whether it is the caller's own.** `SessionListItem` adds a required `is_mine` to `SessionWithScope`, and `SessionListResponse.sessions` uses it. `SessionListParams` gains `mine`, for sessions owned by the caller plus ones shared with their teams.

### Changed

- `ContractVersion` and package version bumped to `0.3.0`. Readers of the list response are unaffected; test fixtures that build one need `is_mine`.

## [0.2.1] - 2026-10-05

### Added

- **`EXERCISE_TAGS`, the closed list of exercise tags.** Topical labels only: nothing the training type, muscles, equipment or prescription already says.

### Changed

- `ContractVersion` and package version bumped to `0.2.1`.

## [0.2.0] - 2026-10-02

### Changed

- **The muscle vocabulary names what a lifter trains, and no value contains another.** `back`, `shoulders` and `core` are replaced by `lats`, `upper-back`, `side-delts`, and the existing `abs`/`obliques`/`lower-back`; `neck`, `abductors`, `tibialis` and `feet-ankles` are added (23 values). **Breaking:** the three removed values no longer validate.
- `ContractVersion` and package version bumped to `0.2.0`.

### Added

- **`MUSCLE_LABELS` and `MUSCLE_GROUPS`** give each muscle its display label and its body region, for grouped filters.
- **Weekly volume separates direct from indirect work.** Optional `directSets` (primary muscle) and `indirectSets` (secondary) on `WeeklyMuscleVolume`; `sets` keeps its meaning.

## [0.1.11] - 2026-09-29

### Added

- **Exercise taxonomy vocabularies as one published source.** `TRAINING_TYPES`, `MODALITIES`, `MOVEMENT_PATTERNS`, `MUSCLES`, `EXERCISE_LEVELS` and `LOG_TYPES_BY_TRAINING_TYPE`, with their types, plus optional classification fields on the exercise request, response and list shapes (exercise-taxonomy-by-training-type).
- **This week's conditioning reaches the AI.** Optional `conditioning` and `completion` on `SameWeekSession`. Additive; consumers that ignore them are unaffected.

### Changed

- `ContractVersion` and package version bumped to `0.1.11`.

## [0.1.10] - 2026-09-20

### Added

- `WorkspaceSafetyProfile` and `WORKSPACE_SAFETY_PROFILES`, plus an optional `safetyProfile` on `WorkspaceSettings`. A workspace selects a safety posture from a closed set and the server renders the instruction text; the workspace never supplies text of its own. Absent means the default posture, so existing workspaces are unaffected. Additive — `WorkspaceSettings` already carried an index signature, so no consumer breaks.

### Changed

- `ContractVersion` and package version bumped to `0.1.10`.

## [0.1.9] - 2026-09-07

### Added

- `RecentSessionTemplate.completion.notes` — the session-level note the user wrote when logging, carried into generation context alongside the other completion signals. Previously the bundle reported what happened in a session (`completionStatus`, `sessionRpe`, `skippedSections`, set-level data) but never why, so a deliberate load change was indistinguishable from a regression. Additive and optional; consumers that ignore it are unaffected.

### Added

- `PossibleDuplicate` and `ExerciseWithScope.possible_duplicate` — an optional, non-blocking warning returned by `POST /api/exercises` when a new exercise closely matches an existing one. Advisory by design: legitimately distinct exercises (a machine and a free-weight version of one movement) match the check, so it must never be treated as a rejection. Additive and optional; consumers that ignore it are unaffected.

### Changed

- `ContractVersion` and package version bumped to `0.1.8`.

## [0.1.7] - 2026-08-12

### Added

- `RecentSessionTemplateItem.notes` and `RecentSessionTemplateItem.children[].notes` — bounded item-level notes in recent-session templates, so generation can see that an exercise was substituted rather than reading it as a new exercise with no history.

### Changed

- `ContractVersion` and package version bumped to `0.1.7`.

## [0.1.6] - 2026-07-03

### Added

- Public catalog contracts for location session catalog resolve, option preview, authenticated instantiation, attribution, and linked-session provenance.
- `PerformanceLogContent.linkedSessionProvenance` for server-issued provenance on logs attached to copied public catalog sessions.
- `SessionWithScope.linked_session_provenance` for session responses that include copied public catalog provenance.

### Changed

- `ContractVersion` and package version bumped to `0.1.6`.

## [0.1.5] - 2026-06-29

### Added

- Recent session templates now include structured text blocks so generation consumers can preserve text-heavy session continuity.
- `RecentSessionTextBlock` defines the supported heading, paragraph, bullet, step, and callout shapes used in generation context.

### Changed

- `ContractVersion` and package version bumped to `0.1.5`.

## [0.1.4] - 2026-06-26

### Changed

- `MovementLimitationsContext` is prose-only; the block-level `status` field was removed so multiple limitations can describe their own status in user-authored text.
- `ContractVersion` and package version bumped to `0.1.4`.

## [0.1.3] - 2026-06-26

### Added

- `MovementLimitationsContext` prose contract for canonical movement-limitation profile context.
- `ProfileContext.movementLimitationsContext` for generation and report consumers.

### Changed

- `ContractVersion` and package version bumped to `0.1.3`.
- Structured `movementLimitations` and `activeAggravatingPatternTags` were removed from generation contracts in favor of prose context.

## [0.1.2] - 2026-06-15

### Changed

- Narrow `ProfileContext` and workspace training context contracts so generation
  profile data contains visible narrative blocks, movement limitations, training
  availability, and `trainingProgram.weeklyPlan` only.

## [0.1.1]

### Changed

- Ship as CommonJS so the package is consumable from both CommonJS
  (`sessionplan-api`) and ESM (`sessionplan-mcp`, `sessionplan-app`) consumers.
  `0.1.0` was ESM-only and could not be type-imported from CommonJS projects.

## [0.1.0]

### Added

- Initial type-only contract package extracted from the SessionPlan API.
- Modules: `common`, `profile`, `context`, `workspaces`, `sessions`, `logs`,
  `exercises`, `reports`, `health`.
- `ContractVersion` runtime constant mirroring the package version.
