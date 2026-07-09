import type { ImportResponse } from "./types";

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000";

export async function importCsv(
  file: File,
  onUploadProgress?: (pct: number) => void
): Promise<ImportResponse> {
  const formData = new FormData();
  formData.append("file", file);

  // Use XHR instead of fetch so we can report real upload progress.
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${API_BASE_URL}/api/leads/import`);

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onUploadProgress) {
        onUploadProgress(Math.round((e.loaded / e.total) * 100));
      }
    };

    xhr.onload = () => {
      try {
        const json = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve(json as ImportResponse);
        } else {
          reject(new Error(json.error || `Import failed with status ${xhr.status}`));
        }
      } catch {
        reject(new Error(`Unexpected server response (status ${xhr.status})`));
      }
    };

    xhr.onerror = () => reject(new Error("Network error while contacting the import server."));

    xhr.send(formData);
  });
}
