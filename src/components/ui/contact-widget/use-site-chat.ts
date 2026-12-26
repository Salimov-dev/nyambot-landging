import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { SiteChatClient } from "./site-chat-client";

export function useSiteChat(open: boolean) {
  const [draft, setDraft] = useState("");
  const openRef = useRef(open);
  openRef.current = open;
  const clientRef = useRef<SiteChatClient | null>(null);
  if (!clientRef.current) {
    clientRef.current = new SiteChatClient({
      isOpen: () => openRef.current,
    });
  }
  const client = clientRef.current;
  const snapshot = useSyncExternalStore(
    client.subscribe,
    client.getSnapshot,
    client.getServerSnapshot,
  );

  useEffect(() => {
    client.setOpen(open);
  }, [open, client]);

  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout>;
    let polling = false;
    const poll = async () => {
      clearTimeout(timer);
      if (!active || document.hidden || polling) return;
      polling = true;
      try {
        await client.poll();
      } finally {
        polling = false;
        if (active) timer = setTimeout(poll, open ? 3000 : 10000);
      }
    };
    void poll();
    document.addEventListener("visibilitychange", poll);
    return () => {
      active = false;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", poll);
    };
  }, [open, client]);

  const submit = useCallback(async () => {
    const ok = await client.submit(draft);
    if (ok) setDraft("");
  }, [client, draft]);

  return {
    draft,
    setDraft,
    messages: snapshot.messages,
    busy: snapshot.busy,
    failed: snapshot.failed,
    offline: snapshot.offline,
    unread: snapshot.unread,
    submit,
    restored: snapshot.restored,
  };
}
