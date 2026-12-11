type Stats = {
  totalDownloaded: number;
  totalUploaded: number;
  inProgress: number;
  failed: number;
};

export default function StatsCards({ stats }: { stats: Stats }) {
  const cards = [
    {
      title: "Downloaded",
      value: stats.totalDownloaded,
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
        </svg>
      ),
    },
    {
      title: "Uploaded",
      value: stats.totalUploaded,
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
        </svg>
      ),
    },
    {
      title: "In Progress",
      value: stats.inProgress,
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      title: "Failed",
      value: stats.failed,
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card, index) => (
        <div
          key={index}
          className="bg-white rounded-lg border border-[var(--border-primary)] p-4 hover:border-[var(--text-tertiary)] transition-colors"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="w-8 h-8 rounded-md bg-[var(--bg-hover)] flex items-center justify-center text-[var(--text-secondary)]">
              {card.icon}
            </div>
          </div>
          <div>
            <p className="text-xs text-[var(--text-secondary)] mb-1">{card.title}</p>
            <p className="text-2xl font-semibold text-[var(--text-primary)]">{card.value}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
