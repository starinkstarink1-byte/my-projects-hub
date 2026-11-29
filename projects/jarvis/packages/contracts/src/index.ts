export type HealthStatus = "ok" | "degraded";

export interface HealthResponse {
  service: "jarvis-api";
  status: HealthStatus;
  timestamp: string;
}

export interface ReadinessResponse {
  service: "jarvis-api";
  ready: boolean;
  checks: {
    database: "connected" | "not_configured" | "unavailable";
  };
  timestamp: string;
}

export const API_VERSION = "v1" as const;
