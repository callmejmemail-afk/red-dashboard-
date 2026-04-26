import View1Executive from "@/components/views/View1Executive";
import { aggregateView1, parseFilters } from "@/lib/aggregations";

export const dynamic = "force-dynamic";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ period?: string; channel?: string; platform?: string }>;
}) {
  const sp = await searchParams;
  const data = aggregateView1(parseFilters(sp));
  return <View1Executive data={data} />;
}
