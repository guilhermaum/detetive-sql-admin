export type Difficulty = "easy" | "medium" | "hard";

export interface CaseRecord {
  id: number;
  name: string;
  description: string;
  difficulty: Difficulty | string;
  database_file_path: string;
  database_image_path?: string | null;
  database_image_url?: string | null;
  created_at: string;
  level_count: number;
}

export interface LevelHelps {
  id?: number;
  level_id?: number;
  help_table: string;
  help_column: string;
  help_operation: string;
}

export interface LevelRecord {
  id: number;
  case_id: number;
  number: number;
  tips: string;
  problems: string;
  template: Record<string, unknown> | unknown[];
  created_at: string;
  helps: LevelHelps | null;
}

export interface CasePayload {
  name: string;
  description: string;
  difficulty: Difficulty;
  databaseFile?: File;
  databaseImage?: File;
}

export interface LevelPayload {
  number: number;
  tips: string;
  problems: string;
  template: Record<string, unknown> | unknown[];
  helps: Pick<LevelHelps, "help_table" | "help_column" | "help_operation">;
}

export interface QueryResponse {
  rows: Record<string, unknown>[];
  row_count: number;
  truncated: boolean;
}
