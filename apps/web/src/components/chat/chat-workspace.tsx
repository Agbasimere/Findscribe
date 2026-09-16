"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChatComposer } from "@/components/chat/chat-composer";
import { useAuth } from "@/components/auth/auth-provider";
import { BrandMark } from "@/components/brand/mark";
import { routeChatIntent } from "@/lib/chat/intent";
import { personalizedGreeting } from "@/lib/chat/greeting";
import { createMessage, useChatStore } from "@/lib/chat/store";
import { STARTER_PROMPTS } from "@/lib/chat/types";
import { cn } from "@/lib/cn";
import { useWorkspacePrefs } from "@/components/theme/app-theme";

export function ChatWorkspace({ threadId }: { threadId?: string }) {
  const router = useRouter();
  const { user } = useAuth();
  const store = useChatStore();
  const { prefs } = useWorkspacePrefs();
  const thread = store.getThread(threadId);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const [createdId, setCreatedId] = useState<string | undefined>();
  const [greeting, setGreeting] = useState(() => personalizedGreeting());
  const scroller = useRef<HTMLDivElement>(null);

  const activeId = threadId ?? createdId;
  const activeThread = store.getThread(activeId);
  const messages = activeThread?.messages ?? [];
  const empty = !activeId && messages.length === 0;
  const missing = Boolean(threadId && store.ready && !thread);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [messages.length, threadId]);

  useEffect(() => {
    setGreeting(personalizedGreeting(user?.name, user?.email));
  }, [user?.name, user?.email]);

  useEffect(() => {
    setCreatedId(undefined);
  }, [threadId]);

  const seededQuery = useRef(false);
  useEffect(() => {
    if (seededQuery.current || threadId || !store.ready || !user?.uid) return;
    const q = new URLSearchParams(window.location.search).get("q")?.trim();
    if (!q) return;
    seededQuery.current = true;
    router.replace("/app");
    void submit(q);
    // Seed once from the landing search overlay.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store.ready, user?.uid, threadId]);

  async function submit(text: string) {
    const prompt = text.trim();
    if (!prompt || pending || !store.ready || !user?.uid) return;
    setPending(true);
    setDraft("");
    const userMessage = createMessage("user", prompt);
    const intent = routeChatIntent(prompt);
    const assistantMessage = createMessage("assistant", intent.reply, intent.action);

    if (!threadId && !createdId) {
      const created = store.createThread(prompt, [userMessage, assistantMessage]);
      setCreatedId(created.id);
      router.replace(`/app/c/${created.id}`);
    } else {
      store.appendMessages(activeId!, [userMessage, assistantMessage]);
    }
    setPending(false);
  }

  return (
    <div className="flex h-full min-h-0 flex-col bg-canvas text-ink">
      <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto">
        {!store.ready ? (
          <div className="grid h-full place-items-center text-sm text-muted-2">Loading chats…</div>
        ) : missing ? (
          <div className="mx-auto flex min-h-full max-w-md flex-col items-center justify-center px-4 py-16 text-center">
            <h1 className="text-[28px] font-normal text-ink">This chat is gone</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-2">
              It may have been deleted on this device. Start a new thread to keep going.
            </p>
            <Link
              href="/app"
              className="mt-6 inline-flex h-10 items-center rounded-lg bg-[var(--fs-hover-strong)] px-4 text-sm text-ink"
            >
              New chat
            </Link>
          </div>
        ) : empty ? (
          <div className="mx-auto flex min-h-full max-w-2xl flex-col items-center justify-center px-4 py-16 text-center">
            <h1 className="text-[28px] font-normal tracking-[-0.03em] text-ink sm:text-[32px]">
              {greeting.title}
            </h1>
            <p className="mt-3 text-[15px] text-muted">{greeting.prompt}</p>
            {prefs.showStarterChips ? (
              <div className="mt-8 flex flex-wrap justify-center gap-2">
                {STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt.label}
                    type="button"
                    onClick={() => void submit(prompt.text)}
                    className="rounded-full border border-line px-3.5 py-1.5 text-[13px] text-muted hover:bg-[var(--fs-hover)] hover:text-ink"
                  >
                    {prompt.label}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        ) : (
          <ol className="mx-auto max-w-[720px] space-y-8 px-4 py-8">
            {messages.map((message) => (
              <li key={message.id} className={cn("flex", message.role === "user" ? "justify-end" : "justify-start")}>
                {message.role === "user" ? (
                  <div className="max-w-[75%] rounded-3xl bg-[var(--fs-bubble)] px-4 py-2.5 text-[15px] leading-relaxed text-ink">
                    <p className="whitespace-pre-wrap">{message.content}</p>
                  </div>
                ) : (
                  <div className="max-w-[85%] text-[17px] leading-[1.65] text-ink">
                    <div className="mb-2 flex items-center gap-2">
                      <BrandMark className="h-4 w-4" />
                      <span className="text-[12px] tracking-[-0.01em] text-muted-2">FindScribe</span>
                    </div>
                    <p className="whitespace-pre-wrap">{message.content}</p>
                    {message.action ? (
                      <Link
                        href={message.action.href}
                        className="mt-4 inline-flex h-8 items-center rounded-lg bg-[var(--fs-hover-strong)] px-3 text-[13px] text-ink hover:bg-[var(--fs-hover)]"
                      >
                        {message.action.label}
                      </Link>
                    ) : null}
                  </div>
                )}
              </li>
            ))}
          </ol>
        )}
      </div>

      {!store.ready || missing ? null : (
        <div className="px-4 pb-5">
          <ChatComposer
            variant="claude"
            value={draft}
            onChange={setDraft}
            onSubmit={(text) => void submit(text)}
            pending={pending}
            disabled={!store.ready || !user?.uid}
            submitOnEnter={prefs.sendOnEnter}
          />
          <p className="mx-auto mt-2 max-w-[720px] text-center text-[11px] text-muted-2">
            FindScribe can make mistakes. Search, captions, and templates still run in Tools.
          </p>
        </div>
      )}
    </div>
  );
}
