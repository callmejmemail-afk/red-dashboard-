import View2Channel from "@/components/views/View2Channel";
import { aggregateView2, parseFilters } from "@/lib/aggregations";

export const dynamic = "force-dynamic";

export default async function ChannelPage({
  searchParams,
}: {
  searchParams: Promise<{ period?: string; channel?: string; platform?: string }>;
}) {
  const sp = await searchParams;
  const data = aggregateView2(parseFilters(sp));
  return <View2Channel data={data} />;
}
