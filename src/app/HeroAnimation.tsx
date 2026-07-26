export default function HeroAnimation() {
  return (
    <div
      className="heroAnim"
      role="img"
      aria-label="Ilustração animada da construção de um software em quatro etapas: ideia, blueprint, código e sistema em produção conectado a nuvem, aplicativo, usuários e dados"
    >
      <svg
        className="heroAnimSvg"
        viewBox="0 0 640 640"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="haPanel" x1="156" y1="84" x2="484" y2="420" gradientUnits="userSpaceOnUse">
            <stop stopColor="#0b1522" />
            <stop offset="1" stopColor="#04070c" />
          </linearGradient>
          <linearGradient id="haRail" x1="84" y1="516" x2="556" y2="516" gradientUnits="userSpaceOnUse">
            <stop stopColor="#2388ff" />
            <stop offset="1" stopColor="#8ec8ff" />
          </linearGradient>
          <linearGradient id="haAreaFill" x1="0" y1="212" x2="0" y2="322" gradientUnits="userSpaceOnUse">
            <stop stopColor="#4da3ff" stopOpacity="0.42" />
            <stop offset="1" stopColor="#4da3ff" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="haAura" cx="0.5" cy="0.5" r="0.5">
            <stop stopColor="#4da3ff" stopOpacity="0.2" />
            <stop offset="0.55" stopColor="#2388ff" stopOpacity="0.06" />
            <stop offset="1" stopColor="#2388ff" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="haNodeFill" cx="0.5" cy="0.32" r="0.78">
            <stop stopColor="#12324f" />
            <stop offset="1" stopColor="#05090f" />
          </radialGradient>

          <filter id="haGlow" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <pattern id="haGridPattern" x="176" y="144" width="18" height="18" patternUnits="userSpaceOnUse">
            <path d="M18 0H0v18" fill="none" stroke="rgba(77,163,255,0.16)" strokeWidth="1" />
          </pattern>

          {/* frame interior — safety clip for every stage */}
          <clipPath id="haFrameClip">
            <rect x="156" y="84" width="328" height="336" rx="22" />
          </clipPath>
          {/* left-to-right reveal: sketch (stage 1) and blueprint plot (stage 2) */}
          <clipPath id="haSweepAClip">
            <rect className="haSweepA" x="170" y="136" width="304" height="272" />
          </clipPath>
          <clipPath id="haSweepBClip">
            <rect className="haSweepB" x="170" y="136" width="304" height="272" />
          </clipPath>
          {/* top-down stepped reveal: code being typed (stage 3) */}
          <clipPath id="haTypeClip">
            <rect className="haTypeReveal" x="174" y="178" width="300" height="146" />
          </clipPath>
        </defs>

        {/* ambient blue light */}
        <ellipse className="haAura" cx="320" cy="262" rx="248" ry="216" fill="url(#haAura)" />

        {/* ── stage 4 · integrations (behind the frame so the wires tuck under it) ── */}
        <g className="haStage4" opacity="1">
          <g className="haNodeFloat haNodeFloatA">
            <path className="haFlowLine" d="M172 154 C146 154, 122 148, 102 148" />
            <circle className="haFlowDot" r="3" fill="#8ec8ff">
              <animateMotion dur="2.8s" repeatCount="indefinite" path="M102 148 C122 148, 146 154, 172 154" />
            </circle>
            <g transform="translate(76 150)">
              <circle r="26" fill="url(#haNodeFill)" stroke="rgba(77,163,255,0.3)" />
              <g fill="#8ec8ff" opacity="0.9">
                <circle cx="-4" cy="-3" r="8" />
                <circle cx="6" cy="1" r="6" />
                <circle cx="-11" cy="2" r="5" />
                <rect x="-13" y="1" width="19" height="7" />
              </g>
              <path d="M0 12 V4 M-4 8 L0 4 L4 8" stroke="#05090f" strokeWidth="2" strokeLinecap="round" />
            </g>
          </g>

          <g className="haNodeFloat haNodeFloatB">
            <path className="haFlowLine" d="M468 154 C494 154, 518 148, 538 148" />
            <circle className="haFlowDot" r="3" fill="#8ec8ff">
              <animateMotion dur="3.4s" begin="-1.1s" repeatCount="indefinite" path="M468 154 C494 154, 518 148, 538 148" />
            </circle>
            <g transform="translate(564 150)">
              <circle r="26" fill="url(#haNodeFill)" stroke="rgba(77,163,255,0.3)" />
              <rect x="-9" y="-14" width="18" height="28" rx="4" fill="rgba(141,200,255,0.12)" stroke="#8ec8ff" strokeWidth="1.8" />
              <rect x="-5" y="-9" width="10" height="3" rx="1.5" fill="#4da3ff" />
              <rect x="-5" y="-3" width="7" height="3" rx="1.5" fill="rgba(141,200,255,0.6)" />
              <rect x="-3" y="8" width="6" height="2" rx="1" fill="#8ec8ff" />
            </g>
          </g>

          <g className="haNodeFloat haNodeFloatC">
            <path className="haFlowLine" d="M172 350 C146 350, 122 356, 102 356" />
            <circle className="haFlowDot" r="3" fill="#8ec8ff">
              <animateMotion dur="3.1s" begin="-0.6s" repeatCount="indefinite" path="M102 356 C122 356, 146 350, 172 350" />
            </circle>
            <g transform="translate(76 354)">
              <circle r="26" fill="url(#haNodeFill)" stroke="rgba(77,163,255,0.3)" />
              <g fill="#8ec8ff" opacity="0.5">
                <circle cx="7" cy="-4" r="4.5" />
                <path d="M1 9 C1 3.5, 4 1, 7 1 C10.5 1, 14 3.5, 14 9 Z" />
              </g>
              <g fill="#8ec8ff">
                <circle cx="-4" cy="-5" r="5.5" />
                <path d="M-13 9 C-13 2.5, -8 -0.5, -4 -0.5 C0 -0.5, 5 2.5, 5 9 Z" />
              </g>
            </g>
          </g>

          <g className="haNodeFloat haNodeFloatD">
            <path className="haFlowLine" d="M468 350 C494 350, 518 356, 538 356" />
            <circle className="haFlowDot" r="3" fill="#8ec8ff">
              <animateMotion dur="2.6s" begin="-1.6s" repeatCount="indefinite" path="M538 356 C518 356, 494 350, 468 350" />
            </circle>
            <g transform="translate(564 354)">
              <circle r="26" fill="url(#haNodeFill)" stroke="rgba(77,163,255,0.3)" />
              <g stroke="#8ec8ff" strokeWidth="1.8" fill="#060b14">
                <path d="M-11 -8 V8 M11 -8 V8" />
                <ellipse cx="0" cy="8" rx="11" ry="4.5" />
                <ellipse cx="0" cy="0" rx="11" ry="4.5" />
                <ellipse cx="0" cy="-8" rx="11" ry="4.5" />
              </g>
            </g>
          </g>
        </g>

        {/* ── the workspace frame: the one constant across every stage ── */}
        <g className="haFrameFloat">
          <rect x="156" y="84" width="328" height="336" rx="22" fill="url(#haPanel)" stroke="rgba(255,255,255,0.09)" />
          <rect
            className="haStage4 haFrameLive"
            x="156"
            y="84"
            width="328"
            height="336"
            rx="22"
            fill="none"
            stroke="rgba(77,163,255,0.45)"
            strokeWidth="1.4"
            opacity="1"
          />
          <path d="M156 124 H484" stroke="rgba(255,255,255,0.07)" />
          <g>
            <circle cx="180" cy="104" r="4" fill="rgba(141,200,255,0.55)" />
            <circle cx="196" cy="104" r="4" fill="rgba(141,200,255,0.3)" />
            <circle cx="212" cy="104" r="4" fill="rgba(141,200,255,0.16)" />
          </g>

          {/* what we are looking at, per stage */}
          <text className="haFileLabel haStage1" x="320" y="109" textAnchor="middle" opacity="0">ideia</text>
          <text className="haFileLabel haStage2" x="320" y="109" textAnchor="middle" opacity="0">blueprint</text>
          <text className="haFileLabel haStage3" x="320" y="109" textAnchor="middle" opacity="0">app.tsx</text>
          <text className="haFileLabel haStage4" x="320" y="109" textAnchor="middle" opacity="1">maia.app · produção</text>

          <g className="haStage4" opacity="1">
            <circle className="haLiveRing" cx="460" cy="104" r="4" fill="none" stroke="#4da3ff" strokeWidth="1.5" />
            <circle cx="460" cy="104" r="3.5" fill="#4da3ff" filter="url(#haGlow)" />
          </g>

          <g clipPath="url(#haFrameClip)">
            {/* ── stage 1 · IDEIA ── */}
            <g className="haStage1" opacity="0">
              <circle className="haBulbGlow" cx="320" cy="232" r="30" fill="rgba(77,163,255,0.22)" filter="url(#haGlow)" />
              <g className="haRays" stroke="#4da3ff" strokeWidth="2.4" strokeLinecap="round">
                <path d="M320 180 V168" />
                <path d="M283 195 L275 187" />
                <path d="M357 195 L365 187" />
                <path d="M268 232 H256" />
                <path d="M372 232 H384" />
              </g>
              <circle cx="320" cy="232" r="40" fill="rgba(77,163,255,0.07)" stroke="#4da3ff" strokeWidth="2.4" />
              <path
                className="haFilament"
                d="M307 234 C312 250, 316 226, 320 240 C324 254, 328 230, 333 240"
                stroke="#8ec8ff"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <g fill="rgba(141,200,255,0.55)">
                <rect x="306" y="272" width="28" height="7" rx="3.5" />
                <rect x="309" y="283" width="22" height="6" rx="3" />
                <rect x="312" y="293" width="16" height="5" rx="2.5" />
              </g>
              <g fill="#8ec8ff">
                <circle className="haIdeaDot haIdeaDot1" cx="252" cy="178" r="3" />
                <circle className="haIdeaDot haIdeaDot2" cx="398" cy="192" r="2.5" />
                <circle className="haIdeaDot haIdeaDot3" cx="412" cy="272" r="2" />
                <circle className="haIdeaDot haIdeaDot4" cx="238" cy="258" r="2.5" />
              </g>
              {/* rascunho: primeiras anotações */}
              <g clipPath="url(#haSweepAClip)" stroke="#8ec8ff" strokeWidth="2" strokeLinecap="round" opacity="0.4">
                <path d="M236 330 C266 322, 300 336, 348 326" />
                <path d="M236 350 C258 344, 286 354, 320 346" />
                <path d="M236 370 C252 366, 274 374, 300 368" />
              </g>
            </g>

            {/* ── stage 2 · BLUEPRINT ── */}
            <g className="haStage2" opacity="0">
              <rect x="176" y="144" width="288" height="256" fill="url(#haGridPattern)" />
              <g clipPath="url(#haSweepBClip)">
                <g stroke="rgba(255,255,255,0.24)" strokeWidth="1" strokeLinecap="round">
                  <path d="M196 152 H444 M196 147 V157 M444 147 V157" />
                  <path d="M186 204 V346 M181 204 H191 M181 346 H191" />
                </g>
                <g
                  className="haWireDash"
                  stroke="#4da3ff"
                  strokeWidth="1.6"
                  strokeDasharray="6 5"
                  fill="rgba(77,163,255,0.05)"
                >
                  <rect x="196" y="168" width="248" height="26" rx="4" />
                  <rect x="196" y="204" width="248" height="72" rx="4" />
                  <rect x="196" y="288" width="76" height="58" rx="4" />
                  <rect x="282" y="288" width="76" height="58" rx="4" />
                  <rect x="368" y="288" width="76" height="58" rx="4" />
                  <rect x="196" y="358" width="248" height="22" rx="4" />
                </g>
                <path
                  d="M196 204 L444 276 M444 204 L196 276"
                  stroke="rgba(141,200,255,0.2)"
                  strokeWidth="1"
                />
              </g>
            </g>

            {/* ── stage 3 · CÓDIGO ── */}
            <g className="haStage3" opacity="0">
              <rect x="176" y="148" width="78" height="22" rx="6" fill="rgba(77,163,255,0.14)" stroke="rgba(77,163,255,0.32)" />
              <circle cx="188" cy="159" r="3" fill="#4da3ff" />
              <rect x="198" y="156" width="44" height="6" rx="3" fill="rgba(141,200,255,0.55)" />
              <rect x="260" y="148" width="66" height="22" rx="6" fill="rgba(255,255,255,0.04)" />
              <rect x="272" y="156" width="42" height="6" rx="3" fill="rgba(255,255,255,0.14)" />

              <g clipPath="url(#haTypeClip)">
                <g fill="rgba(255,255,255,0.16)">
                  <rect x="178" y="185" width="8" height="4" rx="2" />
                  <rect x="178" y="203" width="8" height="4" rx="2" />
                  <rect x="178" y="221" width="8" height="4" rx="2" />
                  <rect x="178" y="239" width="8" height="4" rx="2" />
                  <rect x="178" y="257" width="8" height="4" rx="2" />
                  <rect x="178" y="275" width="8" height="4" rx="2" />
                  <rect x="178" y="293" width="8" height="4" rx="2" />
                  <rect x="178" y="311" width="8" height="4" rx="2" />
                </g>
                <g>
                  <rect x="196" y="184" width="48" height="6" rx="3" fill="#4da3ff" opacity="0.9" />
                  <rect x="250" y="184" width="66" height="6" rx="3" fill="#8ec8ff" opacity="0.4" />
                  <rect x="208" y="202" width="40" height="6" rx="3" fill="#8ec8ff" opacity="0.7" />
                  <rect x="254" y="202" width="78" height="6" rx="3" fill="rgba(255,255,255,0.18)" />
                  <rect x="208" y="220" width="58" height="6" rx="3" fill="#4da3ff" opacity="0.6" />
                  <rect x="272" y="220" width="44" height="6" rx="3" fill="#8ec8ff" opacity="0.35" />
                  <rect x="220" y="238" width="72" height="6" rx="3" fill="#8ec8ff" opacity="0.5" />
                  <rect x="298" y="238" width="46" height="6" rx="3" fill="rgba(255,255,255,0.2)" />
                  <rect x="208" y="256" width="50" height="6" rx="3" fill="#4da3ff" opacity="0.75" />
                  <rect x="264" y="256" width="34" height="6" rx="3" fill="#8ec8ff" opacity="0.3" />
                  <rect x="196" y="274" width="62" height="6" rx="3" fill="#8ec8ff" opacity="0.55" />
                  <rect x="264" y="274" width="58" height="6" rx="3" fill="rgba(255,255,255,0.16)" />
                  <rect x="208" y="292" width="80" height="6" rx="3" fill="#4da3ff" opacity="0.5" />
                  <rect x="296" y="292" width="40" height="6" rx="3" fill="#8ec8ff" opacity="0.4" />
                  <rect x="196" y="310" width="44" height="6" rx="3" fill="#8ec8ff" opacity="0.6" />
                  <rect className="haCaret" x="246" y="308" width="2.5" height="10" fill="#8ec8ff" />
                </g>
              </g>

              {/* build rodando */}
              <rect x="176" y="336" width="288" height="48" rx="10" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.06)" />
              <path d="M188 350 l5 5 -5 5" stroke="#4da3ff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              <rect x="202" y="352" width="84" height="5" rx="2.5" fill="rgba(141,200,255,0.55)" />
              <rect x="188" y="368" width="120" height="5" rx="2.5" fill="rgba(255,255,255,0.14)" />
              <circle cx="440" cy="360" r="9" fill="none" stroke="#4da3ff" strokeWidth="1.6" />
              <path d="M436 360 l3 3 6 -6.5" stroke="#4da3ff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </g>

            {/* ── stage 4 · SISTEMA ── */}
            <g className="haStage4" opacity="1">
              <rect x="176" y="144" width="54" height="256" rx="10" fill="rgba(77,163,255,0.07)" stroke="rgba(255,255,255,0.05)" />
              <rect x="186" y="158" width="34" height="8" rx="4" fill="#4da3ff" />
              <rect x="186" y="180" width="34" height="8" rx="4" fill="rgba(255,255,255,0.16)" />
              <rect x="186" y="198" width="26" height="8" rx="4" fill="rgba(255,255,255,0.13)" />
              <rect x="186" y="216" width="30" height="8" rx="4" fill="rgba(255,255,255,0.13)" />
              <rect x="186" y="376" width="24" height="8" rx="4" fill="rgba(255,255,255,0.1)" />

              <g fill="rgba(255,255,255,0.035)" stroke="rgba(255,255,255,0.06)">
                <rect x="242" y="144" width="68" height="56" rx="10" />
                <rect x="319" y="144" width="68" height="56" rx="10" />
                <rect x="396" y="144" width="68" height="56" rx="10" />
              </g>
              <g>
                <rect x="252" y="156" width="26" height="5" rx="2.5" fill="rgba(255,255,255,0.22)" />
                <rect x="252" y="169" width="38" height="9" rx="3" fill="#8ec8ff" opacity="0.8" />
                <rect x="252" y="187" width="48" height="3" rx="1.5" fill="rgba(77,163,255,0.22)" />
                <rect className="haKpiBar" x="252" y="187" width="34" height="3" rx="1.5" fill="#4da3ff" />

                <rect x="329" y="156" width="22" height="5" rx="2.5" fill="rgba(255,255,255,0.22)" />
                <rect x="329" y="169" width="30" height="9" rx="3" fill="#8ec8ff" opacity="0.8" />
                <rect x="329" y="187" width="48" height="3" rx="1.5" fill="rgba(77,163,255,0.22)" />
                <rect className="haKpiBar" x="329" y="187" width="44" height="3" rx="1.5" fill="#4da3ff" />

                <rect x="406" y="156" width="28" height="5" rx="2.5" fill="rgba(255,255,255,0.22)" />
                <rect x="406" y="169" width="34" height="9" rx="3" fill="#8ec8ff" opacity="0.8" />
                <rect x="406" y="187" width="48" height="3" rx="1.5" fill="rgba(77,163,255,0.22)" />
                <rect className="haKpiBar" x="406" y="187" width="24" height="3" rx="1.5" fill="#4da3ff" />
              </g>

              <rect x="242" y="212" width="222" height="116" rx="10" fill="rgba(77,163,255,0.05)" stroke="rgba(255,255,255,0.06)" />
              <path d="M254 240 H452 M254 268 H452 M254 296 H452" stroke="rgba(255,255,255,0.05)" />
              <path
                className="haArea"
                d="M254 306 L286 288 L318 296 L350 262 L382 272 L414 240 L446 226 L446 318 L254 318 Z"
                fill="url(#haAreaFill)"
              />
              <path
                className="haChartLine"
                d="M254 306 L286 288 L318 296 L350 262 L382 272 L414 240 L446 226"
                stroke="#4da3ff"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle className="haLiveRing" cx="446" cy="226" r="4.5" fill="none" stroke="#8ec8ff" strokeWidth="1.5" />
              <circle cx="446" cy="226" r="4.5" fill="#8ec8ff" filter="url(#haGlow)" />

              <g>
                <rect x="242" y="342" width="96" height="6" rx="3" fill="rgba(255,255,255,0.14)" />
                <rect x="352" y="342" width="48" height="6" rx="3" fill="rgba(77,163,255,0.35)" />
                <rect x="414" y="337" width="44" height="16" rx="8" fill="rgba(77,163,255,0.16)" stroke="rgba(77,163,255,0.3)" />
                <rect x="242" y="362" width="74" height="6" rx="3" fill="rgba(255,255,255,0.12)" />
                <rect x="352" y="362" width="36" height="6" rx="3" fill="rgba(77,163,255,0.28)" />
                <rect x="414" y="357" width="44" height="16" rx="8" fill="rgba(255,255,255,0.05)" />
                <rect x="242" y="382" width="88" height="6" rx="3" fill="rgba(255,255,255,0.1)" />
                <rect x="352" y="382" width="42" height="6" rx="3" fill="rgba(77,163,255,0.22)" />
                <rect x="414" y="377" width="44" height="16" rx="8" fill="rgba(255,255,255,0.05)" />
              </g>
            </g>
          </g>
        </g>

        {/* ── progress rail: da ideia ao sistema ── */}
        <g>
          <rect x="84" y="515" width="472" height="2" rx="1" fill="rgba(255,255,255,0.1)" />
          <rect className="haRailFill" x="84" y="515" width="472" height="2" rx="1" fill="url(#haRail)" />

          <g fill="#070b12" stroke="rgba(255,255,255,0.18)" strokeWidth="1.5">
            <circle cx="84" cy="516" r="5" />
            <circle cx="241" cy="516" r="5" />
            <circle cx="399" cy="516" r="5" />
            <circle cx="556" cy="516" r="5" />
          </g>
          <g fill="#4da3ff" filter="url(#haGlow)">
            <circle className="haTick1" cx="84" cy="516" r="5" />
            <circle className="haTick2" cx="241" cy="516" r="5" />
            <circle className="haTick3" cx="399" cy="516" r="5" />
            <circle className="haTick4" cx="556" cy="516" r="5" />
          </g>

          <g className="haRailLabel">
            <text x="84" y="548" textAnchor="middle">IDEIA</text>
            <text x="241" y="548" textAnchor="middle">BLUEPRINT</text>
            <text x="399" y="548" textAnchor="middle">CÓDIGO</text>
            <text x="556" y="548" textAnchor="middle">SISTEMA</text>
          </g>
          <g className="haRailLabelOn">
            <text className="haStage1" x="84" y="548" textAnchor="middle" opacity="0">IDEIA</text>
            <text className="haStage2" x="241" y="548" textAnchor="middle" opacity="0">BLUEPRINT</text>
            <text className="haStage3" x="399" y="548" textAnchor="middle" opacity="0">CÓDIGO</text>
            <text className="haStage4" x="556" y="548" textAnchor="middle" opacity="1">SISTEMA</text>
          </g>
        </g>
      </svg>
    </div>
  );
}
