/**
 * Generation context: the bundled, raw-data payload the API assembles for AI
 * session generation. This is the single largest contract surface.
 *
 * IMPORTANT: this is RAW DATA for the AI to interpret. It contains no
 * recommendations or training decisions — those stay with the AI client.
 */
import type { UnitSystem } from './common.js';
import type {
  PhysicalProfile,
  ProfileNarrativeBlocks,
  MovementLimitationsContext,
  PlannedSession,
} from './profile.js';
import type { ExerciseSummary } from './logs.js';
import type { ReportKPI } from './reports.js';
import type { BreathCycle } from './sessions.js';

// ============================================================================
// Profile Context
// ============================================================================

export interface UserPreferences {
  /** Total session time in minutes (wall-clock, including warm-up and cooldown). */
  maxSessionMinutes: number;
}

export interface GenerationTrainingProgramConfig {
  /** What sessions make up a week, when the user has configured Training Availability. */
  weeklyPlan?: PlannedSession[];
}

export interface ProfileContext {
  userId: string;
  displayName?: string;
  unitSystem: UnitSystem;
  physical: PhysicalProfile;
  narrativeBlocks: ProfileNarrativeBlocks;
  movementLimitationsContext?: MovementLimitationsContext;
  trainingDays: string[];
  trainingProgram?: GenerationTrainingProgramConfig;
  defaultLocationId: string | null;
  preferences: UserPreferences;
}

// ============================================================================
// Equipment & Units
// ============================================================================

export interface EquipmentConfig {
  type?: string;
  weights?: number[];
  angles?: number[];
  available?: boolean;
}

export interface EquipmentContext {
  locationId: string;
  locationName: string;
  locationType: 'personal' | 'commercial' | 'hotel' | 'outdoor';
  equipment: Record<string, EquipmentConfig>;
  dumbbellLadder?: number[];
}

export interface UnitContext {
  system: UnitSystem;
  weight: 'lb' | 'kg';
  distance: 'mi' | 'km';
  height: 'ft' | 'cm';
}

// ============================================================================
// History
// ============================================================================

/**
 * One logged session of an exercise. Each measure is present only when it was
 * recorded: a run carries `distance`, `time` and `pace` and no `load` or `reps`.
 * Distance and pace are written in the person's current unit system.
 */
export interface ExerciseHistorySnapshot {
  date: string;
  /** Present when weight or reps were recorded; "bodyweight" when reps were recorded without weight. */
  load?: string;
  /** Present only when reps were recorded. */
  reps?: number;
  /** Present only when RPE was recorded. */
  rpe?: number;
  /** Number of sets logged. */
  sets?: number;
  /** Last set's distance, e.g. "4 mi" or "400 m". */
  distance?: string;
  /** Last set's time, e.g. "31:28". */
  time?: string;
  /** Last set's hold, e.g. "45s". */
  hold?: string;
  /** Pace over the sets that recorded both time and distance, e.g. "7:52 /mi". */
  pace?: string;
  /** The breath last logged, in seconds per segment; the shape a prescription's `breath` takes. */
  breath?: BreathCycle;
}

/**
 * An exercise's recent history for the AI. Each measure is present only when it
 * was recorded; an absent field means not recorded, never zero.
 */
export interface ExerciseHistorySummary {
  exercise: string;
  lastPerformed: string;
  /** Present when weight or reps were recorded; "bodyweight" when reps were recorded without weight. */
  lastLoad?: string;
  /** Present only when reps were recorded. */
  lastReps?: number;
  /** Number of sets in the most recent log. */
  lastSets?: number;
  /** Last set's distance, e.g. "4 mi" or "400 m". */
  lastDistance?: string;
  /** Last set's time, e.g. "31:28". */
  lastTime?: string;
  /** Last set's hold, e.g. "45s". */
  lastHold?: string;
  /** Pace over the most recent log's sets that recorded both time and distance. */
  lastPace?: string;
  /** The breath last logged, in seconds per segment; the shape a prescription's `breath` takes. */
  lastBreath?: BreathCycle;
  /** Mean RPE over the summarised sessions that recorded one; absent when none did, never 0. */
  avgRPE?: number;
  peakLoad?: string;
  peakReps?: number;
  peakDate?: string;
  recentSessions?: ExerciseHistorySnapshot[];
  volumeChange?: string;
  prAchieved?: boolean;
}

export interface ExerciseIndexLog {
  performed_at: string;
  exerciseIndex?: Record<string, ExerciseSummary>;
  unitSystem?: 'metric' | 'imperial';
}

/** Condensed from ExerciseProgressionRow — only the fields the AI needs. */
export interface ProgressionTrend {
  exercise: string;
  volumeChange: string;
  volumeChangeSentiment: 'positive' | 'neutral' | 'negative';
  sessions: string;
}

export interface ReportSummary {
  id: string;
  grade: string;
  periodStart: string;
  periodEnd: string;
  highlights: string[];
  focusAreas: string[];
  injuryStatus: string;
  kpis?: ReportKPI[];
  progressionTrends?: ProgressionTrend[];
  recommendations?: string[];
  blockRange?: string | null;
}

export interface HistoryContext {
  source: 'report' | 'logs';
  recentSessions: number;
  exerciseHistory: ExerciseHistorySummary[];
  reportSummary?: ReportSummary;
}

// ============================================================================
// Same-week sessions & continuity templates
// ============================================================================

export interface SameWeekSession {
  sessionId: string;
  title: string;
  scheduledFor: string;
  exercises: string[];
  /** Per-exercise set counts extracted from prescription (key = exercise name). */
  exerciseSets?: Record<string, number>;
  /**
   * This session's conditioning items, as prescribed. Weekly muscle volume counts
   * strength only, so this is where the week's conditioning load reaches the AI.
   * An item counts when its library exercise is `conditioning`, or when its own
   * log type is `conditioning` or `endurance` — so unlinked custom items such as
   * "Outdoor Run" are included. Absent when the session has none.
   */
  conditioning?: SameWeekConditioningItem[];
  /** How the session was logged. Absent when it has not been logged. */
  completion?: SameWeekCompletion;
}

export interface SameWeekConditioningItem {
  name: string;
  logType: Extract<DefaultLogType, 'conditioning' | 'endurance' | 'carry'>;
  prescription: Pick<
    CompactPrescription,
    'sets' | 'rpe' | 'timeSeconds' | 'distanceMeters' | 'distanceMiles' | 'restSeconds'
  >;
}

export type SameWeekCompletion = Pick<
  NonNullable<RecentSessionTemplate['completion']>,
  'status' | 'completionStatus' | 'sessionRpe' | 'painType'
>;

/**
 * One set whose numbers differ from the rest of its prescription. `set` counts
 * from 1; inside a superset or circuit it is the round. A value left out, or
 * null, is the base prescription's. Each entry carries at least one value.
 */
export interface SetOverride {
  set: number;
  weight?: number | string | null;
  reps?: number | string | null;
  rpe?: number | null;
}

export interface CompactPrescription {
  sets?: number | null;
  reps?: number | string | null;
  weight?: number | string | null;
  multiplier?: number | null;
  angle?: number | null;
  rpe?: number | null;
  timeSeconds?: number | null;
  holdSeconds?: number | null;
  distanceMeters?: number | null;
  distanceMiles?: number | null;
  restSeconds?: number | null;
  /** Sets that differ from the base, at most one per set. */
  setOverrides?: SetOverride[] | null;
}

export interface RecentSessionTemplateItem {
  kind: 'exercise' | 'superset' | 'circuit';
  name: string;
  link?: string | null;
  prescription?: CompactPrescription | null;
  /** The item was scheduled as a pass/fail test. Says nothing about whether it was passed. Absent: not a test. */
  test?: boolean;
  /**
   * Item-level notes, retained so a substituted exercise is visible as a
   * substitution rather than as a one-off entry for a new exercise plus an
   * unexplained gap in the original's streak. Bounded and present only for
   * items that actually carry notes.
   */
  notes?: string | null;
  children?: Array<{
    name: string;
    link?: string | null;
    prescription?: CompactPrescription | null;
    notes?: string | null;
  }> | null;
}

export type RecentSessionTextBlock =
  | { type: 'heading'; level: 2 | 3; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'bullets'; items: string[] }
  | { type: 'steps'; items: string[] }
  | { type: 'callout'; tone: 'info' | 'caution' | 'success'; text: string };

export interface RecentSessionTemplateSection {
  type: string;
  title: string;
  displayMode?: 'reference' | 'log' | null;
  textBlocks?: RecentSessionTextBlock[];
  items: RecentSessionTemplateItem[];
}

export interface RecentSessionTemplate {
  sessionId: string;
  title: string;
  scheduledFor: string | null;
  block?: number | null;
  week?: number | null;
  sessionType?: string | null;
  completion?: {
    status: 'planned' | 'logged';
    logId?: string;
    performedAt?: string;
    logKind?: 'quick' | 'full';
    signalCompleteness?: 'session-only' | 'set-level';
    completionStatus?: 'completed' | 'partial' | 'skipped';
    sessionRpe?: number;
    painType?: 'none' | 'soreness' | 'acute';
    skippedSections?: string[];
    /**
     * Session-level note the user wrote when logging. Free text: a deliberate
     * load or technique change, a substitution, a time constraint, how it felt.
     * Often the only record of *why* something deviated — structural signals
     * report what happened, not the reason.
     */
    notes?: string;
  };
  sections: RecentSessionTemplateSection[];
}

// ============================================================================
// Periodization
// ============================================================================

export interface PeriodizationSignals {
  current?: {
    block?: number;
    week?: number;
    weekInCycle?: number;
    cycleLength?: number;
    phase?: 'reset' | 'build' | 'peak' | 'deload';
  };
  lastDeload?: {
    block: number;
    week: number;
    scheduledFrom: string | null;
    scheduledTo: string | null;
    sessionIds: string[];
    detectedBy: Array<'cycle-position' | 'prescription-reduction' | 'low-rpe'>;
  };
  lastHardWeek?: {
    block: number;
    week: number;
    scheduledFrom: string | null;
    scheduledTo: string | null;
    sessionIds: string[];
    relation: 'pre-deload' | 'latest-non-deload';
  };
}

// ============================================================================
// Exercise Index
// ============================================================================

export type DefaultLogType =
  | 'strength'
  | 'isometric'
  | 'conditioning'
  | 'endurance'
  | 'carry'
  | 'mobility'
  | 'stretch'
  | 'breathwork';

export interface ExerciseEntry {
  name: string;
  equipment: string[];
  tags: string[];
  primary_muscles: string[];
  secondary_muscles: string[];
  movement_pattern: string | null;
  level: string | null;
  defaultLogType: DefaultLogType;
}

export interface ExerciseIndex {
  [slug: string]: ExerciseEntry;
}

/** Per-muscle-group weekly set count. */
export interface WeeklyMuscleVolume {
  muscle: string;
  /** All sets that touched this muscle: direct + indirect (unchanged meaning). */
  sets: number;
  sessions: number;
  /** Sets from exercises where this is a primary muscle — the work aimed at it. */
  directSets?: number;
  /** Sets from exercises where this is a secondary muscle — assisting work. */
  indirectSets?: number;
}

// ============================================================================
// Onboarding State
// ============================================================================

/** Metadata that helps AI clients distinguish absent profile data from user-confirmed settings. */
export interface OnboardingState {
  isZeroProfile: boolean;
  hasNarrativeContext: boolean;
  hasTrainingHistory: boolean;
  hasDefaultLocation: boolean;
  defaultedFields: string[];
  recentLogCount: number;
  recentSessionCount: number;
  lastContextWriteAt: string | null;
  staleContext: boolean;
}

// ============================================================================
// Generation Context
// ============================================================================

export interface GenerationContext {
  unitSystem: UnitSystem;
  units: UnitContext;
  /** Pre-formatted delimited block for prompt assembly. */
  userUnitsBlock: string;
  profile: ProfileContext;
  equipment: EquipmentContext;
  history: HistoryContext;
  onboardingState: OnboardingState;
  exercises: ExerciseIndex;
  sameWeekSessions: SameWeekSession[];
  recentSessionTemplates: RecentSessionTemplate[];
  weeklyVolume?: WeeklyMuscleVolume[];
  derivedBlock?: number;
  derivedWeek?: number;
  periodizationSignals?: PeriodizationSignals;
}
