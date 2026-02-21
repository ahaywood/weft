import type { CredentialType } from '../constants';

// ============================================
// CORE ENTITIES
// ============================================

export interface User {
  id: string;
  email: string;
  logoutUrl?: string | null;
}

export interface Board {
  id: string;
  name: string;
  ownerId?: string;
  columns: Column[];
  toolConfig?: BoardToolConfig;
  createdAt: string;
  updatedAt: string;
}

export type ColumnType = 'backlog' | 'doing' | 'review' | 'done' | 'custom';

export interface Column {
  id: string;
  boardId: string;
  name: string;
  position: number;
  type: ColumnType;
}

export interface Task {
  id: string;
  columnId: string;
  boardId: string;
  title: string;
  description?: string;
  priority: TaskPriority;
  position: number;
  context?: TaskContext;
  scheduleConfig?: ScheduleConfig;
  parentTaskId?: string;
  runId?: string;
  autoStart: boolean;
  createdAt: string;
  updatedAt: string;
}

export type TaskPriority = 'low' | 'medium' | 'high' | 'critical';

// ============================================
// SCHEDULED TASKS
// ============================================

export interface ScheduleConfig {
  enabled: boolean;
  frequency: 'daily' | 'weekly' | 'custom';
  time: string;              // "05:00" (24-hour format)
  timezone: string;          // "America/Los_Angeles"
  daysOfWeek?: number[];     // For weekly: [0-6] where 0=Sun
  cron?: string;             // For custom: "0 5 * * *"
  targetColumnId: string;    // Where to create child tasks
}

export type ScheduledRunStatus = 'pending' | 'running' | 'completed' | 'failed';

export interface ScheduledRun {
  id: string;
  taskId: string;
  status: ScheduledRunStatus;
  startedAt?: string;
  completedAt?: string;
  tasksCreated: number;
  summary?: string;
  error?: string;
  createdAt: string;
  /** Historical record of child tasks created (preserved even after task deletion) */
  childTasksInfo?: Array<{ id: string; title: string }>;
}

// ============================================
// AGENT EXECUTION (Future-Ready)
// ============================================

export interface BoardToolConfig {
  tools: ToolDefinition[];
  credentials: CredentialRef[];
  sandboxConfig?: SandboxSettings;
}

export interface ToolDefinition {
  id: string;
  name: string;
  type: 'mcp' | 'api' | 'filesystem' | 'browser';
  config: {
    endpoint?: string;
    permissions?: string[];
    scope?: string;
  };
  enabled: boolean;
}

export interface CredentialRef {
  id: string;
  name: string;
  type: string;
  // Actual credentials stored encrypted separately
}

export interface BoardCredential {
  id: string;
  boardId: string;
  type: CredentialType;
  name: string;
  // Note: encrypted_value is never exposed to frontend
  metadata?: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface SandboxSettings {
  memoryLimitMb?: number;
  timeoutMs?: number;
  allowedDomains?: string[];
}

export interface TaskContext {
  instructions?: string;
  references?: string[];
  expectedOutputs?: string[];
  constraints?: string[];
  dependsOn?: string[];
}

// ============================================
// API TYPES
// ============================================

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: ApiError;
}

export interface ApiError {
  code: string;
  message: string;
}

// ============================================
// DIFF COMMENTS
// ============================================

export interface DiffComment {
  id: string;
  filePath: string;
  lineNumber: number;
  endLine?: number;  // For multi-line selections
  lineType: 'addition' | 'deletion' | 'context';
  content: string;
  kind?: 'comment' | 'suggestion';
  suggestion?: string;
}

// ============================================
// TEXT COMMENTS (for non-diff content)
// ============================================

export interface TextComment {
  id: string;
  lineStart: number;
  lineEnd: number;
  content: string;
}

// ============================================
// UI STATE
// ============================================

export interface DragState {
  isDragging: boolean;
  taskId: string | null;
  sourceColumnId: string | null;
}

export interface ColumnDragState {
  isDragging: boolean;
  columnId: string | null;
}

export interface BoardViewState {
  selectedBoardId: string | null;
  selectedTaskId: string | null;
  isCreatingTask: boolean;
  isEditingTask: boolean;
}

// ============================================
// MCP SERVER TYPES
// ============================================

export interface MCPServer {
  id: string;
  boardId: string;
  name: string;
  type: 'remote' | 'hosted';
  endpoint?: string;
  authType: 'none' | 'oauth' | 'api_key' | 'bearer';
  credentialId?: string;
  /** Transport type for remote servers. Defaults to 'streamable-http' */
  transportType?: 'streamable-http' | 'sse';
  enabled: boolean;
  status: 'connected' | 'disconnected' | 'error';
  /** URL patterns this MCP can enrich (for link pills) */
  urlPatterns?: MCPUrlPattern[];
  createdAt: string;
  updatedAt: string;
}

/** Link pill types for enriched URL display */
export type LinkPillType = 'google_doc' | 'google_sheet' | 'github_pr' | 'github_issue' | 'github_repo';

export interface MCPUrlPattern {
  /** Regex pattern to match URLs */
  pattern: string;
  /** Type of resource this pattern matches */
  type: LinkPillType;
  /** Tool name to call for fetching metadata */
  fetchTool: string;
}

export interface MCPTool {
  id: string;
  serverId: string;
  name: string;
  description?: string;
  inputSchema: JSONSchema;
  cachedAt: string;
}

export interface JSONSchema {
  type: 'object' | 'string' | 'number' | 'boolean' | 'array' | 'integer' | 'null';
  properties?: Record<string, JSONSchema>;
  required?: string[];
  items?: JSONSchema;
  description?: string;
  enum?: unknown[];
  default?: unknown;
  format?: string;
}

// ============================================
// WORKFLOW PLAN TYPES
// ============================================

export type WorkflowPlanStatus =
  | 'planning'
  | 'draft'
  | 'approved'
  | 'executing'
  | 'checkpoint'
  | 'completed'
  | 'failed';

export interface WorkflowArtifact {
  type: 'google_doc' | 'google_sheet' | 'gmail_message' | 'github_pr' | 'file' | 'other';
  url?: string;
  title?: string;
  description?: string;
  // Email content for inline viewing (gmail_message type)
  content?: {
    to?: string;
    cc?: string;
    bcc?: string;
    subject?: string;
    body?: string;
    sentAt?: string;
  };
}

export interface WorkflowResult {
  success: boolean;
  artifacts?: WorkflowArtifact[];
  stepResults?: Record<string, unknown>;
  error?: string;
}

export interface WorkflowPlan {
  id: string;
  taskId: string;
  boardId: string;
  status: WorkflowPlanStatus;
  summary?: string;
  generatedCode?: string;
  steps?: WorkflowStep[];
  currentStepIndex?: number;
  checkpointData?: Record<string, unknown>;
  result?: WorkflowResult;
  createdAt: string;
  updatedAt: string;
}

export type WorkflowStepType = 'tool_call' | 'checkpoint' | 'internal' | 'agent' | 'tool';
export type WorkflowStepStatus =
  | 'pending'
  | 'running'
  | 'completed'
  | 'failed'
  | 'awaiting_approval';

export interface WorkflowStep {
  id: string;
  name: string;
  type: WorkflowStepType;
  mcpServer?: string;
  toolName?: string;
  status: WorkflowStepStatus;
  startedAt?: string;
  completedAt?: string;
  durationMs?: number;
  result?: unknown;
  error?: string;
}

// ============================================
// WORKFLOW LOGS (Real-Time Observability)
// ============================================

export type WorkflowLogLevel = 'info' | 'warn' | 'error';

export interface WorkflowLogMetadata {
  type?: 'tool_call' | 'tool_result' | 'step_start' | 'step_end' | 'checkpoint' | 'workflow_complete' | 'workflow_error' | 'step_error' | 'agent_turn' | 'agent_stream';
  server?: string;
  tool?: string;
  args?: Record<string, unknown>;
  durationMs?: number;
  resultPreview?: string;
  stepIndex?: number;
  totalSteps?: number;
  artifactCount?: number;
  turnIndex?: number;
  text?: string;
}

export interface WorkflowLog {
  id: string;
  planId: string;
  stepId?: string;
  timestamp: string;
  level: WorkflowLogLevel;
  message: string;
  metadata?: WorkflowLogMetadata;
}

// Re-export constants for convenience
export { CREDENTIAL_TYPES, type CredentialType } from '../constants';
