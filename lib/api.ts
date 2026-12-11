const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

function getHeaders(apiKey?: string): HeadersInit {
  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };
  
  // Try to get API key from parameter, session storage, or env
  const key = apiKey || (typeof window !== 'undefined' ? sessionStorage.getItem("tiktok_auth_session") : null) || process.env.NEXT_PUBLIC_API_KEY;
  
  if (key) {
    headers["X-API-Key"] = key;
  }
  
  return headers;
}

export async function downloadVideo(videoUrl: string, apiKey?: string) {
  const response = await fetch(`${API_URL}/download`, {
    method: "POST",
    headers: getHeaders(apiKey),
    body: JSON.stringify({ video_url: videoUrl }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: response.statusText }));
    throw new Error(error.detail || `API error: ${response.statusText}`);
  }

  return response.json();
}

export async function automateProfile(profileUrl: string, maxVideos: number = 10, apiKey?: string) {
  const response = await fetch(`${API_URL}/profile/automate`, {
    method: "POST",
    headers: getHeaders(apiKey),
    body: JSON.stringify({
      profile_url: profileUrl,
      max_videos: maxVideos,
    }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: response.statusText }));
    throw new Error(error.detail || `API error: ${response.statusText}`);
  }

  return response.json();
}

export async function getJobStatus(jobId: string, apiKey?: string) {
  const response = await fetch(`${API_URL}/jobs/${jobId}`, {
    headers: getHeaders(apiKey),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: response.statusText }));
    throw new Error(error.detail || `API error: ${response.statusText}`);
  }

  return response.json();
}

export async function healthCheck() {
  const response = await fetch(`${API_URL}/health`);
  return response.ok;
}
