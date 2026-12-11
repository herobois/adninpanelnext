import { Job } from "../page";

type Props = {
  jobs: Job[];
  onUpload: (jobId: string) => void;
  onDelete: (jobId: string) => void;
};

export default function VideoQueue({ jobs, onUpload, onDelete }: Props) {
  const getStatusConfig = (status: Job["status"]) => {
    switch (status) {
      case "pending":
        return { label: "Pending", color: "text-[var(--text-tertiary)] bg-[var(--bg-hover)]" };
      case "downloading":
        return { label: "Downloading", color: "text-[var(--accent-primary)] bg-[var(--accent-light)]" };
      case "downloaded":
        return { label: "Downloaded", color: "text-[var(--success)] bg-[var(--success-light)]" };
      case "uploading":
        return { label: "Uploading", color: "text-[var(--accent-primary)] bg-[var(--accent-light)]" };
      case "uploaded":
        return { label: "Uploaded", color: "text-[var(--success)] bg-[var(--success-light)]" };
      case "failed":
        return { label: "Failed", color: "text-[var(--error)] bg-[var(--error-light)]" };
    }
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    
    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return date.toLocaleDateString();
  };

  if (jobs.length === 0) {
    return (
      <div className="bg-white rounded-lg border border-[var(--border-primary)] p-12">
        <div className="text-center">
          <div className="w-12 h-12 mx-auto bg-[var(--bg-hover)] rounded-lg flex items-center justify-center mb-3">
            <svg className="w-6 h-6 text-[var(--text-tertiary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
            </svg>
          </div>
          <h3 className="text-sm font-medium text-[var(--text-primary)] mb-1">No videos yet</h3>
          <p className="text-sm text-[var(--text-secondary)]">Start by pasting a TikTok URL above</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-[var(--border-primary)]">
      <div className="px-4 py-3 border-b border-[var(--border-primary)]">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">Video Queue</h2>
          <span className="text-xs text-[var(--text-secondary)]">{jobs.length} videos</span>
        </div>
      </div>

      <div className="divide-y divide-[var(--border-primary)]">
        {jobs.map((job) => {
          const statusConfig = getStatusConfig(job.status);
          return (
            <div key={job.id} className="p-4 hover:bg-[var(--bg-hover)] transition-colors">
              <div className="flex items-start gap-3">
                {/* Thumbnail */}
                <div className="w-16 h-16 rounded bg-[var(--bg-hover)] flex-shrink-0 flex items-center justify-center">
                  <svg className="w-6 h-6 text-[var(--text-tertiary)]" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${statusConfig.color}`}>
                      {statusConfig.label}
                    </span>
                    {job.author && (
                      <span className="text-xs font-medium text-[var(--text-primary)]">@{job.author}</span>
                    )}
                    <span className="text-xs text-[var(--text-tertiary)]">{formatDate(job.timestamp)}</span>
                  </div>
                  <p className="text-sm text-[var(--text-secondary)] truncate mb-1">{job.url}</p>
                  {job.caption && (
                    <p className="text-sm text-[var(--text-primary)] line-clamp-2">{job.caption}</p>
                  )}
                  {job.error && (
                    <p className="text-sm text-[var(--error)] mt-1">{job.error}</p>
                  )}

                  {/* Progress Bar */}
                  {(job.status === "downloading" || job.status === "uploading") && (
                    <div className="mt-2">
                      <div className="relative h-1 bg-[var(--bg-hover)] rounded-full overflow-hidden">
                        <div
                          className="absolute inset-y-0 left-0 bg-[var(--accent-primary)] rounded-full transition-all duration-300"
                          style={{ width: `${job.progress}%` }}
                        ></div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2">
                  {job.status === "downloaded" && (
                    <button
                      onClick={() => onUpload(job.id)}
                      className="px-3 py-1.5 bg-[var(--accent-primary)] text-white text-sm font-medium rounded-md hover:bg-[var(--accent-hover)] transition-colors"
                    >
                      Upload
                    </button>
                  )}
                  <button
                    onClick={() => onDelete(job.id)}
                    className="p-1.5 text-[var(--text-tertiary)] hover:text-[var(--error)] hover:bg-[var(--error-light)] rounded-md transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
