const MEDIA = "/videos/home/shorts";

export const SHORTS = [
  "overview",
  "pos",
  "table-qr",
  "ai-search",
  "office-lunches",
  "guest-marketing",
  "restaurant-chain",
].map((id) => ({
  id,
  title: `shorts.videos.${id}`,
  src: `${MEDIA}/${id}.mp4`,
  poster: `${MEDIA}/${id}.webp`,
}));
