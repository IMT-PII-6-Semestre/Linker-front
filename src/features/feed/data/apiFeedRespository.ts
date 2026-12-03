import type { Result } from "@/core/error/result";
import { request } from "@/core/http/apiClient";
import type { Session } from "@/features/auth/domain/session";

import type {
  FeedFilters,
  FeedPost,
  SwipeDirection,
  SwipeResult,
} from "../domain/feed";
import type { FeedRepository } from "../domain/feedRepository";

export class ApiFeedRepository implements FeedRepository {
  list(params: {
    session: Session;
    filters: FeedFilters;
  }): Promise<Result<FeedPost[]>> {
    // 7.2
    const qs = new URLSearchParams();
    if (params.filters.query) qs.append("query", params.filters.query);
    if (params.filters.uf) qs.append("uf", params.filters.uf);
    if (params.filters.vagaId) qs.append("vagaId", params.filters.vagaId);
    return request<FeedPost[]>(
      `/feed?${qs}`,
      { method: "GET" },
      params.session.token,
    );
  }

  swipe(params: {
    session: Session;
    post: FeedPost;
    direction: SwipeDirection;
    vagaId: string | null;
  }): Promise<Result<SwipeResult>> {
    // 7.3
    return request<SwipeResult>(
      `/swipe`,
      {
        method: "POST",
        body: JSON.stringify({
          direction: params.direction,
          vagaId: params.vagaId,
          postId: params.post.id,
        }),
      },
      params.session.token,
    );
  }
}
