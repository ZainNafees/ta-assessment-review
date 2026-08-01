import { CandidatesPageSkeleton } from "@/components/skeletons";
import { AppHeader } from "@/components/app-header";

export default function CandidatesLoading() {
  return (
    <div className="min-h-screen">
      <AppHeader />
      <CandidatesPageSkeleton />
    </div>
  );
}
