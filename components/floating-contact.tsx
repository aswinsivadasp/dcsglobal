"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronRight, Mail, MessageCircleMore, MessagesSquare, Phone, X } from "lucide-react";
import { contacts, tel, wa } from "@/lib/contacts";
import { Flag, WhatsApp } from "./marks";

const widgetUrl = "https://embed.tawk.to/5f2119904eb6fc4a189b0f44/default";
const phoneLines = [
  ["IN", "India", contacts.india],
  ["AE", "UAE", contacts.uae],
] as const;

type TawkApi = {
  onLoad?: () => void;
  onStatusChange?: (status: string) => void;
  onChatMaximized?: () => void;
  onChatMinimized?: () => void;
  onChatHidden?: () => void;
  showWidget?: () => void;
  hideWidget?: () => void;
  maximize?: () => void;
  getStatus?: () => string;
};

declare global {
  interface Window {
    Tawk_API?: TawkApi;
    Tawk_LoadStart?: Date;
  }
}

export function FloatingContact() {
  const root = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [requested, setRequested] = useState(false);
  const [offline, setOffline] = useState(false);
  const [chat, setChat] = useState<"idle" | "loading" | "open" | "failed">("idle");
  const pending = useRef(false);

  function dismiss() {
    pending.current = false;
    setExpanded(false);
    setChat((current) => (current === "loading" ? "idle" : current));
  }

  useEffect(() => {
    if (!expanded) return;
    function outside(event: Event) {
      if (!root.current?.contains(event.target as Node)) dismiss();
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      dismiss();
      toggle.current?.focus({ preventScroll: true });
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [expanded]);

  function unavailable() {
    pending.current = false;
    setChat("failed");
    window.Tawk_API?.hideWidget?.();
  }

  useEffect(() => {
    if (chat !== "loading") return;
    // The embed loads a second script, which may be blocked independently.
    const timeout = window.setTimeout(unavailable, 12000);
    return () => window.clearTimeout(timeout);
  }, [chat]);

  function startChat() {
    if (pending.current) return;
    pending.current = true;
    setChat("loading");
    const api: TawkApi = (window.Tawk_API ??= {});

    function show() {
      if (!pending.current) {
        api.hideWidget?.();
        return;
      }
      try {
        api.showWidget?.();
        api.maximize?.();
      } catch {
        unavailable();
      }
    }

    if (requested) {
      if (api.maximize) show();
      return;
    }

    // Install the callbacks before Next loads the original DCS widget.
    window.Tawk_LoadStart = new Date();
    api.onLoad = () => {
      setOffline(api.getStatus?.() === "offline");
      show();
    };
    api.onStatusChange = (status) => setOffline(status === "offline");
    api.onChatMaximized = () => {
      pending.current = false;
      setChat("open");
      setExpanded(false);
    };
    api.onChatHidden = () => setChat((current) => (current === "open" ? "idle" : current));
    api.onChatMinimized = () => {
      api.hideWidget?.();
      setChat("idle");
      requestAnimationFrame(() => toggle.current?.focus({ preventScroll: true }));
    };
    setRequested(true);
  }

  return (
    <aside ref={root} className="quick-contact" aria-label="Quick contact">
      <button
        ref={toggle}
        className="contact-toggle"
        aria-label={expanded ? "Close contact options" : "Contact DCS"}
        aria-expanded={expanded}
        aria-controls="contact-options"
        hidden={chat === "open"}
        onClick={() => (expanded ? dismiss() : setExpanded(true))}
      >
        {expanded ? <X size={25} /> : <MessageCircleMore size={28} />}
      </button>
      <div id="contact-options" hidden={!expanded}>
        <h2>Talk to DCS</h2>
        <a
          className="contact-whatsapp"
          href={wa(contacts.whatsapp)}
          target="_blank"
          rel="noreferrer"
          onClick={dismiss}
        >
          <WhatsApp /> WhatsApp <ArrowUpRight size={18} />
        </a>
        {chat !== "failed" && (
          <button className="live-chat" onClick={startChat} aria-disabled={chat === "loading"}>
            <MessagesSquare size={21} />
            {chat === "loading" ? "Opening chat…" : offline ? "Leave a message" : "Live chat"}
            <ChevronRight size={18} />
          </button>
        )}
        <p role="status">
          {chat === "failed"
            ? "Live chat is unavailable. Please email us or use WhatsApp."
            : chat === "loading"
              ? "Connecting to Tawk.to…"
              : offline
                ? "Our team is offline. You can leave a message."
                : "If we're offline, you can leave a message."}
        </p>
        <a className="contact-email" href={"mailto:" + contacts.email} onClick={dismiss}>
          <Mail size={18} />
          {contacts.email}
        </a>
        <div className="contact-calls">
          {phoneLines.map(([code, name, number]) => (
            <a key={code} href={tel(number)} onClick={dismiss} aria-label={"Call " + name + " " + number}>
              <Flag country={code} />
              {name}
              <span>{number}</span>
              <Phone size={16} />
            </a>
          ))}
        </div>
      </div>
      {requested && <Script src={widgetUrl} onError={unavailable} />}
    </aside>
  );
}
