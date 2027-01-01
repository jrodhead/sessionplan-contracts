/**
 * Performance log content (perf-2 format) and the computed performance summary
 * the API assembles for AI report generation.
 */
import type { UnitSystem } from './common.js';
import type { LinkedSessionProvenance } from './public-catalogs.js';
import type { BreathCycle } from './sessions.js';

// ============================================================================
// Core Performance Log Types (perf-2 format)
// ============================================================================

/** Performance data for a single exercise in one round/set. */
export interface ExercisePerformance {
  key: string;
  name: string;
  weight?: number;
  angle?: number;
  multiplier?: number;
  reps?: number;
  rpe?: number;
  timeSeconds?: number;
  holdSeconds?: number;
  distanceMeters?: number;
  distanceMiles?: number;
  side?: 'L' | 'R' | 'B';
  tempo?: string;
  /** The pace actually breathed, on a breathwork row. */
  breath?: BreathCycle;
  completed?: boolean;
  notes?: string;
}

/** One set of a standalone exercise. */
export interface SetEntry {
  set?: number;
  weight?: number;
  angle?: number;
  multiplier?: number;
  reps?: number;
  rpe?: number;
  timeSeconds?: number;
  holdSeconds?: number;
  distanceMeters?: number;
  distanceMiles?: number;
  side?: 'L' | 'R' | 'B';
  tempo?: string;
  /** The pace actually breathed, on a breathwork row. */
  breath?: BreathCycle;
  restSeconds?: number;
  completed?: boolean;
  notes?: string;
}

/** One complete round through a superset or circuit. */
export interface Round {
  round: number;
  prescribedRestSeconds?: number;
  actualRestSeconds?: number;
  notes?: string;
  exercises: ExercisePerformance[];
}

/** Whether the standard of a pass/fail test was met. */
export type TestResult = 'passed' | 'not_passed';

/** Session item: standalone exercise, superset, or circuit. */
export interface PerformanceItem {
  kind: 'exercise' | 'superset' | 'circuit';
  name: string;
  key?: string;
  notes?: string;
  /**
   * The result of a test, on a standalone exercise with at least one set.
   * Absent means none was recorded, never that the test was failed.
   */
  testResult?: TestResult;
  sets?: SetEntry[];
  rounds?: Round[];
}

/** Section categories in a performance log. */
export type SectionType =
  | 'Warm-up'
  | 'Main Work'
  | 'Strength'
  | 'Conditioning'
  | 'Accessory/Core'
  | 'Cooldown/Recovery'
  | 'Recovery'
  | 'Mobility';

/** Section within a performance log. */
export interface PerformanceSection {
  type: SectionType;
  title: string;
  notes?: string;
  items: PerformanceItem[];
}

/** Pre-computed summary for fast queries. */
export interface ExerciseSummary {
  name: string;
  angle?: number;
  sectionType?: SectionType;
  sectionPath?: string;
  totalSets: number;
  totalRounds: number;
  totalReps?: number;
  avgRpe?: number;
  maxWeight?: number;
  totalVolume: number;
  /** Seconds of time recorded across the counted sets. Absent when none was recorded. */
  totalTimeSeconds?: number;
  /** Seconds of hold recorded across the counted sets. Absent when none was recorded. */
  totalHoldSeconds?: number;
  /** Metres recorded across the counted sets (miles converted). Absent when none was recorded. */
  totalDistanceMeters?: number;
  /** Time of the sets that recorded both time and distance — the only sets pace is computed from. */
  pacedTimeSeconds?: number;
  /** Distance in metres of the sets that recorded both time and distance. */
  pacedDistanceMeters?: number;
  /** The breath of the last counted set or round that recorded one. Absent when none did. */
  lastBreath?: BreathCycle;
  jsonPaths?: string[];
}

/** Full performance log content (perf-2 format). */
export interface PerformanceLogContent {
  version: 'perf-2';
  unitSystem?: UnitSystem;
  sessionFile: string;
  workspaceId?: string;
  personaId?: string;
  userId?: string;
  teamIds?: string[];
  timestamp: string;
  date?: string;
  title?: string;
  block?: number;
  week?: number;
  notes?: string;
  quickLog?: boolean;
  completionStatus?: 'completed' | 'partial' | 'skipped';
  sessionRpe?: number;
  painType?: 'none' | 'soreness' | 'acute';
  skippedSections?: string[];
  linkedSessionProvenance?: LinkedSessionProvenance;
  device?: Record<string, unknown>;
  sections: PerformanceSection[];
  exerciseIndex?: Record<string, ExerciseSummary>;
}

// ============================================================================
// Request & Response Types
// ============================================================================

/** Request body for creating a performance log. */
export interface CreateLogRequest {
  session_id?: string;
  performed_at?: string;
  content: PerformanceLogContent;
  notes?: string;
}

/** Request body for updating a performance log. */
export interface UpdateLogRequest {
  performed_at?: string;
  content?: PerformanceLogContent;
  notes?: string;
}

/** Performance log as stored in the database / returned for a single log. */
export interface PerformanceLogRow {
  id: string;
  user_id: string;
  workspace_id: string;
  session_id: string | null;
  performed_at: string;
  content: PerformanceLogContent;
  exercise_index: Record<string, ExerciseSummary> | null;
  notes: string | null;
  created_at: string;
  updated_at?: string;
}

/** Summary view of a log in list responses. */
export interface LogSummary {
  id: string;
  user_id: string;
  session_id: string | null;
  performed_at: string;
  title: string | null;
  exercise_count: number;
  total_volume: number;
  avg_rpe: number | null;
  notes: string | null;
  unitSystem?: UnitSystem;
  quickLog?: boolean;
  completionStatus?: 'completed' | 'partial' | 'skipped';
  painType?: 'none' | 'soreness' | 'acute';
}

/** List logs response with cursor pagination. */
export interface ListLogsResponse {
  data: LogSummary[];
  pagination: {
    cursor: string | null;
    has_more: boolean;
  };
}

// ============================================================================
// Performance Summary (computed by API for AI input)
// ============================================================================

/** Volume trend for a single exercise. */
export interface ExerciseVolumeTrend {
  exercise: string;
  firstSession: {
    load: string;
    reps: number;
    date: string;
  };
  lastSession: {
    load: string;
    reps: number;
    date: string;
  };
  totalVolume: number;
  sessions: number;
}

/** Personal record achievement. */
export interface PRRecord {
  exercise: string;
  achievement: string;
  date: string;
}

/** Exercise frequency data. */
export interface ExerciseFrequencyItem {
  exercise: string;
  count: number;
  lastPerformed: string;
}

/** Block-specific info (for block-progression programs). */
export interface BlockInfo {
  range: string;
  weekRange?: string;
  deloadWeeks: string[];
}

/** Per-muscle-group volume rollup (weekly hard sets). */
export interface MuscleGroupVolume {
  muscle: string;
  totalSets: number;
  weeklySets: number;
}

/** Complete performance summary sent to AI for report generation. */
export interface PerformanceSummary {
  sessionCount: number;
  adherence: number;
  /**
   * Mean of the range's set and round RPEs; a quick log's sessionRpe is not counted.
   * Absent when no set or round in the range recorded one, never 0.
   */
  avgRPE?: number;
  volumeTrends: ExerciseVolumeTrend[];
  prs: PRRecord[];
  exerciseFrequency: ExerciseFrequencyItem[];
  blockInfo?: BlockInfo;
  muscleGroupVolume: MuscleGroupVolume[];
}
