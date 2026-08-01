import { CandidateDetailPageSkeleton } from "@/components/skeletons";
import { AppHeader } from "@/components/app-header";

export default function CandidateDetailLoading() {
  return (
    <div className="min-h-screen">
      <AppHeader />
      <CandidateDetailPageSkeleton />
    </div>
  );
}
