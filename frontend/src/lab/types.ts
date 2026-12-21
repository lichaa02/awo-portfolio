export type Lang = "es" | "en";
export type Task = "campaign" | "report" | "requests";
export type Area = "marketing" | "sales" | "admin" | "ops" | "support" | "lead";
export type Category = "ai" | "docs" | "data" | "chat" | "creative" | "other";
export type Config = {
  task: Task;
  size: string;
  areas: Area[];
  owner: Area;
  reviewer: Area;
  tools: string[];
  primary: Partial<Record<Category, string>>;
  blocked: string[];
  destination: string;
  manual: boolean;
  strict: boolean;
  other: Category;
};
export type Model = {
  lang: Lang;
  c: Config;
  title: string;
  skill: string;
  skills: string[];
  brief: string;
  expected: string;
  exception: string;
  rule: string;
  input: string;
  owner: string;
  reviewer: string;
  approver: string;
  solo: boolean;
  primary: Partial<Record<Category, string>>; // tool ids
  ai: string;
  repository: string;
  destination: string;
  data: string; // display names incl manual/fallback
  sources: string[]; // tool ids authorized & relevant
  available: string[]; // ids unused or blocked
  active: string[]; // ids all participating incl ai + destination
  missing: boolean; // manual option needed
  area: (a: Area) => string;
  name: (id: string) => string;
  use: (id: string) => string;
  status: (id: string) => string;
};
