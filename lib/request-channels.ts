export const requestChannels = ["Telegram", "MAX", "WhatsApp"] as const;

export const requestDelivery = {
 telegram: "https://t.me/ermolova_ekaterina",
 endpoint: "/api/requests",
};

export function telegramDraft(message: string) {
 const url = new URL(requestDelivery.telegram);
 url.searchParams.set("text", message);
 return url.href;
}
