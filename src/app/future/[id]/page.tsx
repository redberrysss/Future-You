import { FutureDetail } from "@/components/future/FutureDetail";

export default async function FutureRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <FutureDetail fromId={id} />;
}