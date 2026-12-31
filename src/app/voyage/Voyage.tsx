"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  DOWNLOAD_LINKS,
  EXTERNAL_LINKS,
  PORTS,
  SIGNET_DOWNLOAD_LINKS,
} from "../constants";
import { setSail, type View } from "./sail";

export function Voyage({ isSignet }: { isSignet: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const lead = useRef<HTMLDivElement>(null);
  const ship = useRef<ReturnType<typeof setSail>>(null);
  const [view, setView] = useState<View>({
    port: 0,
    hush: false,
    night: false,
    sailing: true,
  });
  const links = isSignet ? SIGNET_DOWNLOAD_LINKS : DOWNLOAD_LINKS;

  useEffect(() => {
    if (!canvas.current || !lead.current) return;
    const voyage = setSail(canvas.current, lead.current, setView);
    if (!voyage) return;
    ship.current = voyage;
    return voyage.stop;
  }, []);

  return (
    <main className={view.night ? "night" : undefined}>
      {/* biome-ignore lint/a11y/noAriaHiddenOnFocusable: a canvas without a tabindex cannot take focus */}
      <canvas ref={canvas} aria-hidden="true" />
      <nav className={isSignet ? "signet-nav" : undefined}>
        <div className="brand">
          <span className="mark">
            <Image src="/ship.svg" alt="" width={58} height={58} priority />
            <Image src="/wave.svg" alt="" width={58} height={58} priority />
          </span>
          Noah
          {isSignet && <span className="signet">Signet</span>}
        </div>
        <a
          className="chip github"
          href={EXTERNAL_LINKS.github}
          aria-label="GitHub"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M10.226 17.284c-2.965-.36-5.054-2.493-5.054-5.256 0-1.123.404-2.336 1.078-3.144-.292-.741-.247-2.314.09-2.965.898-.112 2.111.36 2.83 1.01.853-.269 1.752-.404 2.853-.404 1.1 0 1.999.135 2.807.382.696-.629 1.932-1.1 2.83-.988.315.606.36 2.179.067 2.942.72.854 1.101 2 1.101 3.167 0 2.763-2.089 4.852-5.098 5.234.763.494 1.28 1.572 1.28 2.807v2.336c0 .674.561 1.056 1.235.786 4.066-1.55 7.255-5.615 7.255-10.646C23.5 6.188 18.334 1 11.978 1 5.62 1 .5 6.188.5 12.545c0 4.986 3.167 9.12 7.435 10.669.606.225 1.19-.18 1.19-.786V20.63a2.9 2.9 0 0 1-1.078.224c-1.483 0-2.359-.808-2.987-2.313-.247-.607-.517-.966-1.034-1.033-.27-.023-.359-.135-.359-.27 0-.27.45-.471.898-.471.652 0 1.213.404 1.797 1.235.45.651.921.943 1.483.943.561 0 .92-.202 1.437-.719.382-.381.674-.718.944-.943" />
          </svg>
          <span>GitHub</span>
        </a>
        <a
          className="chip telegram"
          href={EXTERNAL_LINKS.telegram}
          aria-label="Telegram"
        >
          <svg viewBox="22 36 74 62" aria-hidden="true">
            <path d="M28.9700376,63.3244248 C47.6273373,55.1957357 60.0684594,49.8368063 66.2934036,47.2476366 C84.0668845,39.855031 87.7600616,38.5708563 90.1672227,38.528 C90.6966555,38.5191258 91.8804274,38.6503351 92.6472251,39.2725385 C93.294694,39.7979149 93.4728387,40.5076237 93.5580865,41.0057381 C93.6433345,41.5038525 93.7494885,42.63857 93.6651041,43.5252052 C92.7019529,53.6451182 88.5344133,78.2034783 86.4142057,89.5379542 C85.5170662,94.3339958 83.750571,95.9420841 82.0403991,96.0994568 C78.3237996,96.4414641 75.5015827,93.6432685 71.9018743,91.2836143 C66.2690414,87.5912212 63.0868492,85.2926952 57.6192095,81.6896017 C51.3004058,77.5256038 55.3966232,75.2369981 58.9976911,71.4967761 C59.9401076,70.5179421 76.3155302,55.6232293 76.6324771,54.2720454 C76.6721165,54.1030573 76.7089039,53.4731496 76.3346867,53.1405352 C75.9604695,52.8079208 75.4081573,52.921662 75.0095933,53.0121213 C74.444641,53.1403447 65.4461175,59.0880351 48.0140228,70.8551922 C45.4598218,72.6091037 43.1463059,73.4636682 41.0734751,73.4188859 C38.7883453,73.3695169 34.3926725,72.1268388 31.1249416,71.0646282 C27.1169366,69.7617838 23.931454,69.0729605 24.208838,66.8603276 C24.3533167,65.7078514 25.9403832,64.5292172 28.9700376,63.3244248 Z" />
          </svg>
          <span>Telegram</span>
        </a>
      </nav>

      <div className="lead" ref={lead}>
        <div className="words" aria-live={view.sailing ? "off" : "polite"}>
          {PORTS.map(({ city, title, text }, i) => {
            const Title = i === 0 ? "h1" : "h2";
            return (
              <div
                key={city}
                className={i === view.port && !view.hush ? "on" : undefined}
              >
                <Title>
                  {title[0]} <br />
                  {title[1]}
                </Title>
                <p>{text}</p>
              </div>
            );
          })}
        </div>
        <div className="get">
          <a className="pill" href={links.testflight}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M18.71 19.5C17.88 20.74 17 21.95 15.66 21.97C14.32 22 13.89 21.18 12.37 21.18C10.84 21.18 10.37 21.95 9.09997 22C7.78997 22.05 6.79997 20.68 5.95997 19.47C4.24997 17 2.93997 12.45 4.69997 9.39C5.56997 7.87 7.12997 6.91 8.81997 6.88C10.1 6.86 11.32 7.75 12.11 7.75C12.89 7.75 14.37 6.68 15.92 6.84C16.57 6.87 18.39 7.1 19.56 8.82C19.47 8.88 17.39 10.1 17.41 12.63C17.44 15.65 20.06 16.66 20.09 16.67C20.06 16.74 19.67 18.11 18.71 19.5ZM13 3.5C13.73 2.67 14.94 2.04 15.94 2C16.07 3.17 15.6 4.35 14.9 5.19C14.21 6.04 13.07 6.7 11.95 6.61C11.8 5.46 12.36 4.26 13 3.5Z" />
            </svg>
            Get it on iPhone
          </a>
          <a className="pill" href={links.playstore}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M3,20.5V3.5C3,2.91 3.34,2.39 3.84,2.15L13.69,12L3.84,21.85C3.34,21.6 3,21.09 3,20.5M16.81,15.12L6.05,21.34L14.54,12.85L16.81,15.12M20.16,10.81C20.5,11.08 20.75,11.5 20.75,12C20.75,12.5 20.53,12.9 20.18,13.18L17.89,14.5L15.39,12L17.89,9.5L20.16,10.81M6.05,2.66L16.81,8.88L14.54,11.15L6.05,2.66Z" />
            </svg>
            Get it on Android
          </a>
        </div>
        <p className="fine">
          {isSignet
            ? "For Signet. Uses test bitcoin with no monetary value."
            : "In beta. Only keep what you’re comfortable losing."}{" "}
          {"zapstore" in links && (
            <>
              <a href={links.zapstore}>Zapstore</a>{" "}
            </>
          )}
          <a href={links.apk}>Android APK</a>{" "}
          <a href={EXTERNAL_LINKS.privacy}>Privacy</a>
        </p>
        <a className="second" href={EXTERNAL_LINKS.second}>
          <Image
            src="/second-badge-black.svg"
            alt="Powered by Second"
            width={147}
            height={28}
          />
        </a>
      </div>

      <fieldset className="log" aria-label="Voyage">
        <button
          type="button"
          aria-label={view.sailing ? "Pause the voyage" : "Sail on"}
          onClick={() => ship.current?.sail(!view.sailing)}
        >
          <svg viewBox="0 0 14 14" aria-hidden="true">
            <path
              d={
                view.sailing
                  ? "M2 1h3.5v12H2zM8.5 1H12v12H8.5z"
                  : "M3 1l10 6-10 6z"
              }
            />
          </svg>
        </button>
        {PORTS.map(({ city }, i) => (
          <button
            key={city}
            type="button"
            className="port"
            aria-label={city}
            aria-current={i === view.port ? "true" : undefined}
            onClick={() => ship.current?.goTo(i)}
          />
        ))}
      </fieldset>
    </main>
  );
}
