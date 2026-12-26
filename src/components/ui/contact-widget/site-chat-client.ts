import { CHAT_ACTIVE } from "./contact-widget.events";

export type SiteChatRow = { id: number; owner: boolean; body: string };
export type SiteChatSend = { key: string; body: string };
export type SiteChatSnapshot = {
  messages: SiteChatRow[];
  restored: boolean;
  busy: boolean;
  failed: boolean;
  offline: boolean;
  unread: boolean;
};

type StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem">;

type ClientDeps = {
  fetchImpl?: typeof fetch;
  storage?: StorageLike | null;
  isOpen?: () => boolean;
  createKey?: () => string;
};

const PATH = "/api/site-chat";
const REQUEST_TIMEOUT_MS = 14_000;
const INITIAL_SNAPSHOT: SiteChatSnapshot = {
  messages: [],
  restored: false,
  busy: false,
  failed: false,
  offline: false,
  unread: false,
};

export class SiteChatHttpError extends Error {
  readonly status: number;
  constructor(status: number) {
    super("Site chat HTTP " + status);
    this.name = "SiteChatHttpError";
    this.status = status;
  }
}

function defaultStorage(): StorageLike | null {
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
}

export class SiteChatClient {
  private cursor = 0;
  private pending: SiteChatSend | null = null;
  private sending = false;
  private snapshot: SiteChatSnapshot = INITIAL_SNAPSHOT;
  private readonly listeners = new Set<() => void>();
  private readonly fetchImpl: typeof fetch | undefined;
  private readonly storage: StorageLike | null;
  private readonly isOpenFn: () => boolean;
  private readonly createKeyFn: () => string;

  constructor(deps: ClientDeps = {}) {
    this.fetchImpl = deps.fetchImpl;
    this.storage = deps.storage !== undefined ? deps.storage : defaultStorage();
    this.isOpenFn = deps.isOpen ?? (() => true);
    this.createKeyFn = deps.createKey ?? (() => crypto.randomUUID());
  }

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  getSnapshot = (): SiteChatSnapshot => this.snapshot;

  getServerSnapshot = (): SiteChatSnapshot => INITIAL_SNAPSHOT;

  private patch(partial: Partial<SiteChatSnapshot>) {
    this.snapshot = { ...this.snapshot, ...partial };
    for (const listener of this.listeners) listener();
  }

  private hasHistory(): boolean {
    try {
      return Boolean(this.storage?.getItem(CHAT_ACTIVE));
    } catch {
      return false;
    }
  }

  setOpen(open: boolean) {
    if (open && this.snapshot.unread) this.patch({ unread: false });
  }

  private async post(send?: SiteChatSend) {
    const init: RequestInit = {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ after: this.cursor, send }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    };
    return this.fetchImpl ? this.fetchImpl(PATH, init) : fetch(PATH, init);
  }

  private async request(send?: SiteChatSend): Promise<void> {
    let result = await this.post(send);
    if (result.headers.has("x-chat-session")) result = await this.post(send);
    if (!result.ok || result.headers.has("x-chat-session"))
      throw new SiteChatHttpError(result.status || 503);
    const data = (await result.json()) as { messages?: SiteChatRow[] };
    const rows = Array.isArray(data.messages) ? data.messages : [];
    const fresh = rows.filter((row) => row.id > this.cursor);
    if (fresh.length) {
      this.cursor = fresh[fresh.length - 1]!.id;
      const partial: Partial<SiteChatSnapshot> = {
        messages: [...this.snapshot.messages, ...fresh],
      };
      if (!this.isOpenFn() && fresh.some((row) => row.owner))
        partial.unread = true;
      this.patch(partial);
    }
  }

  async poll(): Promise<void> {
    try {
      if (this.cursor || this.hasHistory()) await this.request();
      this.patch({ restored: true, offline: false });
    } catch {
      this.patch({ offline: true, restored: true });
    }
  }

  async submit(draftText: string): Promise<boolean> {
    const body = draftText.trim();
    if (!body || this.sending) return false;
    this.sending = true;
    this.patch({ busy: true, failed: false });
    try {
      if (this.pending?.body !== body)
        this.pending = { body, key: this.createKeyFn() };
      try {
        await this.request(this.pending);
      } catch (error) {
        if (!(error instanceof SiteChatHttpError) || error.status !== 410)
          throw error;
        // Доступ истёк: сервер очистил cookie, продолжаем в новом диалоге.
        this.cursor = 0;
        try {
          this.storage?.removeItem(CHAT_ACTIVE);
        } catch {
          // Хранилище недоступно — cookie уже очищена сервером.
        }
        this.patch({ messages: [] });
        await this.request(this.pending);
      }
      this.pending = null;
      try {
        this.storage?.setItem(CHAT_ACTIVE, "1");
      } catch {
        // Работа в текущей вкладке сохраняется и без localStorage.
      }
      this.patch({ offline: false });
      return true;
    } catch {
      this.patch({ failed: true });
      return false;
    } finally {
      this.sending = false;
      this.patch({ busy: false });
    }
  }
}
