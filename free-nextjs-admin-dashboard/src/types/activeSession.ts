export interface ActiveSession {
  refresh_token_id: number;
  device_id: string;
  device_name: string;
  ip_address?: string | null;
  login_time: string;
  elapsed_seconds: number;
  elapsed: string;
  expires_at: string;
}
