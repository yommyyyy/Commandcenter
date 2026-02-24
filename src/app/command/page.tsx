import { CommandCenter } from "@/components/command-center";
import { mockDaily, mockOverview } from "@/lib/mock";

export default function CommandPage() {
  return (
    <main className="min-h-dvh bg-neutral-950 text-neutral-100">
      <CommandCenter daily={mockDaily} overview={mockOverview} />
    </main>
  );
}
