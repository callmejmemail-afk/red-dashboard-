import View4Review from "@/components/views/View4Review";
import { aggregateView4, parseFilters } from "@/lib/aggregations";

export const dynamic = "force-dynamic";

export default async function ReviewPage({
  searchParams,
}: {
  searchParams: Promise<{ period?: string; channel?: string; platform?: string }>;
}) {
  const sp = await searchParams;
  const data = aggregateView4(parseFilters(sp));
  return <View4Review data={data} />;
}
