import { buildLlmsText } from "@/lib/llms";
import { contentRepository } from "@/server/content";

export async function GET(): Promise<Response> {
  const [profile, works] = await Promise.all([
    contentRepository.getProfile("en"),
    contentRepository.listWorks("en"),
  ]);

  return new Response(buildLlmsText(profile, works), {
    headers: {
      "Cache-Control": "public, max-age=0, s-maxage=86400",
      "Content-Type": "text/plain; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
