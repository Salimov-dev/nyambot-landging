import { afterEach, describe, expect, it, vi } from "vitest";
import { BlogAction } from "./blog-metrics";

vi.mock("@/config/analytics.config", () => ({
  ANALYTICS_CONFIG: { yandexMetrikaId: "101" },
}));

type ActionProps = {
  onClick?: () => void;
  target?: string;
  rel?: string;
};

const renderProps = (
  messenger?: "click_max_demo" | "click_tg_bot",
  goal: "blog_demo_click" | "blog_launch_click" = "blog_demo_click",
) =>
  (
    BlogAction({
      article: "bot-dlya-kofeini",
      goal,
      messenger,
      href: "https://max.ru/id183401217970_bot?start=src_landing",
      children: "Демо",
    }) as unknown as { props: ActionProps }
  ).props;

describe("кнопки статей блога", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("демо MAX открывается в новой вкладке и шлёт цели демо мессенджера", () => {
    const ym = vi.fn();
    vi.stubGlobal("window", { ym });
    const props = renderProps("click_max_demo");
    expect(props.target).toBe("_blank");
    expect(props.rel).toContain("noopener");
    props.onClick?.();
    expect(ym.mock.calls).toEqual([
      [101, "reachGoal", "blog_demo_click", { article: "bot-dlya-kofeini" }],
      [101, "reachGoal", "click_max_demo", { article: "bot-dlya-kofeini" }],
      [
        101,
        "reachGoal",
        "click_messenger_demo",
        { article: "bot-dlya-kofeini" },
      ],
    ]);
  });

  it("демо Телеграм шлёт свою цель и общую цель мессенджера", () => {
    const ym = vi.fn();
    vi.stubGlobal("window", { ym });
    renderProps("click_tg_bot").onClick?.();
    expect(ym.mock.calls).toEqual([
      [101, "reachGoal", "blog_demo_click", { article: "bot-dlya-kofeini" }],
      [101, "reachGoal", "click_tg_bot", { article: "bot-dlya-kofeini" }],
      [
        101,
        "reachGoal",
        "click_messenger_demo",
        { article: "bot-dlya-kofeini" },
      ],
    ]);
  });

  it("кнопка заявки внизу статьи не путается с кликом по демо", () => {
    const ym = vi.fn();
    vi.stubGlobal("window", { ym });
    const props = renderProps(undefined, "blog_launch_click");
    expect(props.target).toBeUndefined();
    props.onClick?.();
    expect(ym.mock.calls).toEqual([
      [101, "reachGoal", "blog_launch_click", { article: "bot-dlya-kofeini" }],
    ]);
  });
});
