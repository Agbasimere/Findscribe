"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LisaIntentPanel } from "@/components/chat/lisa-intent-panel";
import { ChatChoices } from "@/components/chat/chat-choices";
import { IntakeBriefForm } from "@/components/chat/intake-brief-form";
import { useAuth } from "@/components/auth/auth-provider";
import { BrandMark } from "@/components/brand/mark";
import { GuestLimitGate } from "@/components/auth/guest-limit-gate";
import { CreditLimitGate } from "@/components/auth/credit-limit-gate";
import { ContentResultGrid } from "@/components/library/content-result-grid";
import {
  BRIEF_PROMPT,
  clarifyOpening,
  classifyChatIntent,
  describeCapabilities,
  formatIntakeBrief,
  greetBack,
  hasRunnableSearch,
  isCapabilityAsk,
  isCasualOpen,
  isContentMission,
  isLikelyNiche,
  isPlatformLive,
  isSmallTalk,
  looksLikeGreeting,
  parsePlatformChoice,
  parseServiceChoice,
  parseYoutubeUrl,
  platformLabel,
  redirectToBrief,
  redirectToLockedJob,
  redirectToPlatform,
  redirectToServices,
  serviceLabel,
  shouldOfferServices,
  topicPrompt,
  type ChatIntake,
  type ChatService,
  type NormalizedContent,
  type Platform,
} from "@findscribe/shared";
import { pickResultIndex, routeChatIntent } from "@/lib/chat/intent";
import { briefPayload, formatGuidedPrompt, platformChoices, serviceChoices } from "@/lib/chat/intake-ui";
import { useStayInChatActions } from "@/components/chat/use-stay-in-chat-actions";
import { personalizedGreeting } from "@/lib/chat/greeting";
import { createMessage, useChatStore } from "@/lib/chat/store";
import type { ChatMessage } from "@/lib/chat/types";
import { apiRequest, gateFromStatus } from "@/lib/api";
import { cn } from "@/lib/cn";

function AssistantFrame({ children }: { children: ReactNode }) {
  return (
    <div className="w-full max-w-[85%] text-[17px] leading-[1.65] text-lisa-ink">
      <div className="mb-2 flex items-center gap-2">
        <BrandMark className="h-4 w-4" />
        <span className="text-[12px] tracking-[-0.01em] text-lisa-muted">Lisa</span>
      </div>
      {children}
    </div>
  );
}

export function ChatWorkspace({ threadId }: { threadId?: string }) {
  const router = useRouter();
  const { applyUser, user } = useAuth();
  const store = useChatStore();
  const actions = useStayInChatActions();
  const thread = store.getThread(threadId);
  const [draft, setDraft] = useState("");
  const [guideService, setGuideService] = useState<ChatService | "">("");
  const [guidePlatform, setGuidePlatform] = useState<Platform | "">("");
  const [createdId, setCreatedId] = useState<string | undefined>();
  const [gateOpen, setGateOpen] = useState(false);
  const [creditGateOpen, setCreditGateOpen] = useState(false);
  const [greeting, setGreeting] = useState({ title: "Hello", prompt: "What do you want to work on?" });
  const scroller = useRef<HTMLDivElement>(null);

  const activeId = threadId ?? createdId;
  const activeThread = store.getThread(activeId);
  const messages = activeThread?.messages ?? [];
  const intake = activeThread?.intake;
  const pending = Boolean(activeId && store.replyingId === activeId);
  const sending = Boolean(store.replyingId);
  const empty = !activeId && messages.length === 0;
  const missing = Boolean(threadId && store.ready && !thread);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [messages.length, pending, threadId, intake?.step]);

  useEffect(() => {
    setGreeting(personalizedGreeting(user?.name, user?.email));
  }, [user?.name, user?.email]);

  useEffect(() => {
    setCreatedId(undefined);
  }, [threadId]);

  useEffect(() => {
    setGuideService(intake?.service ?? "");
    setGuidePlatform(intake?.platform ?? "");
  }, [activeId, intake?.service, intake?.platform]);

  const seededQuery = useRef(false);
  useEffect(() => {
    if (seededQuery.current || threadId || !store.ready || !user?.uid) return;
    const q = new URLSearchParams(window.location.search).get("q")?.trim();
    if (!q) return;
    seededQuery.current = true;
    router.replace("/app");
    void startFromLandingQuery(q);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store.ready, user?.uid, threadId]);

  function ensureThread(title: string, firstMessages: ChatMessage[], next: ChatIntake) {
    let id = activeId;
    if (!id) {
      const created = store.createThread(title, firstMessages, next);
      id = created.id;
      setCreatedId(created.id);
      router.replace(`/app/c/${created.id}`);
      return id;
    }
    store.appendMessages(id, firstMessages);
    store.updateThread(id, { intake: next, title });
    return id;
  }

  function pickService(service: ChatService, userPrompt?: string) {
    if (sending || !store.ready || !user?.uid) return;
    const follow = [
      createMessage("user", userPrompt?.trim() || serviceLabel(service)),
      createMessage("assistant", topicPrompt(service)),
    ];
    const next: ChatIntake = { step: "brief", service, platform: "youtube" };
    if (!activeId) {
      ensureThread(serviceLabel(service), follow, next);
      return;
    }
    store.appendMessages(activeId, follow);
    store.updateThread(activeId, { intake: next, title: serviceLabel(service) });
  }

  function bounceToServices(prompt: string) {
    if (sending || !store.ready || !user?.uid) return;
    const reply = createMessage("assistant", redirectToServices(prompt), undefined, undefined, {
      choices: serviceChoices(),
    });
    if (!activeId) {
      ensureThread("New chat", [createMessage("user", prompt), reply], { step: "service" });
      return;
    }
    store.appendMessages(activeId, [createMessage("user", prompt), reply]);
    store.updateThread(activeId, { intake: { ...(intake ?? { step: "service" }), step: "service" } });
  }

  function replyOpen(prompt: string, text: string) {
    const reply = createMessage("assistant", text);
    if (!activeId) {
      ensureThread("New chat", [createMessage("user", prompt), reply], { step: "open" });
      return;
    }
    store.appendMessages(activeId, [createMessage("user", prompt), reply]);
    store.updateThread(activeId, { intake: { ...(intake ?? { step: "open" }), step: "open" } });
  }

  function runGuidedTurn(prompt: string, service: ChatService, platform: Platform) {
    const visible = formatGuidedPrompt(service, platform, prompt);
    if (!isPlatformLive(platform)) {
      const reply = createMessage(
        "assistant",
        `${platformLabel(platform)} isn’t live yet. YouTube is available now — switch the platform to YouTube and send again.`,
      );
      if (!activeId) {
        ensureThread(visible, [createMessage("user", visible), reply], { step: "open", service, platform });
        return;
      }
      store.appendMessages(activeId, [createMessage("user", visible), reply]);
      store.updateThread(activeId, { intake: { ...(intake ?? { step: "open" }), step: "open", service, platform } });
      return;
    }

    const urlMatch = prompt.match(/https?:\/\/[^\s]+/);
    const youtube = urlMatch ? parseYoutubeUrl(urlMatch[0]) : null;
    if ((service === "transcribe" || service === "template") && youtube?.kind === "content" && urlMatch) {
      void startDirectUrl(prompt, urlMatch[0], { service, platform, display: visible });
      return;
    }

    void startDirectFind(prompt, { service, platform, guided: true, display: visible });
  }

  async function startDirectFind(
    prompt: string,
    options?: { service?: ChatService; platform?: Platform; guided?: boolean; display?: string },
  ) {
    if (sending || !store.ready || !user?.uid) return;
    if (
      !options?.guided &&
      (looksLikeGreeting(prompt) || isSmallTalk(prompt) || isCapabilityAsk(prompt) || isCasualOpen(prompt))
    ) {
      handleOpening(prompt);
      return;
    }
    const plan = classifyChatIntent(prompt);
    const ready: ChatIntake = {
      step: "ready",
      service: options?.service ?? "find",
      platform: options?.platform ?? "youtube",
      niches: plan.keywords || prompt,
    };
    const visible = options?.display ?? prompt;
    let id = activeId;
    if (!id) {
      id = ensureThread(visible, [createMessage("user", visible)], ready);
    } else {
      store.appendMessages(id, [createMessage("user", visible)]);
      store.updateThread(id, { intake: ready, title: visible });
    }
    if (!id) return;
    store.setReplyingId(id);
    try {
      await searchWithBrief(id, ready, prompt);
    } catch {
      store.appendMessages(id, [createMessage("assistant", "Something went wrong. Try again in a moment.")]);
    } finally {
      store.setReplyingId(null);
    }
  }

  function handleOpening(prompt: string) {
    const urlMatch = prompt.match(/https?:\/\/[^\s]+/);
    const youtube = urlMatch ? parseYoutubeUrl(urlMatch[0]) : null;

    if (youtube?.kind === "content" && urlMatch) {
      void startDirectUrl(prompt, urlMatch[0]);
      return;
    }

    if (isCapabilityAsk(prompt)) {
      replyOpen(prompt, describeCapabilities());
      return;
    }

    if (hasRunnableSearch(prompt)) {
      void startDirectFind(prompt);
      return;
    }

    if (looksLikeGreeting(prompt) || isSmallTalk(prompt) || isCasualOpen(prompt)) {
      replyOpen(prompt, greetBack());
      return;
    }

    const service = parseServiceChoice(prompt);
    if (service) {
      pickService(service, prompt);
      return;
    }

    if (isLikelyNiche(prompt)) {
      void startDirectFind(prompt);
      return;
    }

    if (shouldOfferServices(prompt)) {
      bounceToServices(prompt);
      return;
    }

    replyOpen(prompt, clarifyOpening());
  }

  async function startDirectUrl(
    prompt: string,
    url: string,
    options?: { service?: ChatService; platform?: Platform; display?: string },
  ) {
    if (sending || !store.ready || !user?.uid) return;
    const service: ChatService = options?.service ?? (/\btemplat/i.test(prompt) ? "template" : "transcribe");
    const ready: ChatIntake = {
      step: "ready",
      service,
      platform: options?.platform ?? "youtube",
      url,
    };
    const visible = options?.display ?? prompt;
    let id = activeId;
    if (!id) {
      id = ensureThread(visible, [createMessage("user", visible)], ready);
    } else {
      store.appendMessages(id, [createMessage("user", visible)]);
      store.updateThread(id, { intake: ready, title: visible });
    }
    if (!id) return;
    store.setReplyingId(id);
    try {
      const transcript = await actions.transcribeUrl(url);
      if (!transcript) {
        store.appendMessages(id, [createMessage("assistant", actions.error ?? "I couldn’t pull captions for that URL.")]);
      } else if (service === "template") {
        const ok = Boolean(await actions.templatizeFromTranscript(transcript, transcript.content));
        store.appendMessages(id, [
          createMessage(
            "assistant",
            ok
              ? "Template is open on the right. Ask for another video, or start a new chat to switch jobs."
              : actions.error ?? "I couldn’t build a template from that URL.",
          ),
        ]);
      } else {
        store.appendMessages(id, [
          createMessage(
            "assistant",
            "Captions are open on the right. Say “templatize this” if you want the fill-in-the-blank version.",
          ),
        ]);
      }
      if (actions.gate === "guest-limit") setGateOpen(true);
      if (actions.gate === "credit-limit") setCreditGateOpen(true);
    } catch {
      store.appendMessages(id, [createMessage("assistant", "Something went wrong. Try again in a moment.")]);
    } finally {
      store.setReplyingId(null);
    }
  }

  function pickPlatform(platform: Platform) {
    if (sending || !store.ready || !user?.uid || !activeId) return;
    if (!isPlatformLive(platform)) {
      store.appendMessages(activeId, [
        createMessage("user", platformLabel(platform)),
        createMessage(
          "assistant",
          `${platformLabel(platform)} isn’t live yet. Pick YouTube so we can keep going.`,
          undefined,
          undefined,
          { choices: platformChoices() },
        ),
      ]);
      return;
    }
    store.appendMessages(activeId, [
      createMessage("user", platformLabel(platform)),
      createMessage("assistant", BRIEF_PROMPT, undefined, undefined, { briefForm: true }),
    ]);
    store.updateThread(activeId, {
      intake: { ...(intake ?? { step: "brief" }), step: "brief", platform, service: intake?.service },
    });
  }

  async function runBrief(next: ChatIntake, userText?: string) {
    if (!activeId || !next.service || !next.platform || sending || !user?.uid) return;
    const ready: ChatIntake = {
      ...next,
      step: "ready",
      service: next.service,
      platform: next.platform,
    };
    store.appendMessages(activeId, [createMessage("user", userText?.trim() || formatIntakeBrief(ready))]);
    store.updateThread(activeId, {
      intake: ready,
      title: `${serviceLabel(next.service)} · ${ready.niches?.trim() || platformLabel(next.platform)}`,
    });
    store.setReplyingId(activeId);
    try {
      const urlMatch = ready.url?.match(/https?:\/\/[^\s]+/);
      const youtube = urlMatch ? parseYoutubeUrl(urlMatch[0]) : null;
      if ((ready.service === "transcribe" || ready.service === "template") && youtube?.kind === "content" && urlMatch) {
        const transcript = await actions.transcribeUrl(urlMatch[0]);
        if (!transcript) {
          store.appendMessages(activeId, [
            createMessage("assistant", actions.error ?? "I couldn’t pull captions for that URL."),
          ]);
        } else if (ready.service === "template") {
          const ok = Boolean(await actions.templatizeFromTranscript(transcript, transcript.content));
          store.appendMessages(activeId, [
            createMessage(
              "assistant",
              ok
                ? "Template is open on the right. Stay on this brief, or start a new chat to switch jobs."
                : actions.error ?? "I couldn’t build a template from that URL.",
            ),
          ]);
        } else {
          store.appendMessages(activeId, [
            createMessage(
              "assistant",
              "Captions are open on the right. Say “templatize this” if you want the fill-in-the-blank version.",
            ),
          ]);
        }
        if (actions.gate === "guest-limit") setGateOpen(true);
        if (actions.gate === "credit-limit") setCreditGateOpen(true);
        return;
      }

      await searchWithBrief(activeId, ready);
    } finally {
      store.setReplyingId(null);
    }
  }

  async function searchWithBrief(id: string, ready: ChatIntake, message?: string) {
    const brief = briefPayload(ready);
    const response = await apiRequest<{
      reply?: string;
      results?: NormalizedContent[];
    }>("/api/chat", {
      method: "POST",
      signal: AbortSignal.timeout(20_000),
      body: JSON.stringify({
        message: message ?? formatIntakeBrief(ready),
        brief,
        runSearch: true,
      }),
    });
    if (response.user) applyUser(response.user);
    if (!response.ok) {
      const gate = gateFromStatus(response.status, response.code);
      if (gate === "guest-limit") setGateOpen(true);
      if (gate === "credit-limit") setCreditGateOpen(true);
    }
    const follow =
      ready.service === "transcribe"
        ? " Pick a card and tap Transcribe, or paste a URL."
        : ready.service === "template"
          ? " Pick a card and tap Template, or paste a URL."
          : "";
    store.appendMessages(id, [
      createMessage(
        "assistant",
        `${response.reply ?? response.error ?? "Search finished."}${response.ok ? follow : ""}`,
        undefined,
        response.results,
      ),
    ]);
  }

  async function startFromLandingQuery(query: string) {
    handleOpening(query);
  }

  async function submit(text: string) {
    const prompt = text.trim();
    if (!prompt || sending || !store.ready || !user?.uid) return;
    if (!guideService || !guidePlatform) return;
    setDraft("");

    const sameJob =
      intake?.step === "ready" && intake.service === guideService && intake.platform === guidePlatform;
    if (!sameJob) {
      runGuidedTurn(prompt, guideService, guidePlatform);
      return;
    }

    if (isCapabilityAsk(prompt)) {
      if (!activeId || intake?.step === "open" || intake?.step === "service") {
        handleOpening(prompt);
        return;
      }
      store.appendMessages(activeId, [
        createMessage("user", prompt),
        createMessage("assistant", describeCapabilities()),
      ]);
      return;
    }

    if (!activeId || intake?.step === "open") {
      handleOpening(prompt);
      return;
    }

    const step = intake?.step ?? "ready";
    if (step === "service") {
      if (isCapabilityAsk(prompt)) {
        replyOpen(prompt, describeCapabilities());
        return;
      }
      if (looksLikeGreeting(prompt) || isSmallTalk(prompt) || isCasualOpen(prompt)) {
        replyOpen(prompt, greetBack());
        return;
      }
      const service = parseServiceChoice(prompt);
      if (service) {
        pickService(service, prompt);
        return;
      }
      if (hasRunnableSearch(prompt) || isLikelyNiche(prompt)) {
        void startDirectFind(prompt);
        return;
      }
      if (shouldOfferServices(prompt)) {
        bounceToServices(prompt);
        return;
      }
      replyOpen(prompt, clarifyOpening());
      return;
    }
    if (step === "platform") {
      const platform = parsePlatformChoice(prompt);
      if (platform) {
        pickPlatform(platform);
        return;
      }
      store.appendMessages(activeId, [
        createMessage("user", prompt),
        createMessage("assistant", redirectToPlatform(prompt), undefined, undefined, {
          choices: platformChoices(),
        }),
      ]);
      return;
    }
    if (step === "brief") {
      const urlMatch = prompt.match(/https?:\/\/[^\s]+/);
      if (urlMatch || isContentMission(prompt, { allowNiche: true })) {
        await runBrief(
          {
            ...(intake ?? { step: "brief" }),
            niches: urlMatch ? intake?.niches : prompt,
            url: urlMatch ? urlMatch[0] : intake?.url,
          },
          prompt,
        );
        return;
      }
      store.appendMessages(activeId, [
        createMessage("user", prompt),
        createMessage("assistant", redirectToBrief(prompt)),
      ]);
      return;
    }

    const lastResults =
      [...(activeThread?.messages ?? [])]
        .reverse()
        .find((message) => message.results?.length)?.results ?? [];
    if (!isContentMission(prompt, { hasResults: lastResults.length > 0, allowNiche: true })) {
      if (intake?.service) {
        store.appendMessages(activeId, [
          createMessage("user", prompt),
          createMessage("assistant", redirectToLockedJob(prompt, intake)),
        ]);
        return;
      }
      bounceToServices(prompt);
      return;
    }

    const userMessage = createMessage("user", prompt);
    const intent = routeChatIntent(prompt);
    const prior = (activeThread?.messages ?? []).slice(-8).map((item) => ({
      role: item.role,
      content: item.content,
    }));
    store.appendMessages(activeId, [userMessage]);
    store.setReplyingId(activeId);
    try {
      const plan = classifyChatIntent(prompt);
      const urlMatch = prompt.match(/https?:\/\/[^\s]+/);
      const youtube = urlMatch ? parseYoutubeUrl(urlMatch[0]) : null;
      const ready = intake?.step === "ready" ? intake : undefined;

      if (plan.kind === "transcribe" && youtube?.kind === "content" && urlMatch) {
        const transcript = await actions.transcribeUrl(urlMatch[0]);
        store.appendMessages(activeId, [
          createMessage(
            "assistant",
            transcript
              ? "Captions are open in the side panel. Say “templatize this” when you want the fill-in-the-blank version."
              : actions.error ?? "I couldn’t pull captions for that URL.",
          ),
        ]);
        if (actions.gate === "guest-limit") setGateOpen(true);
        if (actions.gate === "credit-limit") setCreditGateOpen(true);
        return;
      }

      if ((plan.kind === "transcribe" || plan.kind === "templatize") && lastResults.length) {
        const item = lastResults[pickResultIndex(prompt, lastResults.length)] ?? lastResults[0];
        if (!item) {
          store.appendMessages(activeId, [createMessage("assistant", intent.reply)]);
          return;
        }
        const ok =
          plan.kind === "templatize"
            ? Boolean(await actions.templatizeItem(item))
            : Boolean(await actions.transcribeItem(item));
        store.appendMessages(activeId, [
          createMessage(
            "assistant",
            ok
              ? plan.kind === "templatize"
                ? `Template for “${item.title}” is open on the right.`
                : `Captions for “${item.title}” are open on the right.`
              : actions.error ?? "I couldn’t finish that in the side panel.",
          ),
        ]);
        if (actions.gate === "guest-limit") setGateOpen(true);
        if (actions.gate === "credit-limit") setCreditGateOpen(true);
        return;
      }

      const runSearch = plan.kind === "search" || plan.kind === "creators";
      if (runSearch && ready) {
        await searchWithBrief(activeId, ready, prompt);
        return;
      }

      const response = await apiRequest<{
        reply?: string;
        action?: { label: string; href: string };
        engine?: string;
        results?: NormalizedContent[];
      }>("/api/chat", {
        method: "POST",
        body: JSON.stringify({
          message: prompt,
          history: prior,
          brief: ready ? briefPayload(ready) : undefined,
          runSearch,
        }),
      });
      if (response.user) applyUser(response.user);
      if (!response.ok) {
        const gate = gateFromStatus(response.status, response.code);
        if (gate === "guest-limit") setGateOpen(true);
        if (gate === "credit-limit") setCreditGateOpen(true);
      }
      const reply = response.reply ?? response.error ?? intent.reply;
      store.appendMessages(activeId, [createMessage("assistant", reply, undefined, response.results)]);
    } catch {
      store.appendMessages(activeId, [
        createMessage("assistant", "Something went wrong. Try again in a moment."),
      ]);
    } finally {
      store.setReplyingId(null);
    }
  }

  const lastChoiceMessage = [...messages].reverse().find((message) => message.choices?.length);
  const lastBriefMessage = [...messages].reverse().find((message) => message.briefForm);

  function renderAssistant(message: ChatMessage) {
    const choicesOpen = intake && lastChoiceMessage?.id === message.id && (intake.step === "service" || intake.step === "platform");
    const briefOpen = intake?.step === "brief" && lastBriefMessage?.id === message.id && intake.service;
    return (
      <AssistantFrame>
        <p className="whitespace-pre-wrap">{message.content}</p>
        {message.choices?.length ? (
          <ChatChoices
            choices={message.choices}
            disabled={!choicesOpen || sending}
            onPick={(choice) => {
              if (intake?.step === "service") pickService(choice.id as ChatService);
              else if (intake?.step === "platform") pickPlatform(choice.id as Platform);
            }}
          />
        ) : null}
        {message.briefForm && intake?.service ? (
          briefOpen ? (
            <IntakeBriefForm
              service={intake.service}
              initial={intake}
              pending={sending}
              onSubmit={(fields) => void runBrief({ ...intake, ...fields, step: "brief" })}
            />
          ) : intake.step === "ready" ? (
            <p className="mt-3 text-[13px] text-muted-2">Brief locked for this chat.</p>
          ) : null
        ) : null}
        {message.results?.length ? (
          <div className="mt-4">
            <ContentResultGrid results={message.results} />
          </div>
        ) : null}
        {message.action && !message.action.href.startsWith("/app/") ? (
          <Link
            href={message.action.href}
            className="mt-4 inline-flex h-8 items-center rounded-lg bg-[var(--fs-hover-strong)] px-3 text-[13px] text-ink hover:bg-[var(--fs-hover)]"
          >
            {message.action.label}
          </Link>
        ) : null}
      </AssistantFrame>
    );
  }

  const panel = (
    <LisaIntentPanel
      value={draft}
      onChange={setDraft}
      onSubmit={(text) => void submit(text)}
      service={guideService}
      platform={guidePlatform}
      onService={setGuideService}
      onPlatform={setGuidePlatform}
      pending={sending}
      disabled={!store.ready || !user?.uid || sending}
      showTemplates={empty}
    />
  );

  return (
    <div className="flex h-full min-h-0 flex-col bg-lisa-cream text-lisa-ink">
      <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto">
        {!store.ready ? (
          <div className="grid h-full place-items-center text-sm text-lisa-muted">Loading chats…</div>
        ) : missing ? (
          <div className="mx-auto flex min-h-full max-w-md flex-col items-center justify-center px-4 py-16 text-center">
            <h1 className="font-serif text-[28px] font-medium text-lisa-ink">This chat is gone</h1>
            <p className="mt-2 text-sm leading-relaxed text-lisa-muted">
              It may have been deleted on this device. Start a new thread to keep going.
            </p>
            <Link
              href="/app"
              className="mt-6 inline-flex h-10 items-center rounded-lg bg-lisa-terracotta px-4 text-sm text-white"
            >
              New chat
            </Link>
          </div>
        ) : empty ? (
          <div className="mx-auto flex min-h-full max-w-[720px] flex-col items-center justify-center px-4 py-10 text-center">
            <p className="inline-flex items-center gap-2 rounded-full border border-lisa-line bg-lisa-paper px-3 py-1 text-[10px] font-medium uppercase tracking-[0.18em] text-lisa-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-lisa-terracotta" />
              Intent architecture mode
            </p>
            <h1 className="mt-5 font-serif text-[clamp(32px,5vw,48px)] font-medium leading-none tracking-[-0.02em] text-lisa-ink">
              {greeting.title}
            </h1>
            <p className="mt-3 font-serif text-[16px] italic text-lisa-muted sm:text-[18px]">{greeting.prompt}</p>
          </div>
        ) : (
          <ol className="mx-auto max-w-[720px] space-y-8 px-4 py-8 pb-6">
            {messages.map((message) => (
              <li key={message.id} className={cn("flex", message.role === "user" ? "justify-end" : "justify-start")}>
                {message.role === "user" ? (
                  <div className="max-w-[75%] rounded-3xl bg-lisa-peach px-4 py-2.5 text-[15px] leading-relaxed text-lisa-ink">
                    <p className="whitespace-pre-wrap">{message.content}</p>
                  </div>
                ) : (
                  renderAssistant(message)
                )}
              </li>
            ))}
            {pending ? (
              <li className="flex justify-start">
                <AssistantFrame>
                  <p className="text-lisa-muted">Thinking…</p>
                </AssistantFrame>
              </li>
            ) : null}
          </ol>
        )}
      </div>

      {!store.ready || missing ? null : (
        <div className="shrink-0 bg-lisa-cream px-4 pb-4 pt-2">{panel}</div>
      )}
      <GuestLimitGate open={gateOpen} onClose={() => setGateOpen(false)} />
      <CreditLimitGate open={creditGateOpen} onClose={() => setCreditGateOpen(false)} />
    </div>
  );
}
