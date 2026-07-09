// Google Workspace API helper client-side functions

export interface DriveFile {
  id: string;
  name: string;
  mimeType: string;
  modifiedTime: string;
  size?: string;
  webViewLink?: string;
}

// 1. GOOGLE DRIVE API FUNCTIONS

// List files from Google Drive
export async function listDriveFiles(token: string, search?: string): Promise<DriveFile[]> {
  try {
    let query = "trashed = false";
    if (search) {
      // Escape single quotes for safety
      const escapedSearch = search.replace(/'/g, "\\'");
      query += ` and name contains '${escapedSearch}'`;
    }

    const url = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(
      query
    )}&orderBy=modifiedTime desc&fields=files(id, name, mimeType, modifiedTime, size, webViewLink)&pageSize=30`;

    const res = await fetch(url, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error?.message || `HTTP error! status: ${res.status}`);
    }

    const data = await res.json();
    return data.files || [];
  } catch (error) {
    console.error("Error in listDriveFiles:", error);
    throw error;
  }
}

// Upload a text or HTML file to Google Drive (Two-Step simple upload)
export async function uploadToDrive(
  token: string,
  name: string,
  mimeType: string,
  content: string
): Promise<DriveFile> {
  try {
    // Step 1: Create metadata to get fileId
    const metadataUrl = "https://www.googleapis.com/drive/v3/files";
    const metaRes = await fetch(metadataUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name,
        mimeType,
      }),
    });

    if (!metaRes.ok) {
      const errData = await metaRes.json().catch(() => ({}));
      throw new Error(`Meta creation failed: ${errData.error?.message || metaRes.statusText}`);
    }

    const fileMeta = await metaRes.json();
    const fileId = fileMeta.id;

    // Step 2: Upload media content to the file ID
    const mediaUrl = `https://www.googleapis.com/upload/drive/v3/files/${fileId}?uploadType=media`;
    const mediaRes = await fetch(mediaUrl, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": mimeType,
      },
      body: content,
    });

    if (!mediaRes.ok) {
      const errData = await mediaRes.json().catch(() => ({}));
      throw new Error(`Media content upload failed: ${errData.error?.message || mediaRes.statusText}`);
    }

    return await mediaRes.json();
  } catch (error) {
    console.error("Error in uploadToDrive:", error);
    throw error;
  }
}

// Delete a file from Google Drive
export async function deleteFromDrive(token: string, fileId: string): Promise<boolean> {
  try {
    const url = `https://www.googleapis.com/drive/v3/files/${fileId}`;
    const res = await fetch(url, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error?.message || `Failed to delete file! status: ${res.status}`);
    }

    return true;
  } catch (error) {
    console.error("Error in deleteFromDrive:", error);
    throw error;
  }
}

// 2. GMAIL API FUNCTIONS

// Format RFC 822 Email Message in base64url encoding
function formatEmailRaw(recipient: string, subject: string, htmlBody: string): string {
  const email = [
    `To: ${recipient}`,
    "Content-Type: text/html; charset=utf-8",
    "MIME-Version: 1.0",
    `Subject: ${subject}`,
    "",
    htmlBody
  ].join("\n");

  // base64url encode safe for Gmail API
  return btoa(unescape(encodeURIComponent(email)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

// Send an email via Gmail API
export async function sendGmail(
  token: string,
  recipient: string,
  subject: string,
  htmlBody: string
): Promise<any> {
  try {
    const raw = formatEmailRaw(recipient, subject, htmlBody);
    const url = "https://gmail.googleapis.com/gmail/v1/users/me/messages/send";
    
    const res = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ raw }),
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error?.message || `Gmail send failed! status: ${res.status}`);
    }

    return await res.json();
  } catch (error) {
    console.error("Error in sendGmail:", error);
    throw error;
  }
}

// Create a draft email in Gmail
export async function createGmailDraft(
  token: string,
  recipient: string,
  subject: string,
  htmlBody: string
): Promise<any> {
  try {
    const raw = formatEmailRaw(recipient, subject, htmlBody);
    const url = "https://gmail.googleapis.com/gmail/v1/users/me/drafts";

    const res = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message: { raw }
      }),
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error?.message || `Gmail draft creation failed! status: ${res.status}`);
    }

    return await res.json();
  } catch (error) {
    console.error("Error in createGmailDraft:", error);
    throw error;
  }
}
