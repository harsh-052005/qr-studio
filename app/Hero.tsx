import qr from "qrcode-generator";
const code = qr(1, "L");
code.addData("QR Studio");
code.make();
const pixels = Array.from({ length: 441 }, (_, i) => {
  const x = i % 21,
    y = Math.floor(i / 21);
  if (
    (x < 8 && y < 8) ||
    (x > 12 && y < 8) ||
    (x < 8 && y > 12) ||
    !code.isDark(y, x)
  )
    return null;
  return <rect key={i} x={x} y={y} width="1.04" height="1.04" rx=".24" />;
});
export default function Hero() {
  return (
    <section className="hero relative flex items-center">
      <div className="relative z-10">
        <h1>
          Your QR.{" "}
          <span>
            Your vibe.
            <svg viewBox="0 0 40 40" aria-hidden>
              <path
                d="M6 19L10 3M16 24L31 10M21 34L38 31"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </svg>
          </span>
        </h1>
        <p>
          Create custom QR codes that actually look good. Add your logo,
          <br className="hidden sm:block" /> match your aesthetic, and share
          anything in seconds.
        </p>
      </div>
      <svg aria-hidden className="art" viewBox="0 0 500 220">
        <defs>
          <linearGradient id="face" x2=".85" y2="1">
            <stop stopColor="#ffefff" />
            <stop offset=".32" stopColor="#c2aaff" />
            <stop offset=".72" stopColor="#9269fb" />
            <stop offset="1" stopColor="#d9bcff" />
          </linearGradient>
          <linearGradient id="rim">
            <stop stopColor="#8059cf" />
            <stop offset=".1" stopColor="#dacaff" />
            <stop offset=".25" stopColor="#6336ba" />
            <stop offset=".86" stopColor="#7750ca" />
            <stop offset=".96" stopColor="#eadfff" />
            <stop offset="1" stopColor="#8b64dd" />
          </linearGradient>
          <linearGradient id="lime" x2=".6" y2="1">
            <stop stopColor="#f6ffbf" />
            <stop offset="1" stopColor="#adf429" />
          </linearGradient>
          <path
            id="star"
            d="M0 -30 Q3 -4 24 0 Q3 4 0 30 Q-3 4 -24 0 Q-3 -4 0 -30"
          />
        </defs>
        <g fill="none" stroke="#a88ae5" strokeWidth=".8">
          <ellipse
            cx="253"
            cy="114"
            rx="222"
            ry="56"
            transform="rotate(-13 253 114)"
            opacity=".48"
          />
          <ellipse
            cx="253"
            cy="114"
            rx="188"
            ry="68"
            transform="rotate(12 253 114)"
            opacity=".24"
          />
        </g>
        <g transform="translate(268 104) rotate(13) skewX(-6) scale(1 .94)">
          <g className="float">
            <rect
              x="-76"
              y="-66"
              width="154"
              height="154"
              rx="25"
              fill="url(#rim)"
            />
            <rect
              x="-77"
              y="-77"
              width="154"
              height="154"
              rx="24"
              fill="url(#face)"
              stroke="#ebdfff"
              strokeWidth="2"
            />
            <g transform="translate(-58 -58) scale(5.52)" fill="#21143d">
              <g className="pixels">{pixels}</g>
              {["0 0", "14 0", "0 14"].map((t) => (
                <g key={t} transform={"translate(" + t + ")"}>
                  <rect
                    x=".55"
                    y=".55"
                    width="5.9"
                    height="5.9"
                    rx="1.3"
                    stroke="#21143d"
                    strokeWidth="1.1"
                    fill="none"
                  />
                  <rect x="2" y="2" width="3" height="3" rx=".6" />
                </g>
              ))}
            </g>
          </g>
        </g>
        <use
          href="#star"
          transform="translate(137 76) rotate(-13) scale(.9)"
          fill="url(#lime)"
        />
        <use
          href="#star"
          transform="translate(393 151) rotate(12) scale(.72)"
          fill="url(#face)"
        />
        <use
          href="#star"
          transform="translate(420 126) scale(.31)"
          fill="#f0eaff"
        />
        <use
          href="#star"
          transform="translate(85 165) scale(.42)"
          fill="url(#face)"
        />
        <circle cx="415" cy="42" r="5" fill="url(#face)" />
        <circle cx="158" cy="169" r="3" fill="#dbff72" />
      </svg>
    </section>
  );
}
