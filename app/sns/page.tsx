import View3SNS from "@/components/views/View3SNS";
import { aggregateView3, parseFilters } from "@/lib/aggregations";

export const dynamic = "force-dynamic";

export default async function SNSPage({
  searchParams,
}: {
  searchParams: Promise<{ period?: string; channel?: string; platform?: string }>;
}) {
  const sp = await searchParams;
  const data = aggregateView3(parseFilters(sp));
  return <View3SNS data={data} />;
}
