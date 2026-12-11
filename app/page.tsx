"use client";

import { useState } from "react";
import Sidebar from "./components/Sidebar";
import StatsCards from "./components/StatsCards";
import VideoQueue from "./components/VideoQueue";
import RecentActivity from "./components/RecentActivity";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useAuth } from "@/lib/auth-context";
import { downloadVideo } from "@/lib/api";

export type Job = {
  id: string;
  url: string;
  status: "pending" | "processing" | "completed" | "failed";
  progress: number;
  error?: string;
  logs?: string[];
  author?: string;
  caption?: string;
  timestamp: number;
  urlType?: "video" | "profile";
};

function DashboardContent() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const { logout } = useAuth();

  const stats = {
    totalDownloaded: jobs.filter((j) => j.status === "completed").length,
    totalUploaded: jobs.filter((j) => j.status === "completed").length,
    inProgress: jobs.filter((j) => j.status === "processing").length,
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
      logs: [],
    };

    setJobs((prev) => [newJob, ...prev]);
    setUrl("");
    setLoading(true);

    setJobs((prev) =>
      prev.map((j) => (j.id === jobId ? { ...j, status: "processing" as const } : j))
    );

    try {
      // Call the new /process endpoint for automatic workflow
      const API_KEY = process.env.NEXT_PUBLIC_API_KEY || '';
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://autotik-2.onrender.com';
      
      const response = await fetch(`${API_URL}/process`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': API_KEY,
        },
        body: JSON.stringify({ url: url.trim(), batch_size: 50 }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      const serverJobId = data.job_id;

      setJobs((prev) =>
        prev.map((j) =>
          j.id === jobId
            ? {
                ...j,
                urlType: data.url_type,
                logs: [`🎬 ${data.message}`],
              }
            : j
        )
      );

      // Stream real-time progress using SSE
      const eventSource = new EventSource(
        `${API_URL}/jobs/${serverJobId}/stream?${new URLSearchParams({ 'X-API-Key': API_KEY })}`
      );

      eventSource.onmessage = (event) => {
        const message = event.data;
        
        // Update logs
        setJobs((prev) =>
          prev.map((j) =>
            j.id === jobId
              ? {
                  ...j,
                  logs: [...(j.logs || []), message].slice(-20), // Keep last 20 logs
                }
              : j
          )
        );

        // Check for completion
        if (message.includes('completed') || message.includes('🎉')) {
          setJobs((prev) =>
            prev.map((j) =>
              j.id === jobId
                ? {
                    ...j,
                    status: "completed",
                    progress: 100,
                  }
                : j
            )
          );
          eventSource.close();
          setLoading(false);
        }

        // Check for failure
        if (message.includes('❌') || message.includes('Error')) {
          setJobs((prev) =>
            prev.map((j) =>
              j.id === jobId
                ? {
                    ...j,
                    status: "failed",
                    error: message,
                  }
                : j
            )
          );
          eventSource.close();
          setLoading(false);
        }
      };

      eventSource.onerror = (error) => {
        console.error('SSE Error:', error);
        eventSource.close();
        
        // Fallback: poll job status
        pollJobStatus(API_URL, API_KEY, serverJobId, jobId);
      };

    } catch (error: any) {
      setJobs((prev) =>
        prev.map((j) =>
          j.id === jobId ? { ...j, status: "failed", error: error.message || String(error) } : j
        )
      );
      setLoading(false);
    }
  };

  // Fallback polling if SSE fails
  const pollJobStatus = async (apiUrl: string, apiKey: string, serverJobId: string, localJobId: string) => {
    const pollInterval = setInterval(async () => {
      try {
        const response = await fetch(`${apiUrl}/jobs/${serverJobId}`, {
          headers: { 'X-API-Key': apiKey },
        });
        
        if (response.ok) {
          const data = await response.json();
          
          setJobs((prev) =>
            prev.map((j) =>
              j.id === localJobId
                ? {
                    ...j,
                    status: data.status === 'completed' ? 'completed' : data.status === 'failed' ? 'failed' : 'processing',
                    progress: data.progress?.current || 0,
                    logs: [...(j.logs || []), data.message],
                  }
                : j
            )
          );

          if (data.status === 'completed' || data.status === 'failed') {
            clearInterval(pollInterval);
            setLoading(false);
          }
        }
      } catch (error) {
        console.error('Polling error:', error);
      }
    }, 2000);

    // Stop polling after 10 minutes
    setTimeout(() => clearInterval(pollInterval), 600000);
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
              <button
                onClick={logout}
                className="px-3 py-1.5 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] rounded-md transition-colors flex items-center gap-2"
                title="Logout"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                Logout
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
            <VideoQueue jobs={jobs} onDelete={handleDelete} />

            {/* Recent Activity */}
            <RecentActivity jobs={jobs.slice(0, 10)} />
          </div>
        </main>
      </div>
    </div>
  );
}

export default function Dashboard() {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  );
}
