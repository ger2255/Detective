// Core data model. Scenarios are pure data (see src/scenarios); the engine never hard-codes case content.

export type Category = 'forensics' | 'osint' | 'explorer' | 'mystery' | 'report';
export type Difficulty = 'Rookie' | 'Agent' | 'Expert';
export type Continent = 'Europe' | 'Asia' | 'Africa' | 'North America' | 'South America' | 'Oceania';

/** Where a task lives inside the workstation. */
export type ModuleId = 'case' | 'evidence' | 'analysis' | 'map' | 'timeline' | 'board' | 'report';

/** Scoring bucket, mapped to points in scoring/score.ts. */
export type ScoreKind = 'identification' | 'geo' | 'evidence' | 'timeline' | 'reasoning' | 'conclusion';

export interface LatLon {
  lat: number;
  lon: number;
}

export interface MetaField {
  id: string;
  key: string;
  value: string;
}

export interface Hotspot {
  id: string;
  /** Position in art pixels (art viewBox is 800x500). */
  x: number;
  y: number;
  r: number;
  label: string;
  detail: string;
}

export type EvidenceKind = 'photo' | 'document' | 'email' | 'metadata' | 'coordinates' | 'log' | 'map';

export interface Evidence {
  id: string;
  title: string;
  kind: EvidenceKind;
  summary: string;
  /** Illustration id from evidence/art. */
  art?: string;
  /** Paragraphs for documents and email bodies. */
  body?: string[];
  /** Key/value fields: EXIF, document properties, email headers. */
  fields?: MetaField[];
  /** Timestamped rows for logs. */
  rows?: { time: string; text: string; flag?: string }[];
  points?: (LatLon & { label: string })[];
  hotspots?: Hotspot[];
}

export interface Option {
  id: string;
  label: string;
  detail?: string;
  art?: string;
}

interface TaskBase {
  id: string;
  title: string;
  prompt: string;
  module: ModuleId;
  score: ScoreKind;
  /** Override the default points of the score kind. */
  points?: number;
  hints: string[];
  /** Evidence that helps with this task (shown as quick links). */
  evidenceRefs?: string[];
  /** Explanation shown after the task is solved or revealed. */
  explanation: string;
}

export interface ChoiceTask extends TaskBase {
  type: 'choice';
  options: Option[];
  correct: string[];
  /** Multi-select when true; the prompt should state how many to pick. */
  multi?: boolean;
}

export interface MapCountryTask extends TaskBase {
  type: 'mapCountry';
  /** ISO 3166-1 numeric ids as used by world-atlas (e.g. "392" = Japan). */
  correct: string[];
  focus?: LatLon & { zoom: number };
}

export interface MapPinTask extends TaskBase {
  type: 'mapPin';
  target: LatLon;
  radiusKm: number;
  focus?: LatLon & { zoom: number };
}

export interface MatchTask extends TaskBase {
  type: 'match';
  left: Option[];
  right: Option[];
  /** leftId -> rightId */
  pairs: Record<string, string>;
}

export interface TimelineTask extends TaskBase {
  type: 'timeline';
  items: Option[];
  /** Correct order of item ids (items are shown shuffled). */
  order: string[];
}

export interface FlagTask extends TaskBase {
  type: 'flag';
  items: { id: string; source: string; key: string; value: string }[];
  correct: string[];
}

export interface DeductionTask extends TaskBase {
  type: 'deduction';
  nodes: Option[];
  /** Required undirected links. */
  links: [string, string][];
}

export interface EliminationTask extends TaskBase {
  type: 'elimination';
  theories: Option[];
  /** The one theory that survives. */
  keep: string;
}

export type Task =
  | ChoiceTask
  | MapCountryTask
  | MapPinTask
  | MatchTask
  | TimelineTask
  | FlagTask
  | DeductionTask
  | EliminationTask;

export interface FinalReport {
  prompt: string;
  options: Option[];
  correct: string;
  /** Evidence that must support the conclusion. */
  requiredEvidence: string[];
  /** Evidence that may also be cited without penalty. */
  acceptableEvidence: string[];
  explanation: string;
}

export interface Scenario {
  id: string;
  caseNumber: string;
  title: string;
  location: string;
  region: Continent | 'Worldwide' | 'International';
  coords: LatLon;
  difficulty: Difficulty;
  categories: Category[];
  parMinutes: number;
  tagline: string;
  intro: string[];
  objectives: string[];
  coverArt: string;
  evidence: Evidence[];
  tasks: Task[];
  report: FinalReport;
  epilogue: string;
}

// ---------- Player state ----------

export type TaskStatus = 'open' | 'solved' | 'revealed';

export interface TaskState {
  status: TaskStatus;
  wrong: number;
  hints: number;
  earned: number;
  /** Last answer the player submitted (for restoring UI). */
  answer?: unknown;
}

export interface CaseSession {
  scenarioId: string;
  startedAt: number;
  elapsedMs: number;
  tasks: Record<string, TaskState>;
  relevant: string[];
  viewed: string[];
  hotspots: string[];
  boardLinks: [string, string][];
  submitted: boolean;
}

export type Grade = 'gold' | 'silver' | 'bronze' | 'none';

export interface ScoreBreakdown {
  correctness: number;
  correctnessMax: number;
  evidence: number;
  evidenceMax: number;
  reasoning: number;
  reasoningMax: number;
  conclusion: number;
  conclusionMax: number;
  timeBonus: number;
  timeBonusMax: number;
  hintPenalty: number;
  hintsUsed: number;
  wrongAnswers: number;
  total: number;
  max: number;
  percent: number;
  grade: Grade;
  conclusionCorrect: boolean;
  elapsedMs: number;
}

export interface CaseResult {
  scenarioId: string;
  bestScore: number;
  bestPercent: number;
  bestGrade: Grade;
  bestTimeMs: number;
  completions: number;
  last: ScoreBreakdown;
  completedAt: number;
}

export interface ExplorerResult {
  best: number;
  max: number;
  plays: number;
}

export interface Settings {
  sound: boolean;
  music: boolean;
  sfx: boolean;
  reducedMotion: boolean;
  textSize: 'normal' | 'large';
  /** Interface language. */
  language: 'he' | 'en';
}

export interface Stats {
  casesCompleted: number;
  hintsUsed: number;
  correctAnswers: number;
  wrongAnswers: number;
  playMs: number;
  evidenceOpened: number;
  hotspotsFound: number;
}

export interface SaveData {
  version: number;
  player: { name: string; createdAt: number } | null;
  tutorialDone: boolean;
  settings: Settings;
  currentMission: string | null;
  sessions: Record<string, CaseSession>;
  results: Record<string, CaseResult>;
  explorer: Partial<Record<Continent, ExplorerResult>>;
  achievements: Record<string, number>;
  stats: Stats;
}
