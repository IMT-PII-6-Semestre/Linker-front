import { ok, Result } from "@/core/error/result";
import { request } from "@/core/http/apiClient";
import { Session } from "@/features/auth/domain/session";
import { AdminRepository } from "../domain/adminRepository";
import {
  AdminMetrics,
  computeMetrics,
  PlatformSnapshot,
} from "../domain/metrics";

export class ApiAdminRepository implements AdminRepository {
  async metrics(session: Session): Promise<Result<AdminMetrics>> {
    const r = await request<PlatformSnapshot>(
      `/admin/snapshot`,
      { method: "GET" },
      session.token,
    );
    if (r.kind === "err") return r;
    return ok(computeMetrics(r.value));
  }
}
