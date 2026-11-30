import {
  buildDemoBotLink,
  DEMO_START_SOURCE,
} from "@/shared/utm-rules/utm-rules.shared";

/** Демо-боты «Кусочка» — голые ссылки; по сайту ходят только с источником. */
const DEMO_BOTS = {
  telegram: "https://t.me/kusochek_demo_bot",
  max: "https://max.ru/id183401217970_bot",
} as const;

export const LINKS = {
  crm: "https://crm.nyambot.ru",
  crew: "https://crew.nyambot.ru",
  docs: "https://guide.nyambot.ru",
  /** Логотип участника проекта обязан вести на сайт Фонда (Положение № 165-Пр, ст. 4) */
  skolkovo: "https://sk.ru",
  /** Регистрация магазина в ЮKassa по реферальной ссылке Нямбота — та же, что
   *  в СРМ (`yookassaReferral`) и справочнике. Упоминание ЮKassa на сайте
   *  ведёт сюда (Руслан 23.10.2026). */
  yookassaReferral: "https://yookassa.ru/joinups/?source=nyambot",
  /** Каналы поддержки. Порядок показа везде — MAX → Телеграм → почта. */
  support: {
    /** Профиль поддержки в MAX (ссылка «Поделиться» из приложения; аккаунт ООО — Руслан 12.10.2026). */
    max: "https://max.ru/u/f9LHodD0cOKBz2QXi9CSIAU7TfoRLFn7tBg1EtSL9PkMlcIb5Bqe4Fu8U4k",
    telegram: "https://t.me/nyambot_support",
    email: "mailto:support@nyambot.ru",
  },

  demo: {
    ...DEMO_BOTS,
    /** Кнопки демо на лендинге и посадочных: бот считает «Старт» по источнику
     *  `?start=src_landing` (план «UTM-метки», Ф4). */
    fromLanding: {
      telegram: buildDemoBotLink(DEMO_BOTS.telegram, DEMO_START_SOURCE.LANDING),
      max: buildDemoBotLink(DEMO_BOTS.max, DEMO_START_SOURCE.LANDING),
    },
    /** Общий QR-код демо: страница выбора «MAX или Телеграм» — та же, что у
     *  заведений на Нямботе (`/go/<адрес>`). */
    chooser: "/demo",
  },

  /** Посадочные страницы под поисковые запросы (тексты — landing-pages.config) */
  pages: {
    blog: "/blog",
    iiko: "/iiko",
    rkeeper: "/rkeeper",
    /** Все интеграции разом: кассы, оплата, доставка */
    integrations: "/integracii",
    messengers: "/zakazy-v-max-i-telegram",
    miniapp: "/mini-prilozhenie-dlya-restorana",
    faq: "/voprosy",
    network: "/set-i-franshiza",
    ownChannels: "/sayt-ili-prilozhenie",
    security: "/bezopasnost",
    /** Заявка на запуск — куда ведёт «Запустим за тебя бесплатно» */
    zapusk: "/zapusk",
    /** Один QR-код на MAX и Телеграм — посадочная под рекламу */
    qrCode: "/odin-qr-kod",
    /** Витрина и страница QR-кода в цветах заведения — лого и цветовая схема бренда */
    branding: "/brendirovanie",
    /** Приложение «Команда»: админ смены, повар, свои курьеры, Яндекс.Доставка */
    komanda: "/komanda",
    /** Лояльность Нямбота: баллы, акции, промокоды, подарки, предложение дня */
    loyalty: "/loyalnost",
    /** Модуль «Работа с залом»: обычная бронь стола и заказ по QR на столе */
    hall: "/rabota-s-zalom",
    corporateLunches: "/korporativnye-obedy",
    /** Электронное меню с заказом со стола — под поисковый спрос «QR-меню» */
    electronicMenu: "/elektronnoe-menyu",
    /** Онлайн-бронь столов с iiko и R-Keeper */
    tableBooking: "/bron-stolov",
    /** Модули к лицензии: цены, покупка, срок */
    modules: "/moduli",
  },

  /** Якоря секций главной */
  anchors: {
    tryDemo: "#try-demo",
    pricing: "#pricing",
  },

  legal: {
    privacy: "/legal/privacy",
    terms: "/legal/terms",
    offer: "/legal/offer",
    cookies: "/legal/cookies",
    tariffs: "/legal/tariffs",
    /** Согласие на обработку ПДн при отправке заявки на запуск */
    briefConsent: "/legal/brief-consent",
    /** Согласие на обработку ПДн пользователя СРМ — галочка регистрации */
    crmConsent: "/legal/crm-consent",
  },

  social: {
    telegram: "https://t.me/nyambot_ru",
    max: "https://max.ru/id183401217970_biz",
    rutube: "https://rutube.ru/channel/28468267/",
    vk: "https://vk.com/nyambot_ru",
    youtube: "https://www.youtube.com/@nyambot_ru",
    ok: "https://ok.ru/group/70000051407337",
    dzen: "https://dzen.ru/nyambot",
  },
} as const;
