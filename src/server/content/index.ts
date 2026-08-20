import type { ContentRepository } from "@/domain/content";

import { MockContentRepository } from "./mock-content-repository";

export { MockContentRepository } from "./mock-content-repository";

export const contentRepository: ContentRepository = new MockContentRepository();

export function getContentRepository(): ContentRepository {
  return contentRepository;
}
