import { NextRequest, NextResponse } from "next/server";
import { exec } from "child_process";
import { promisify } from "util";
import path from "path";
import fs from "fs/promises";

const execAsync = promisify(exec);

export async function POST(request: NextRequest) {
  try {
    const { jobId, videoPath, caption } = await request.json();

    if (!jobId || !videoPath) {
      return NextResponse.json(
        { success: false, error: "jobId and videoPath required" },
        { status: 400 }
      );
    }

    const fullVideoPath = path.join(process.cwd(), "..", videoPath);

    // Verify file exists
    try {
      await fs.access(fullVideoPath);
    } catch {
      return NextResponse.json(
        { success: false, error: "Video file not found" },
        { status: 404 }
      );
    }

    // Path to the upload script
    const uploadScriptPath = path.join(
      process.cwd(),
      "..",
      "tiktok_uploader.py"
    );
    const venvPython = path.join(
      process.cwd(),
      "..",
      ".venv",
      "bin",
      "python"
    );

    // Run the Python uploader
    const { stdout, stderr } = await execAsync(
      `"${venvPython}" "${uploadScriptPath}" "${fullVideoPath}" "${caption.replace(/"/g, '\\"')}"`,
      {
        cwd: path.join(process.cwd(), ".."),
        timeout: 300000, // 5 minutes
      }
    );

    console.log("Upload output:", stdout);
    if (stderr) console.error("Upload stderr:", stderr);

    // Check if upload was successful
    if (stdout.includes("✓") || stdout.includes("success")) {
      return NextResponse.json({
        success: true,
        message: "Video uploaded successfully",
      });
    } else {
      return NextResponse.json(
        {
          success: false,
          error: "Upload failed - check server logs",
        },
        { status: 500 }
      );
    }
  } catch (error: any) {
    console.error("Upload error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Upload failed",
      },
      { status: 500 }
    );
  }
}
