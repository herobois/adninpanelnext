import { NextRequest, NextResponse } from "next/server";
import { exec } from "child_process";
import { promisify } from "util";
import path from "path";
import fs from "fs/promises";

const execAsync = promisify(exec);

export async function POST(request: NextRequest) {
  try {
    const { url, jobId } = await request.json();

    if (!url || !jobId) {
      return NextResponse.json(
        { success: false, error: "URL and jobId required" },
        { status: 400 }
      );
    }

    // Path to the Python script
    const scriptPath = path.join(
      process.cwd(),
      "..",
      "tiktok_downloader.py"
    );
    const venvPython = path.join(
      process.cwd(),
      "..",
      ".venv",
      "bin",
      "python"
    );

    // Run the Python downloader
    const { stdout, stderr } = await execAsync(
      `"${venvPython}" "${scriptPath}" "${url}"`,
      {
        cwd: path.join(process.cwd(), ".."),
        timeout: 180000, // 3 minutes
      }
    );

    console.log("Python output:", stdout);
    if (stderr) console.error("Python stderr:", stderr);

    // Parse the output to extract metadata
    const authorMatch = stdout.match(/Author\s*:\s*@(\S+)/);
    const captionMatch = stdout.match(/Caption\s*:\s*(.+)/);
    const fileMatch = stdout.match(/tiktok_([^_]+)_(\d+)\.mp4/);

    if (!fileMatch) {
      return NextResponse.json(
        {
          success: false,
          error: "Download failed - no video file created",
        },
        { status: 500 }
      );
    }

    const videoFileName = fileMatch[0];
    const videoPath = path.join(process.cwd(), "..", videoFileName);

    // Verify file exists
    try {
      await fs.access(videoPath);
    } catch {
      return NextResponse.json(
        {
          success: false,
          error: "Video file not found after download",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      videoPath: videoFileName,
      author: authorMatch ? authorMatch[1] : "unknown",
      caption: captionMatch ? captionMatch[1].trim() : "",
    });
  } catch (error: any) {
    console.error("Download error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Download failed",
      },
      { status: 500 }
    );
  }
}
