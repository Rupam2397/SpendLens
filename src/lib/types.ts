
export type Workload = {
  id: string;
  name: string;
  provider: string;
  model: string;
  requests: number;
  inputTokens: number;
  outputTokens: number;
  task: string;
  quality: string;
  cache: number;
  batch: number;
  committedCapacity?: boolean;
};
