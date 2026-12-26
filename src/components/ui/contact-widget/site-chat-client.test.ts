import { describe, expect, it, vi } from "vitest";
import { CHAT_ACTIVE } from "./contact-widget.events";
import { SiteChatClient } from "./site-chat-client";

type SentPayload = { after: number; send?: { key: string; body: string } };

function makeStorage(initial: Record<string, string> = {}) {
  const data = new Map<string, string>(Object.entries(initial));
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
    data,
  };
}

function jsonResponse(
  body: unknown,
  options: { status?: number; sessionCreated?: boolean } = {},
) {
  return new Response(JSON.stringify(body), {
    status: options.status ?? 200,
    headers: {
      "Content-Type": "application/json",
      ...(options.sessionCreated ? { "x-chat-session": "created" } : {}),
    },
  });
}

function setup(
  handler: (payload: SentPayload, call: number) => Promise<Response>,
  options: { storageInit?: Record<string, string>; open?: boolean } = {},
) {
  const payloads: SentPayload[] = [];
  let keys = 0;
  const fetchImpl = vi.fn(async (_path: string, init?: RequestInit) => {
    const payload = JSON.parse(String(init?.body)) as SentPayload;
    payloads.push(payload);
    return handler(payload, payloads.length);
  });
  const storage = makeStorage(options.storageInit);
  let open = options.open ?? true;
  const client = new SiteChatClient({
    fetchImpl: fetchImpl as unknown as typeof fetch,
    storage,
    isOpen: () => open,
    createKey: () => `key-${++keys}`,
  });
  return {
    client,
    fetchImpl,
    payloads,
    storage,
    setOpen: (value: boolean) => {
      open = value;
    },
  };
}

describe("SiteChatClient: восстановление, опрос и приватность", () => {
  it("новый посетитель не делает ни одного запроса при просмотре", async () => {
    const { client, fetchImpl } = setup(async () =>
      jsonResponse({ messages: [] }),
    );
    await client.poll();
    expect(fetchImpl).not.toHaveBeenCalled();
    expect(client.getSnapshot().restored).toBe(true);
    expect(client.getSnapshot().messages).toEqual([]);
  });

  it("признак истории восстанавливает переписку и дальше догружает по курсору", async () => {
    const { client, payloads } = setup(
      async (payload) => {
        if (payload.after === 0)
          return jsonResponse({
            messages: [
              { id: 10, owner: false, body: "Мой вопрос" },
              { id: 11, owner: true, body: "Ответ Руслана" },
            ],
          });
        return jsonResponse({
          messages: [
            { id: 11, owner: true, body: "Ответ Руслана" },
            { id: 12, owner: true, body: "Второй ответ" },
          ],
        });
      },
      { storageInit: { [CHAT_ACTIVE]: "1" } },
    );
    await client.poll();
    await client.poll();
    expect(payloads.map((p) => p.after)).toEqual([0, 11]);
    expect(client.getSnapshot().messages.map((m) => m.body)).toEqual([
      "Мой вопрос",
      "Ответ Руслана",
      "Второй ответ",
    ]);
    expect(client.getSnapshot().restored).toBe(true);
  });

  it("обрыв сети при восстановлении показывает офлайн, но завершает индикатор загрузки; возврат сети восстанавливает историю", async () => {
    let offline = true;
    const { client } = setup(
      async () => {
        if (offline) throw new Error("network down");
        return jsonResponse({
          messages: [{ id: 1, owner: true, body: "Ответ после сбоя" }],
        });
      },
      { storageInit: { [CHAT_ACTIVE]: "1" } },
    );
    await client.poll();
    expect(client.getSnapshot()).toMatchObject({
      restored: true,
      offline: true,
      messages: [],
    });
    offline = false;
    await client.poll();
    expect(client.getSnapshot()).toMatchObject({
      restored: true,
      offline: false,
    });
    expect(client.getSnapshot().messages).toHaveLength(1);
  });

  it("свёрнутый чат ставит индикатор нового ответа только на реплики Руслана и сбрасывает при открытии", async () => {
    let rows: { id: number; owner: boolean; body: string }[] = [];
    const { client, setOpen } = setup(
      async () => jsonResponse({ messages: rows }),
      {
        storageInit: { [CHAT_ACTIVE]: "1" },
        open: false,
      },
    );
    rows = [{ id: 1, owner: false, body: "Моя реплика" }];
    await client.poll();
    expect(client.getSnapshot().unread).toBe(false);
    rows = [...rows, { id: 2, owner: true, body: "Ответ" }];
    await client.poll();
    expect(client.getSnapshot().unread).toBe(true);
    setOpen(true);
    client.setOpen(true);
    expect(client.getSnapshot().unread).toBe(false);
  });
});

describe("SiteChatClient: отправка, повторы и истечение сессии", () => {
  it("первое сообщение проходит двухшаговую выдачу cookie и сохраняется один раз", async () => {
    let step = 0;
    const { client, payloads, storage } = setup(async (payload) => {
      step++;
      if (step === 1)
        return jsonResponse({ messages: [] }, { sessionCreated: true });
      expect(step).toBe(2);
      expect(payload.send?.body).toBe("Привет Руслан");
      return jsonResponse({
        messages: [{ id: 5, owner: false, body: "Привет Руслан" }],
      });
    });
    expect(await client.submit("  Привет Руслан  ")).toBe(true);
    expect(payloads[0]?.send).toEqual(payloads[1]?.send);
    expect(client.getSnapshot().messages).toHaveLength(1);
    expect(client.getSnapshot().busy).toBe(false);
    expect(storage.data.get(CHAT_ACTIVE)).toBe("1");
  });

  it("при ошибке отправки черновик остаётся у хука, ключ повтора тот же; смена текста даёт новый ключ", async () => {
    let fail = true;
    const { client, payloads } = setup(async (payload) => {
      if (fail) return jsonResponse({}, { status: 503 });
      return jsonResponse({
        messages: [{ id: 7, owner: false, body: payload.send!.body }],
      });
    });
    expect(await client.submit("Первый текст")).toBe(false);
    expect(client.getSnapshot().failed).toBe(true);
    fail = false;
    expect(await client.submit("Первый текст")).toBe(true);
    expect(payloads[0]?.send?.key).toBe(payloads[1]?.send?.key);
    expect(client.getSnapshot().failed).toBe(false);

    await client.submit("Другой текст");
    expect(payloads[2]?.send?.key).not.toBe(payloads[1]?.send?.key);
  });

  it("при 410 (истёк доступ) очищает старый курсор и один раз начинает новый диалог с тем же ключом отправки", async () => {
    let stage = 0;
    const { client, payloads, storage } = setup(
      async (payload) => {
        stage++;
        if (stage === 1) return jsonResponse({}, { status: 410 });
        if (stage === 2)
          return jsonResponse({ messages: [] }, { sessionCreated: true });
        return jsonResponse({
          messages: [{ id: 1, owner: false, body: payload.send!.body }],
        });
      },
      { storageInit: { [CHAT_ACTIVE]: "1" } },
    );

    expect(await client.submit("Вопрос после простоя")).toBe(true);
    expect(stage).toBe(3);
    expect(payloads.map((p) => p.after)).toEqual([0, 0, 0]);
    expect(payloads[0]?.send?.key).toBe(payloads[2]?.send?.key);
    expect(client.getSnapshot().messages).toHaveLength(1);
    expect(client.getSnapshot().failed).toBe(false);
    expect(storage.data.get(CHAT_ACTIVE)).toBe("1");
  });

  it("при сбое сессии дважды подряд не зацикливается и возвращает ошибку", async () => {
    const { client, payloads } = setup(async () =>
      jsonResponse({}, { status: 410 }),
    );
    expect(await client.submit("Повтор")).toBe(false);
    expect(payloads).toHaveLength(2);
    expect(client.getSnapshot().failed).toBe(true);
    expect(client.getSnapshot().busy).toBe(false);
  });

  it("недоступный localStorage не ломает ни восстановление, ни отправку", async () => {
    const brokenStorage = {
      getItem: () => {
        throw new Error("denied");
      },
      setItem: () => {
        throw new Error("denied");
      },
      removeItem: () => {
        throw new Error("denied");
      },
    };
    const fetchImpl = vi.fn(async () =>
      jsonResponse({
        messages: [{ id: 1, owner: false, body: "Привет" }],
      }),
    );
    const client = new SiteChatClient({
      fetchImpl: fetchImpl as unknown as typeof fetch,
      storage: brokenStorage,
    });
    await client.poll();
    expect(await client.submit("Привет")).toBe(true);
    expect(client.getSnapshot().messages).toHaveLength(1);
  });
});
