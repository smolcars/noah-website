import { headers } from "next/headers";
import { Voyage } from "./voyage/Voyage";

export default async function Home() {
  const host = (await headers()).get("host")?.split(":")[0].toLowerCase();

  return <Voyage isSignet={host === "signet.beta.noahwallet.io"} />;
}
