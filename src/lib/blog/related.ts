import type { BlogSummary } from "./blog.data";

// Соседние темы выбираем только из опубликованных статей.
// У старых материалов relatedPath иногда ведёт на закрытую посадочную.
const TOPICS: readonly (readonly string[])[] = [
  [
    "bot-dlya-piccerii",
    "bot-dlya-dostavki-sushi-i-rollov",
    "mini-prilozhenie-piccy-i-rollov",
    "dobavka-i-srednii-chek",
  ],
  [
    "bot-dlya-kofeini",
    "mini-prilozhenie-kofeini",
    "online-oplata",
    "dobavka-i-srednii-chek",
  ],
  [
    "bot-dlya-zakaza-obedov-v-ofis",
    "obedy-v-ofis",
    "mini-prilozhenie-stolovoi",
    "ochered-kuhni",
  ],
  [
    "svoya-dostavka-bez-komissii",
    "ekonomika-pryamyh-zakazov",
    "dostavka-svoi-kurery",
    "dostavka-i-samovyvoz",
  ],
  [
    "qr-menyu-dlya-restorana",
    "zakaz-so-stola-po-qr",
    "dozakazy-v-zale",
    "pervyi-ekran-i-menyu",
  ],
  [
    "zakazy-v-messendzherah",
    "bot-dlya-dostavki-edy-v-max",
    "bot-dlya-dostavki-edy-v-telegram",
    "dostavka-i-samovyvoz",
    "mini-prilozhenie-i-chat-bot",
    "zapusk-mini-prilozheniya",
  ],
  [
    "dostavka-i-samovyvoz",
    "dostavka-svoi-kurery",
    "status-zakaza",
    "ochered-kuhni",
    "online-oplata",
    "obedy-v-ofis",
    "mini-prilozhenie-stolovoi",
  ],
  [
    "mini-prilozhenie-rkeeper",
    "mini-prilozhenie-iiko",
    "integracii-iiko-rkeeper",
    "zakaz-so-stola-po-qr",
  ],
  [
    "pervyi-ekran-i-menyu",
    "zakaz-so-stola-po-qr",
    "dozakazy-v-zale",
    "odin-qr-kod-max-telegram",
    "brendirovanie",
    "ii-poisk",
  ],
  [
    "mini-prilozhenie-restorana",
    "mini-prilozhenie-i-chat-bot",
    "zakazy-v-messendzherah",
    "chto-takoe-nyambot",
    "chem-otlichaetsya-nyambot",
    "zapusk-mini-prilozheniya",
  ],
  [
    "upravlenie-tochkami",
    "vybor-filiala",
    "brendirovanie",
    "mini-prilozhenie-restorana",
  ],
  [
    "mini-prilozhenie-piccy-i-rollov",
    "bot-dlya-dostavki-edy-v-telegram",
    "qr-na-upakovke",
    "mini-prilozhenie-shaurma-shaverma-kebab",
    "mini-prilozhenie-kofeini",
    "dobavka-i-srednii-chek",
  ],
  [
    "ekonomika-pryamyh-zakazov",
    "qr-na-upakovke",
    "vozvrat-gostei",
    "bally-i-povtornyi-zakaz",
    "ocenka-akcii",
  ],
  [
    "ocenka-akcii",
    "porog-akcii",
    "dobavka-i-srednii-chek",
    "analitika-blyud",
    "ii-poisk",
  ],
  [
    "obedy-v-ofis",
    "mini-prilozhenie-stolovoi",
    "ochered-kuhni",
    "mini-prilozhenie-kofeini",
  ],
];

export function relatedPosts(
  article: BlogSummary,
  articles: readonly BlogSummary[],
) {
  const topics = TOPICS.filter((group) => group.includes(article.slug));
  const candidates = articles.filter((item) => item.slug !== article.slug);
  const priority = (item: BlogSummary) => {
    if (topics.some((group) => group.includes(item.slug))) return 2;
    if (article.relatedPath && item.relatedPath === article.relatedPath)
      return 1;
    return 0;
  };
  return candidates.sort((a, b) => priority(b) - priority(a)).slice(0, 3);
}
