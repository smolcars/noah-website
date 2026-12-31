export const DOWNLOAD_LINKS = {
  testflight: "https://testflight.apple.com/join/YQW6fu9w",
  playstore:
    "https://play.google.com/store/apps/details?id=com.noahwallet.mainnet",
  apk: "https://github.com/smolcars/noah/releases/latest/download/noah-mainnet.apk",
  zapstore: "https://zapstore.dev/apps/com.noahwallet.mainnet",
} as const;

export const SIGNET_DOWNLOAD_LINKS = {
  testflight: "https://testflight.apple.com/join/E4P44dXF",
  playstore:
    "https://play.google.com/store/apps/details?id=com.noahwallet.signet",
  apk: "https://github.com/smolcars/noah/releases/latest/download/noah-signet.apk",
} as const;

export const EXTERNAL_LINKS = {
  github: "https://github.com/smolcars/noah",
  telegram: "https://t.me/blixtwallet/605026",
  privacy: "https://github.com/smolcars/noah/blob/master/PRIVACY.md",
  second: "https://second.tech",
} as const;

// In the order the ship passes them.
export const PORTS = [
  {
    city: "New York",
    title: ["Bitcoin,", "simply."],
    text: "Noah is a bitcoin wallet for iPhone and Android. It sails on Ark, so your money moves fast and stays yours.",
  },
  {
    city: "Barcelona",
    title: ["Many aboard,", "one ticket."],
    text: "Ark carries many people’s bitcoin on a single on-chain transaction. You hold the signed path to your share.",
  },
  {
    city: "Fuji",
    title: ["Pay at", "full speed."],
    text: "You sign, the Ark server signs, and it’s there in seconds. Free between Ark wallets, and it pays any Lightning invoice too.",
  },
  {
    city: "Seoul",
    title: ["Fresh before", "the leaves fall."],
    text: "Noah renews your bitcoin about every 28 days. Until then, a payment you received relies on its sender and the server not cheating together.",
  },
  {
    city: "Stockholm",
    title: ["Go ashore", "any time."],
    text: "If the server ever goes dark, Noah can bring your bitcoin back on-chain by itself. It takes a day or more, plus network fees.",
  },
] as const;
