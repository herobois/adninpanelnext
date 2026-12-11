"use client";

import { useState } from "react";
import Sidebar from "./components/Sidebar";
import StatsCards from "./components/StatsCards";
import VideoQueue from "./components/VideoQueue";
import RecentActivity from "./components/RecentActivity";

export type Job = {
  id: string;
  url: string;
  status: "pending" | "downloading" | "downloaded" | "uploading" | "uploaded" | "failed";
  progress: number;
  error?: string;
  videoPath?: string;
  author?: string;
  caption?: string;
  timestamp: number;
  size?: number;
  duration?: number;
};

export default function Dashboard() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);

  const stats = {
    totalDownloaded: jobs.filter((j) => j.status === "downloaded" || j.status === "uploaded").length,
    totalUploaded: jobs.filter((j) => j.status === "uploaded").length,
    inProgress: jobs.filter((j) => j.status === "downloading" || j.status === "uploading").length,
    failed: jobs.filter((j) => j.status === "failed").length,
  };

  const handleDownload = async () => {
    if (!url.trim()) return;

    const jobId = Date.now().toString();
    const newJob: Job = {
      id: jobId,
      url: url.trim(),
      status: "pending",
      progress: 0,
      timestamp: Date.now(),
    };

    setJobs((prev) => [newJob, ...prev]);
    setUrl("");
    setLoading(true);

    setJobs((prev) =>
      prev.map((j) => (j.id === jobId ? { ...j, status: "downloading" as const } : j))
    );

    try {
      const res = await fetch("/api/download", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url.trim(), jobId }),
      });

      const data = await res.json();

      if (data.success) {
        setJobs((prev) =>
          prev.map((j) =>
            j.id === jobId
              ? {
                  ...j,
                  status: "downloaded",
                  progress: 100,
                  videoPath: data.videoPath,
                  author: data.author,
                  caption: data.caption,
                  size: data.size || 0,
                  duration: data.duration || 0,
                }
              : j
          )
        );
      } else {
        setJobs((prev) =>
          prev.map((j) =>
            j.id === jobId ? { ...j, status: "failed", error: data.error } : j
          )
        );
      }
    } catch (error) {
      setJobs((prev) =>
        prev.map((j) =>
          j.id === jobId ? { ...j, status: "failed", error: String(error) } : j
        )
      );
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (jobId: string) => {
    setJobs((prev) =>
      prev.map((j) => (j.id === jobId ? { ...j, status: "uploading" as const, progress: 0 } : j))
    );

    try {
      const job = jobs.find((j) => j.id === jobId);
      if (!job?.videoPath) return;

      const res = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobId,
          videoPath: job.videoPath,
          caption: job.caption || "",
        }),
      });

      const data = await res.json();

      if (data.success) {
        setJobs((prev) =>
          prev.map((j) => (j.id === jobId ? { ...j, status: "uploaded", progress: 100 } : j))
        );
      } else {
        setJobs((prev) =>
          prev.map((j) => (j.id === jobId ? { ...j, status: "failed", error: data.error } : j))
        );
      }
    } catch (error) {
      setJobs((prev) =>
        prev.map((j) => (j.id === jobId ? { ...j, status: "failed", error: String(error) } : j))
      );
    }
  };

  const handleDelete = (jobId: string) => {
    setJobs((prev) => prev.filter((j) => j.id !== jobId));
  };

  return (
    <div className="flex h-screen bg-[var(--bg-page)]">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="bg-white border-b border-[var(--border-primary)] px-6 py-3.5">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-lg font-semibold text-[var(--text-primary)]">Dashboard</h1>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Manage your TikTok content workflow
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button className="relative p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] rounded-md transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
              </button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-6xl mx-auto space-y-6">
            {/* Stats */}
            <StatsCards stats={stats} />

            {/* Quick Download */}
            <div className="bg-white rounded-lg border border-[var(--border-primary)] p-4">
              <div className="flex items-center gap-2 mb-3">
                <svg className="w-4 h-4 text-[var(--text-secondary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
                </svg>
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">Download Video</h2>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleDownload()}
                  placeholder="https://www.tiktok.com/@user/video/123456789..."
                  className="flex-1 px-3 py-2 text-sm border border-[var(--border-primary)] rounded-md focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] focus:border-transparent"
                  disabled={loading}
                />
                <button
                  onClick={handleDownload}
                  disabled={loading || !url.trim()}
                  className="px-4 py-2 bg-[var(--accent-primary)] text-white text-sm font-medium rounded-md hover:bg-[var(--accent-hover)] disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
                >
                  {loading ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Processing</span>
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                      </svg>
                      <span>Download</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Video Queue */}
            <VideoQueue jobs={jobs} onUpload={handleUpload} onDelete={handleDelete} />

            {/* Recent Activity */}
            <RecentActivity jobs={jobs.slice(0, 10)} />
          </div>
        </main>
      </div>
    </div>
  );
}
