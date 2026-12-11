import { Job } from "../page";

export default function RecentActivity({ jobs }: { jobs: Job[] }) {
  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  const getActivityText = (job: Job) => {
    switch (job.status) {
      case "downloaded":
        return `Downloaded video from @${job.author || "user"}`;
      case "uploaded":
        return "Uploaded video to TikTok";
      case "failed":
        return `Failed: ${job.error || "Unknown error"}`;
      default:
        return `Processing @${job.author || "user"}`;
    }
  };

  if (jobs.length === 0) return null;

  return (
    <div className="bg-white rounded-lg border border-[var(--border-primary)]">
      <div className="px-4 py-3 border-b border-[var(--border-primary)]">
        <h2 className="text-sm font-semibold text-[var(--text-primary)]">Recent Activity</h2>
      </div>

      <div className="p-4">
        <div className="space-y-3">
          {jobs.map((job) => (
            <div key={job.id} className="flex items-start gap-3">
              <div className="w-1.5 h-1.5 rounded-full bg-[var(--text-tertiary)] mt-2 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm text-[var(--text-primary)]">{getActivityText(job)}</p>
                <p className="text-xs text-[var(--text-tertiary)] mt-0.5">{formatTime(job.timestamp)}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
