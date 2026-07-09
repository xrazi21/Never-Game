import { db } from './index.ts';
import { users, workspaces, chats } from './schema.ts';
import { getOrCreateUser } from './users.ts';
import { eq, and, desc } from 'drizzle-orm';

export interface WorkspaceItem {
  id: number;
  projectName: string;
  prompt: string;
  htmlCode: string;
  files: string;
  explanation: string;
  createdAt: Date | null;
}

export interface ChatItem {
  id: number;
  sender: string;
  text: string;
  createdAt: Date | null;
}

// Save generated workspace project
export async function saveWorkspace(
  uid: string,
  email: string,
  projectName: string,
  prompt: string,
  htmlCode: string,
  files: string,
  explanation: string
) {
  try {
    const dbUser = await getOrCreateUser(uid, email);
    if (!dbUser) {
      throw new Error("Could not retrieve database user profile.");
    }

    const result = await db.insert(workspaces)
      .values({
        userId: dbUser.id,
        projectName,
        prompt,
        htmlCode,
        files,
        explanation,
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error("Database save workspace failed:", error);
    throw new Error("Gagal menyimpan proyek ke database.", { cause: error });
  }
}

// Retrieve workspace history for a user
export async function getWorkspaces(uid: string): Promise<WorkspaceItem[]> {
  try {
    // Select from workspaces joined with users
    const results = await db
      .select({
        id: workspaces.id,
        projectName: workspaces.projectName,
        prompt: workspaces.prompt,
        htmlCode: workspaces.htmlCode,
        files: workspaces.files,
        explanation: workspaces.explanation,
        createdAt: workspaces.createdAt,
      })
      .from(workspaces)
      .innerJoin(users, eq(workspaces.userId, users.id))
      .where(eq(users.uid, uid))
      .orderBy(desc(workspaces.createdAt));

    return results;
  } catch (error) {
    console.error("Database retrieve workspaces failed:", error);
    throw new Error("Gagal mengambil daftar proyek dari database.", { cause: error });
  }
}

// Delete a workspace project
export async function deleteWorkspace(uid: string, workspaceId: number): Promise<boolean> {
  try {
    // We want to ensure the workspace belongs to the user
    const dbUserResult = await db.select({ id: users.id }).from(users).where(eq(users.uid, uid));
    if (dbUserResult.length === 0) {
      return false;
    }
    const userId = dbUserResult[0].id;

    const result = await db.delete(workspaces)
      .where(and(eq(workspaces.id, workspaceId), eq(workspaces.userId, userId)))
      .returning();

    return result.length > 0;
  } catch (error) {
    console.error("Database delete workspace failed:", error);
    throw new Error("Gagal menghapus proyek dari database.", { cause: error });
  }
}

// Save chat message
export async function saveChatMessage(
  uid: string,
  email: string,
  sender: 'user' | 'ai',
  text: string
) {
  try {
    const dbUser = await getOrCreateUser(uid, email);
    if (!dbUser) {
      throw new Error("Could not retrieve database user profile.");
    }

    const result = await db.insert(chats)
      .values({
        userId: dbUser.id,
        sender,
        text,
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error("Database save chat failed:", error);
    throw new Error("Gagal menyimpan riwayat obrolan ke database.", { cause: error });
  }
}

// Retrieve chat history for a user
export async function getChatHistory(uid: string): Promise<ChatItem[]> {
  try {
    const results = await db
      .select({
        id: chats.id,
        sender: chats.sender,
        text: chats.text,
        createdAt: chats.createdAt,
      })
      .from(chats)
      .innerJoin(users, eq(chats.userId, users.id))
      .where(eq(users.uid, uid))
      .orderBy(chats.createdAt);

    return results;
  } catch (error) {
    console.error("Database retrieve chats failed:", error);
    throw new Error("Gagal mengambil riwayat obrolan dari database.", { cause: error });
  }
}

// Clear chat history for a user
export async function clearChatHistory(uid: string): Promise<boolean> {
  try {
    const dbUserResult = await db.select({ id: users.id }).from(users).where(eq(users.uid, uid));
    if (dbUserResult.length === 0) {
      return false;
    }
    const userId = dbUserResult[0].id;

    await db.delete(chats).where(eq(chats.userId, userId));
    return true;
  } catch (error) {
    console.error("Database clear chats failed:", error);
    throw new Error("Gagal membersihkan riwayat obrolan dari database.", { cause: error });
  }
}

// Get a workspace by project name (most recent, case-insensitive or exact)
export async function getWorkspaceByName(projectName: string): Promise<WorkspaceItem | null> {
  try {
    const results = await db
      .select({
        id: workspaces.id,
        projectName: workspaces.projectName,
        prompt: workspaces.prompt,
        htmlCode: workspaces.htmlCode,
        files: workspaces.files,
        explanation: workspaces.explanation,
        createdAt: workspaces.createdAt,
      })
      .from(workspaces)
      .where(eq(workspaces.projectName, projectName))
      .orderBy(desc(workspaces.createdAt))
      .limit(1);

    return results.length > 0 ? results[0] : null;
  } catch (error) {
    console.error("Database getWorkspaceByName failed:", error);
    return null;
  }
}

