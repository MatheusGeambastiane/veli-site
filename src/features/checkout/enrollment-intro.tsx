import Image from "next/image";
import { useState, useEffect } from "react";
import { checkoutService } from "./services/checkout-service";

const currency = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

function CatalogPrice() {
  const [total, setTotal] = useState<number>();
  useEffect(() => {
    let active = true;
    checkoutService
      .getOffers()
      .then(({ data }) => {
        const prices = data.results
          .filter((offer) =>
            offer.student_classes.some(
              (c) => c.is_active !== false && !c.is_generic,
            ),
          )
          .flatMap((offer) => offer.billing_options)
          .filter(
            (b) =>
              b.is_active &&
              b.type === "one_time" &&
              b.billing_method === "credit_card" &&
              b.allowed_installments.includes(12),
          )
          .map((b) => Number(b.price))
          .filter((price) => Number.isFinite(price) && price > 0);
        if (active && prices.length) setTotal(Math.min(...prices));
      })
      .catch(() => {
        /* The selector handles catalog failures and retry. */
      });
    return () => {
      active = false;
    };
  }, []);
  if (!total)
    return (
      <p className="subprice">
        Consulte os valores disponíveis para sua turma.
      </p>
    );
  return (
    <>
      <div className="price">
        <small>A partir de 12x de</small>
        <b>{currency.format(total / 12).replace(/,00$/, "")}</b>
      </div>
      <p className="subprice">No cartão · {currency.format(total)} no total</p>
    </>
  );
}

export function EnrollmentIntro({ onFrench }: { onFrench: () => void }) {
  return (
    <div className="veliPromo">
      <header className="wrap header">
        <a href="#conteudo" aria-label="Veli, início" className="logo">
          <Image
            unoptimized
            src="/images/generated/veli-logo-320.png"
            alt="Veli"
            width={320}
            height={201}
          />
        </a>
        <a className="head-cta" href="#turmas">
          Quero me matricular
        </a>
      </header>
      <section className="hero" aria-labelledby="heroTitle">
        <div className="wrap hero-grid">
          <div>
            <div className="eyebrow">Matrículas abertas</div>
            <h1 id="heroTitle">
              Speak <span>beyond borders.</span>
            </h1>
            <p className="hero-copy">
              Aprenda inglês ou francês com aulas gravadas para estudar no seu
              ritmo e aulas ao vivo com professores para colocar o idioma em
              prática.
            </p>
            <div className="hero-languages">
              <span>
                <Image
                  unoptimized
                  src="/flags/fr.svg"
                  alt=""
                  width={36}
                  height={24}
                />{" "}
                Francês
              </span>
              <span>
                <Image
                  unoptimized
                  src="/flags/us.svg"
                  alt=""
                  width={36}
                  height={24}
                />{" "}
                Inglês
              </span>
            </div>
          </div>
          <div className="hero-offer">
            <p className="offer-label">Seu próximo idioma começa aqui</p>
            <CatalogPrice />
            <a className="cta" href="#turmas">
              Quero me matricular
            </a>
            <p className="trusted">
              Escolha seu idioma e horário em poucos cliques.
            </p>
          </div>
        </div>
      </section>
      <section className="wrap method" aria-labelledby="methodTitle">
        <div className="method-intro">
          <div className="eyebrow dark">Como é o curso?</div>
          <h2 id="methodTitle">Aprenda. Pratique. Evolua.</h2>
          <p>Aulas gravadas no seu ritmo, com encontros ao vivo toda semana.</p>
        </div>
        <div className="method-visuals">
          <article className="method-feature">
            <div className="feature-art recorded" aria-hidden="true">
              <svg viewBox="0 0 250 160" fill="none">
                <rect
                  x="26"
                  y="22"
                  width="198"
                  height="115"
                  rx="14"
                  fill="#fff8e3"
                  stroke="#0b1f4d"
                  strokeWidth="2"
                />
                <rect
                  x="37"
                  y="33"
                  width="176"
                  height="81"
                  rx="9"
                  fill="#2563eb"
                />
                <path
                  d="M52 49h41M52 58h29"
                  stroke="#fff8e3"
                  strokeWidth="3"
                  strokeLinecap="round"
                  opacity=".7"
                />
                <circle cx="125" cy="75" r="23" fill="#f7c44e" />
                <path d="m119 64 19 11-19 11V64Z" fill="#0b1f4d" />
                <rect
                  x="45"
                  y="122"
                  width="155"
                  height="4"
                  rx="2"
                  fill="#c7d5ef"
                />
                <rect
                  x="45"
                  y="122"
                  width="92"
                  height="4"
                  rx="2"
                  fill="#2563eb"
                />
                <circle cx="137" cy="124" r="4" fill="#2563eb" />
              </svg>
            </div>
            <div className="feature-copy">
              <h3>Aulas gravadas</h3>
              <p>
                Assista e revise quando quiser, com 12 meses de acesso à
                plataforma.
              </p>
            </div>
          </article>
          <article className="method-feature">
            <div className="feature-art live" aria-hidden="true">
              <svg viewBox="0 0 250 160" fill="none">
                <rect
                  x="23"
                  y="21"
                  width="204"
                  height="117"
                  rx="14"
                  fill="#fff8e3"
                  stroke="#0b1f4d"
                  strokeWidth="2"
                />
                <rect
                  x="34"
                  y="32"
                  width="116"
                  height="84"
                  rx="8"
                  fill="#dce9ff"
                />
                <circle cx="92" cy="62" r="17" fill="#2563eb" />
                <path
                  d="M64 108v-6c0-17 13-29 28-29s28 12 28 29v6"
                  fill="#2563eb"
                />
                <rect
                  x="159"
                  y="32"
                  width="57"
                  height="39"
                  rx="6"
                  fill="#f7c44e"
                />
                <circle cx="187" cy="45" r="8" fill="#0b1f4d" />
                <path
                  d="M174 66v-2c0-8 5-13 13-13s13 5 13 13v2"
                  fill="#0b1f4d"
                />
                <rect
                  x="159"
                  y="78"
                  width="57"
                  height="38"
                  rx="6"
                  fill="#dce9ff"
                />
                <circle cx="187" cy="91" r="8" fill="#2563eb" />
                <path
                  d="M174 111v-2c0-8 5-13 13-13s13 5 13 13v2"
                  fill="#2563eb"
                />
                <circle cx="113" cy="127" r="4" fill="#2563eb" />
                <circle cx="125" cy="127" r="4" fill="#2563eb" />
                <circle cx="137" cy="127" r="4" fill="#2563eb" />
              </svg>
            </div>
            <div className="feature-copy">
              <h3>Aulas ao vivo</h3>
              <p>
                Encontros de 60 minutos por semana com professores para
                conversar e tirar dúvidas.
              </p>
            </div>
          </article>
          <article className="method-feature">
            <div className="feature-art quiz" aria-hidden="true">
              <svg viewBox="0 0 250 160" fill="none">
                <rect
                  x="53"
                  y="17"
                  width="144"
                  height="126"
                  rx="13"
                  fill="#fff8e3"
                  stroke="#0b1f4d"
                  strokeWidth="2"
                />
                <rect
                  x="66"
                  y="30"
                  width="118"
                  height="21"
                  rx="5"
                  fill="#2563eb"
                />
                <text
                  x="125"
                  y="45"
                  fontSize="11"
                  fontFamily="Arial,sans-serif"
                  fill="#fff8e3"
                  textAnchor="middle"
                  fontWeight="bold"
                >
                  Bonjour!
                </text>
                <rect
                  x="66"
                  y="61"
                  width="118"
                  height="21"
                  rx="5"
                  fill="#dce9ff"
                  stroke="#2563eb"
                  strokeWidth="1.5"
                />
                <circle cx="76" cy="71" r="5" fill="#2563eb" />
                <path
                  d="m73 71 2 2 4-4"
                  stroke="white"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <text
                  x="86"
                  y="75"
                  fontSize="10"
                  fontFamily="Arial,sans-serif"
                  fill="#0b1f4d"
                  fontWeight="bold"
                >
                  Olá
                </text>
                <rect
                  x="66"
                  y="89"
                  width="118"
                  height="17"
                  rx="5"
                  fill="#e7e4d8"
                />
                <rect
                  x="74"
                  y="96"
                  width="41"
                  height="3"
                  rx="1.5"
                  fill="#a9b2c4"
                />
                <rect
                  x="66"
                  y="113"
                  width="118"
                  height="17"
                  rx="5"
                  fill="#e7e4d8"
                />
                <rect
                  x="74"
                  y="120"
                  width="57"
                  height="3"
                  rx="1.5"
                  fill="#a9b2c4"
                />
                <circle
                  cx="194"
                  cy="42"
                  r="13"
                  fill="#f7c44e"
                  stroke="#0b1f4d"
                  strokeWidth="1.5"
                />
                <path
                  d="m188 42 4 4 8-9"
                  stroke="#0b1f4d"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <div className="feature-copy">
              <h3>Quizzes e atividades</h3>
              <p>
                Exercite o que aprendeu e ganhe confiança para usar o idioma.
              </p>
            </div>
          </article>
        </div>
        <a className="cta method-cta" href="#turmas">
          Quero começar meu curso
        </a>
      </section>
      <section className="lara-section" aria-labelledby="laraTitle">
        <div className="wrap lara-grid">
          <figure className="lara-photo">
            <Image
              unoptimized
              src="/images/generated/lara-canro-500.jpg"
              alt="Lara Canro, professora e cofundadora da Veli"
              width={500}
              height={625}
            />
            <figcaption>Lara Canro · Cofundadora da Veli</figcaption>
          </figure>
          <div>
            <div className="eyebrow dark">
              Conheça sua professora de francês
            </div>
            <h2 id="laraTitle">Bonjour! Eu sou a Lara.</h2>
            <p>
              Na Veli, o idioma sai do livro e entra na sua vida. Nas aulas de
              francês com Lara, você ganha espaço para experimentar, praticar e
              conversar com confiança, mesmo começando do zero.
            </p>
            <a className="cta" href="#turmas" onClick={onFrench}>
              Quero aprender com a Lara
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

export function EnrollmentFaq() {
  return (
    <div className="veliPromo">
      <section className="wrap faq">
        <h2>Ficou alguma dúvida?</h2>
        <details>
          <summary>Posso começar do zero?</summary>
          <p>Sim. As turmas iniciantes abrangem os níveis A1 e A2.</p>
        </details>
        <details>
          <summary>Como funcionam as aulas?</summary>
          <p>
            Você estuda com conteúdos gravados, quizzes e atividades e tem um
            encontro ao vivo por semana, com 60 minutos. O acesso à plataforma é
            de 12 meses.
          </p>
        </details>
        <details>
          <summary>Quem vai me ensinar francês?</summary>
          <p>Confira o professor de cada turma na escolha do horário.</p>
        </details>
        <a className="cta" href="#turmas">
          Quero me matricular
        </a>
      </section>
      <footer className="footer">
        Veli Escola de Idiomas · Speak beyond borders
      </footer>
    </div>
  );
}
