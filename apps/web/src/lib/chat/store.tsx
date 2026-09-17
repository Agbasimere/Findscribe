"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { NormalizedContent } from "@findscribe/shared";
import { titleFromPrompt } from "@/lib/chat/intent";
import type { ChatAction, ChatMessage, ChatThread } from "@/lib/chat/types";
import type { ChatIntake } from "@findscribe/shared";
import { useWorkspacePrefs } from "@/components/theme/app-theme";

function storageKey(userId: string) {
  return `findscribe-chats:${userId}`;
}

function newId(prefix: string) {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

function readThreads(userId: string): ChatThread[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(storageKey(userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as ChatThread[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeThreads(userId: string, threads: ChatThread[]) {
  window.localStorage.setItem(storageKey(userId), JSON.stringify(threads));
}

type ChatStore = {
  ready: boolean;
  threads: ChatThread[];
  replyingId: string | null;
  setReplyingId: (id: string | null) => void;
  getThread: (id: string | undefined) => ChatThread | null;
  createThread: (prompt: string, messages: ChatMessage[], intake?: ChatIntake) => ChatThread;
  appendMessages: (id: string, extra: ChatMessage[]) => void;
  updateThread: (id: string, patch: Partial<Pick<ChatThread, "intake" | "title">>) => void;
  renameThread: (id: string, title: string) => void;
  deleteThread: (id: string) => void;
};

const ChatStoreContext = createContext<ChatStore | null>(null);

function useChatStoreState(userId: string | undefined, loading: boolean, persistToDevice: boolean): ChatStore {
  const [threads, setThreads] = useState<ChatThread[]>([]);
  const [ready, setReady] = useState(false);
  const [replyingId, setReplyingId] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) {
      if (loading) return;
      setThreads([]);
      setReady(true);
      return;
    }
    setThreads(readThreads(userId));
    setReady(true);
  }, [userId, loading]);

  const persist = useCallback(
    (updater: (current: ChatThread[]) => ChatThread[]) => {
      if (!userId) return;
      setThreads((current) => {
        const next = updater(current);
        if (persistToDevice) writeThreads(userId, next);
        return next;
      });
    },
    [userId, persistToDevice],
  );

  const sorted = useMemo(
    () => [...threads].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    [threads],
  );

  const getThread = useCallback(
    (id: string | undefined) => (id ? threads.find((thread) => thread.id === id) ?? null : null),
    [threads],
  );

  const createThread = useCallback(
    (prompt: string, messages: ChatMessage[], intake?: ChatIntake) => {
      const now = new Date().toISOString();
      const thread: ChatThread = {
        id: newId("chat"),
        title: titleFromPrompt(prompt),
        updatedAt: now,
        messages,
        intake,
      };
      persist((current) => [thread, ...current.filter((item) => item.id !== thread.id)]);
      return thread;
    },
    [persist],
  );

  const appendMessages = useCallback(
    (id: string, extra: ChatMessage[]) => {
      const now = new Date().toISOString();
      persist((current) =>
        current.map((thread) =>
          thread.id === id
            ? { ...thread, updatedAt: now, messages: [...thread.messages, ...extra] }
            : thread,
        ),
      );
    },
    [persist],
  );

  const updateThread = useCallback(
    (id: string, patch: Partial<Pick<ChatThread, "intake" | "title">>) => {
      persist((current) =>
        current.map((thread) =>
          thread.id === id ? { ...thread, ...patch, updatedAt: new Date().toISOString() } : thread,
        ),
      );
    },
    [persist],
  );

  const renameThread = useCallback(
    (id: string, title: string) => {
      persist((current) => current.map((thread) => (thread.id === id ? { ...thread, title } : thread)));
    },
    [persist],
  );

  const deleteThread = useCallback(
    (id: string) => {
      persist((current) => current.filter((thread) => thread.id !== id));
    },
    [persist],
  );

  return {
    ready,
    threads: sorted,
    replyingId,
    setReplyingId,
    getThread,
    createThread,
    appendMessages,
    updateThread,
    renameThread,
    deleteThread,
  };
}

export function ChatStoreProvider({
  userId,
  loading = false,
  children,
}: {
  userId: string | undefined;
  loading?: boolean;
  children: ReactNode;
}) {
  const { prefs } = useWorkspacePrefs();
  const store = useChatStoreState(userId, loading, prefs.saveChatsOnDevice);
  return <ChatStoreContext.Provider value={store}>{children}</ChatStoreContext.Provider>;
}

export function useChatStore() {
  const store = useContext(ChatStoreContext);
  if (!store) throw new Error("useChatStore must be used within ChatStoreProvider");
  return store;
}

export function createMessage(
  role: ChatMessage["role"],
  content: string,
  action?: ChatAction,
  results?: NormalizedContent[],
  extra?: Pick<ChatMessage, "choices" | "briefForm">,
): ChatMessage {
  return {
    id: newId("msg"),
    role,
    content,
    createdAt: new Date().toISOString(),
    action,
    results,
    ...extra,
  };
}
