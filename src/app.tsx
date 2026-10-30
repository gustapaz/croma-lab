import {
  $,
  component$,
  useSignal,
  useStore,
  useTask$,
  useVisibleTask$,
} from "@builder.io/qwik";
import {
  change,
  applyHistory,
  contrast,
  formats,
  palettes,
  parseSnapshot,
  patterns,
  posterSVG,
  presets,
  redo,
  shuffle,
  undo,
  validPoster,
} from "./domain";
import type { Format, History, Poster, Print } from "./domain";
import { exportPoster } from "./export";
import "./app.css";

const storageKey = "croma:studio:1";
export const App = component$(() => {
  const s = useStore({
    history: { current: { ...presets[0] }, past: [], future: [] } as History,
    lastValid: { ...presets[0] } as Poster,
    prints: [] as Print[],
    nextId: 1,
    ready: false,
    page: "studio" as "studio" | "collection" | "models",
    tab: "shape" as "shape" | "text" | "color" | "format",
    notice: "",
    error: "",
    exporting: false,
    search: "",
    category: "all",
    removed: null as Print | null,
  });
  const main = useSignal<HTMLElement>();
  const densityInput = useSignal<HTMLInputElement>();
  const rotationInput = useSignal<HTMLInputElement>();
  useVisibleTask$(({ track, cleanup }) => {
    const density = track(() => s.history.current.density),
      rotation = track(() => s.history.current.rotation);
    track(() => s.tab);
    track(() => s.page);
    const densityEl = track(() => densityInput.value),
      rotationEl = track(() => rotationInput.value);
    const frame = requestAnimationFrame(() => {
      if (densityEl) densityEl.value = String(density);
      if (rotationEl) rotationEl.value = String(rotation);
    });
    cleanup(() => cancelAnimationFrame(frame));
  });
  useVisibleTask$(() => {
    try {
      const raw = localStorage.getItem(storageKey),
        snapshot = parseSnapshot(raw);
      if (snapshot) {
        applyHistory(s.history, {
          current: snapshot.current,
          past: [],
          future: [],
        });
        s.lastValid = snapshot.current;
        s.prints = snapshot.prints;
        s.nextId = snapshot.nextId;
      } else if (raw)
        s.notice =
          "Os dados locais não puderam ser lidos. Abrimos um novo estudo.";
    } catch {
      s.notice =
        "O armazenamento está indisponível. Seu trabalho ficará só nesta sessão.";
    }
    s.ready = true;
  });
  useTask$(({ track }) => {
    const current = track(() => JSON.stringify(s.history.current)),
      prints = track(() => JSON.stringify(s.prints)),
      nextId = track(() => s.nextId),
      ready = track(() => s.ready);
    if (ready && typeof window !== "undefined") {
      try {
        const candidate = JSON.parse(current);
        if (validPoster(candidate)) s.lastValid = candidate;
        localStorage.setItem(
          storageKey,
          JSON.stringify({
            version: 1,
            current: s.lastValid,
            prints: JSON.parse(prints),
            nextId,
          }),
        );
      } catch {
        s.notice =
          "Não foi possível salvar no navegador. Exporte para guardar seu trabalho.";
      }
    }
  });
  const update = $((patch: Partial<Poster>) => {
    applyHistory(s.history, change(s.history, patch));
    s.error = "";
  });
  const navigate = $((page: typeof s.page) => {
    s.page = page;
    s.error = "";
    requestAnimationFrame(() => main.value?.focus());
  });
  const load = $((p: Poster) => {
    applyHistory(s.history, change(s.history, p));
    s.page = "studio";
    s.error = "";
    s.notice =
      "Composição aberta. Você pode desfazer para voltar ao estudo anterior.";
    requestAnimationFrame(() => main.value?.focus());
  });
  const save = $(() => {
    if (!validPoster(s.history.current)) {
      s.error =
        "Dê um nome e um título ao cartaz. Use até três linhas no título.";
      s.tab = "text";
      return;
    }
    if (
      s.prints.some(
        (p) => JSON.stringify(p.poster) === JSON.stringify(s.history.current),
      )
    ) {
      s.notice = "Essa composição já está na sua coleção.";
      return;
    }
    if (s.prints.length >= 12) {
      s.notice =
        "Sua coleção tem 12 estudos. Remova um para liberar espaço; você também pode exportar o cartaz.";
      return;
    }
    s.prints = [
      ...s.prints,
      { id: s.nextId++, poster: { ...s.history.current } },
    ];
    s.notice = "Estudo guardado na coleção deste navegador.";
  });
  const exporting = $(async (type: "svg" | "png") => {
    if (!validPoster(s.history.current)) {
      s.error = "Preencha o nome e o título antes de exportar.";
      s.tab = "text";
      return;
    }
    if (s.exporting) return;
    s.exporting = true;
    s.notice = "Preparando o arquivo com fontes incorporadas…";
    try {
      await exportPoster({ ...s.history.current }, type);
      s.notice = `Arquivo ${type.toUpperCase()} preparado para download.`;
    } catch {
      s.notice =
        "Não foi possível exportar. Verifique sua conexão para carregar as fontes locais e tente novamente.";
    } finally {
      s.exporting = false;
    }
  });
  const p = s.history.current;
  const filtered = presets.filter(
    (p) =>
      (s.category === "all" || p.pattern === s.category) &&
      p.name
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .includes(
          s.search
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase(),
        ),
  );
  return (
    <>
      <a class="skip" href="#main">
        Pular para o estúdio
      </a>
      <header>
        <button
          class="brand"
          aria-label="Croma, abrir estúdio"
          onClick$={() => navigate("studio")}
        >
          croma<span aria-hidden="true">✳</span>
        </button>
        <span class="brand-note">
          UM PEQUENO ESTÚDIO
          <br />
          PARA IDEIAS GRANDES.
        </span>
        <nav aria-label="Navegação principal">
          <button
            aria-current={s.page === "studio" ? "page" : undefined}
            onClick$={() => navigate("studio")}
          >
            Estúdio
          </button>
          <button
            aria-current={s.page === "models" ? "page" : undefined}
            onClick$={() => navigate("models")}
          >
            Pontos de partida
          </button>
          <button
            aria-current={s.page === "collection" ? "page" : undefined}
            onClick$={() => navigate("collection")}
          >
            Coleção <span class="count">{s.prints.length}</span>
          </button>
        </nav>
        <a
          class="source"
          href="https://github.com/gustapaz/croma-lab"
          target="_blank"
          rel="noreferrer"
          aria-label="Código do Croma no GitHub"
        >
          ↗
        </a>
      </header>
      <main id="main" ref={main} tabIndex={-1}>
        {s.page === "studio" && (
          <>
            <div class="studio-bar">
              <div>
                <span class="eyebrow">
                  ESTUDO EM ABERTO / {String(p.seed).padStart(4, "0")}
                </span>
                <h1>
                  Um pouco de <em>acaso.</em>
                  <br /> Muito de você.
                </h1>
              </div>
              <div class="history" aria-label="Histórico da composição">
                <button
                  disabled={!s.history.past.length}
                  onClick$={() => {
                    applyHistory(s.history, undo(s.history));
                  }}
                  aria-label="Desfazer alteração"
                >
                  ↶
                </button>
                <span>{s.history.past.length} / 40</span>
                <button
                  disabled={!s.history.future.length}
                  onClick$={() => {
                    applyHistory(s.history, redo(s.history));
                  }}
                  aria-label="Refazer alteração"
                >
                  ↷
                </button>
              </div>
              <button
                class="surprise"
                onClick$={() => {
                  applyHistory(s.history, change(s.history, shuffle(p)));
                  s.notice =
                    "Uma nova combinação. Use Desfazer se preferir a anterior.";
                }}
              >
                Surpreenda-me <span aria-hidden="true">✳</span>
              </button>
            </div>
            <section class="stage" aria-label="Prévia do cartaz">
              <span class="registration top-left" aria-hidden="true">
                +
              </span>
              <span class="registration top-right" aria-hidden="true">
                +
              </span>
              <div class="stage-note left">FORMA NÃO É FÓRMULA.</div>
              <div
                class="poster-shell"
                style={{
                  "--ratio": `${formats[p.format].width}/${formats[p.format].height}`,
                  "--poster-width":
                    p.format === "landscape"
                      ? "790px"
                      : p.format === "square"
                        ? "535px"
                        : "430px",
                }}
              >
                <div class="poster" dangerouslySetInnerHTML={posterSVG(p)} />
              </div>
              <div class="stage-note right">
                {formats[p.format].width} × {formats[p.format].height} /{" "}
                {formats[p.format].name.toUpperCase()}
              </div>
              <span class="registration bottom-left" aria-hidden="true">
                +
              </span>
              <span class="registration bottom-right" aria-hidden="true">
                +
              </span>
              <div class="stage-caption">
                <span>
                  {patterns.find((v) => v.id === p.pattern)?.name} / {p.density}{" "}
                  REPETIÇÕES
                </span>
                <span>PRÉVIA AO VIVO · ARTE ORIGINAL EM VETOR</span>
              </div>
            </section>
            <section class="workbench" aria-label="Ferramentas de criação">
              <div class="bench-top">
                <div
                  class="tool-tabs"
                  role="tablist"
                  aria-label="Ferramentas"
                  onKeyDown$={(event, el) => {
                    if (
                      !["ArrowLeft", "ArrowRight", "Home", "End"].includes(
                        event.key,
                      )
                    )
                      return;
                    event.preventDefault();
                    const tabs = Array.from(
                        el.querySelectorAll<HTMLButtonElement>("[role=tab]"),
                      ),
                      i = tabs.indexOf(
                        document.activeElement as HTMLButtonElement,
                      ),
                      next =
                        event.key === "Home"
                          ? 0
                          : event.key === "End"
                            ? tabs.length - 1
                            : (i +
                                (event.key === "ArrowRight" ? 1 : -1) +
                                tabs.length) %
                              tabs.length;
                    tabs[next]?.focus();
                    tabs[next]?.click();
                  }}
                >
                  {(
                    [
                      ["shape", "01", "Composição"],
                      ["text", "02", "Texto"],
                      ["color", "03", "Cores"],
                      ["format", "04", "Formato"],
                    ] as const
                  ).map(([tab, n, label]) => (
                    <button
                      key={tab}
                      id={`tab-${tab}`}
                      role="tab"
                      aria-selected={s.tab === tab}
                      tabIndex={s.tab === tab ? 0 : -1}
                      aria-controls={`panel-${tab}`}
                      onClick$={() => {
                        s.tab = tab;
                      }}
                    >
                      <span>{n}</span>
                      {label}
                    </button>
                  ))}
                </div>
                <button class="save-button" onClick$={save}>
                  Guardar estudo <span aria-hidden="true">＋</span>
                </button>
              </div>
              <div
                class="tool-panel"
                id={`panel-${s.tab}`}
                role="tabpanel"
                aria-labelledby={`tab-${s.tab}`}
              >
                {s.tab === "shape" && (
                  <div class="shape-tools">
                    <div class="pattern-options" aria-label="Composições">
                      {patterns.map((v, i) => (
                        <button
                          key={v.id}
                          aria-pressed={p.pattern === v.id}
                          onClick$={() => update({ pattern: v.id })}
                        >
                          <span
                            class={`pattern-icon pattern-${v.id}`}
                            aria-hidden="true"
                          >
                            {["◎", "◩", "≋", "▦"][i]}
                          </span>
                          <span>
                            {v.name}
                            <small>{v.description}</small>
                          </span>
                        </button>
                      ))}
                    </div>
                    <div class="sliders">
                      <label>
                        Repetição{" "}
                        <output aria-hidden="true">{p.density}</output>
                        <input
                          type="range"
                          aria-label="Repetição"
                          autoComplete="off"
                          ref={densityInput}
                          min="3"
                          max="10"
                          step="1"
                          value={p.density}
                          onInput$={(_, el) =>
                            update({ density: Number(el.value) })
                          }
                        />
                      </label>
                      <label>
                        Inclinação{" "}
                        <output aria-hidden="true">{p.rotation}°</output>
                        <input
                          type="range"
                          aria-label="Inclinação"
                          autoComplete="off"
                          ref={rotationInput}
                          min="-45"
                          max="45"
                          step="1"
                          value={p.rotation}
                          disabled={p.pattern === "grade"}
                          onInput$={(_, el) =>
                            update({ rotation: Number(el.value) })
                          }
                        />
                      </label>
                      {p.pattern === "grade" && (
                        <small>
                          O mosaico organiza as rotações pela semente do estudo.
                        </small>
                      )}
                    </div>
                  </div>
                )}
                {s.tab === "text" && (
                  <div class="text-tools">
                    <label>
                      Nome do estudo
                      <input
                        value={p.name}
                        maxLength={40}
                        onInput$={(_, el) => update({ name: el.value })}
                      />
                      <small>Para organizar sua coleção.</small>
                    </label>
                    <label>
                      Título do cartaz
                      <textarea
                        rows={3}
                        maxLength={48}
                        value={p.title}
                        onInput$={(_, el) =>
                          update({
                            title: el.value.split("\n").slice(0, 3).join("\n"),
                          })
                        }
                      />
                      <small>Até 3 linhas / 48 caracteres.</small>
                    </label>
                    <div>
                      <label>
                        Linha de apoio
                        <input
                          maxLength={60}
                          value={p.subtitle}
                          onInput$={(_, el) => update({ subtitle: el.value })}
                        />
                      </label>
                      <label>
                        Rodapé
                        <input
                          maxLength={70}
                          value={p.caption}
                          onInput$={(_, el) => update({ caption: el.value })}
                        />
                      </label>
                    </div>
                  </div>
                )}
                {s.tab === "color" && (
                  <div class="color-tools">
                    <fieldset class="palettes">
                      <legend>Uma combinação pronta</legend>
                      {palettes.map((v) => (
                        <button
                          key={v.name}
                          aria-label={`Usar paleta ${v.name}`}
                          onClick$={() =>
                            update({
                              paper: v.paper,
                              ink: v.ink,
                              primary: v.primary,
                              accent: v.accent,
                            })
                          }
                        >
                          <span class="color-stripe" aria-hidden="true">
                            {[v.paper, v.ink, v.primary, v.accent].map((c) => (
                              <i key={c} style={{ background: c }} />
                            ))}
                          </span>
                          <span>{v.name}</span>
                        </button>
                      ))}
                    </fieldset>
                    <fieldset class="custom-colors">
                      <legend>Ou misture do seu jeito</legend>
                      {(
                        [
                          ["paper", "Papel"],
                          ["ink", "Texto"],
                          ["primary", "Forma"],
                          ["accent", "Acento"],
                        ] as const
                      ).map(([field, label]) => (
                        <label key={field}>
                          <input
                            type="color"
                            value={p[field]}
                            onChange$={(_, el) => update({ [field]: el.value })}
                          />
                          <span>
                            {label}
                            <small>{p[field].toUpperCase()}</small>
                          </span>
                        </label>
                      ))}
                      <p
                        class={
                          contrast(p.paper, p.ink) < 4.5
                            ? "contrast warning"
                            : "contrast"
                        }
                      >
                        Texto × papel: {contrast(p.paper, p.ink).toFixed(1)}:1 ·{" "}
                        {contrast(p.paper, p.ink) >= 4.5
                          ? "bom contraste para texto comum"
                          : "contraste baixo; experimente outra combinação"}
                      </p>
                    </fieldset>
                  </div>
                )}
                {s.tab === "format" && (
                  <div class="format-tools">
                    <fieldset>
                      <legend>O espaço muda a ideia</legend>
                      {Object.entries(formats).map(([id, f]) => (
                        <button
                          key={id}
                          aria-pressed={p.format === id}
                          onClick$={() => update({ format: id as Format })}
                        >
                          <span
                            class={`format-icon ${id}`}
                            aria-hidden="true"
                          />
                          <strong>{f.name}</strong>
                          <small>
                            {f.width} × {f.height} px
                          </small>
                        </button>
                      ))}
                    </fieldset>
                    <div class="export-info">
                      <h2>Um cartaz para sair daqui.</h2>
                      <p>
                        SVG com fontes incorporadas para guardar o vetor. PNG em
                        2× para compartilhar. A prévia se adapta ao formato
                        escolhido.
                      </p>
                      <small>
                        A exportação usa a resolução do cartaz, não a da tela.
                      </small>
                    </div>
                  </div>
                )}
              </div>
              {s.error && (
                <p class="form-error" role="alert">
                  {s.error}
                </p>
              )}
              <div class="export-strip">
                <span>
                  SEU TRABALHO FICA NESTE NAVEGADOR.
                  <br />
                  <small>Exporte para guardar uma cópia fora daqui.</small>
                </span>
                <div>
                  <button
                    disabled={s.exporting}
                    onClick$={() => exporting("svg")}
                  >
                    Baixar SVG <span aria-hidden="true">↓</span>
                  </button>
                  <button
                    class="dark"
                    disabled={s.exporting}
                    onClick$={() => exporting("png")}
                  >
                    {s.exporting ? "Preparando…" : "Baixar PNG 2×"}{" "}
                    <span aria-hidden="true">↓</span>
                  </button>
                </div>
              </div>
            </section>
            <section class="studio-footer">
              <span aria-hidden="true">✳</span>
              <div>
                <h2>Não precisa começar do zero.</h2>
                <p>
                  Seis cartazes, seis caminhos possíveis. Abra um modelo e faça
                  dele outra coisa.
                </p>
              </div>
              <button onClick$={() => navigate("models")}>
                Explorar pontos de partida ↗
              </button>
            </section>
          </>
        )}
        {s.page === "models" && (
          <section class="catalog">
            <div class="page-heading">
              <span class="eyebrow">UMA IDEIA PUXA OUTRA / 06 COMPOSIÇÕES</span>
              <h1>
                Comece por um
                <br />
                <em>desvio de olhar.</em>
              </h1>
              <p>
                Modelos originais para eventos inventados. Você muda o texto, as
                formas e tudo que vier depois.
              </p>
            </div>
            <div class="catalog-filters">
              <label>
                Buscar modelo
                <input
                  type="search"
                  value={s.search}
                  placeholder="Nome do estudo…"
                  onInput$={(_, el) => {
                    s.search = el.value;
                  }}
                />
              </label>
              <label>
                Composição
                <select
                  value={s.category}
                  onChange$={(_, el) => {
                    s.category = el.value;
                  }}
                >
                  <option value="all">Todas as composições</option>
                  {patterns.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <p class="result-count" role="status">
              {filtered.length}{" "}
              {filtered.length === 1 ? "ponto de partida" : "pontos de partida"}
            </p>
            <div class="model-wall">
              {filtered.map((v, i) => (
                <article key={v.name}>
                  <button
                    onClick$={() => load(v)}
                    aria-label={`Abrir modelo ${v.name}`}
                  >
                    <div
                      class={`model-poster rotate-${i % 3}`}
                      dangerouslySetInnerHTML={posterSVG(v)}
                    />
                    <div class="model-label">
                      <span>
                        {v.name}
                        <small>
                          {patterns.find((t) => t.id === v.pattern)?.name}
                        </small>
                      </span>
                      <span aria-hidden="true">↗</span>
                    </div>
                  </button>
                </article>
              ))}
            </div>
            {!filtered.length && (
              <div class="empty">
                <span aria-hidden="true">◌</span>
                <h2>Nenhuma ideia com esse nome.</h2>
                <button
                  onClick$={() => {
                    s.search = "";
                    s.category = "all";
                  }}
                >
                  Limpar busca e filtros
                </button>
              </div>
            )}
          </section>
        )}
        {s.page === "collection" && (
          <section class="collection">
            <div class="page-heading">
              <span class="eyebrow">
                UM ARQUIVO DO SEU OLHAR /{" "}
                {String(s.prints.length).padStart(2, "0")} DE 12
              </span>
              <h1>
                O que ficou
                <br />
                <em>pelo caminho.</em>
              </h1>
              <p>
                Estudos guardados neste navegador. Abra para continuar, exporte
                uma cópia ou dê espaço a outra ideia.
              </p>
            </div>
            {!s.prints.length ? (
              <div class="empty">
                <span aria-hidden="true">✳</span>
                <h2>Espaço para uma primeira impressão.</h2>
                <p>
                  Crie um cartaz e use “Guardar estudo” para começar sua
                  coleção.
                </p>
                <button class="dark" onClick$={() => navigate("studio")}>
                  Voltar à bancada ↗
                </button>
              </div>
            ) : (
              <div class="prints">
                {s.prints.map((v) => (
                  <article key={v.id}>
                    <button
                      class="print-preview"
                      onClick$={() => load(v.poster)}
                      aria-label={`Abrir estudo ${v.poster.name}`}
                    >
                      <div dangerouslySetInnerHTML={posterSVG(v.poster)} />
                    </button>
                    <div class="print-details">
                      <span class="eyebrow">
                        ESTUDO {String(v.id).padStart(3, "0")} /{" "}
                        {formats[v.poster.format].name}
                      </span>
                      <h2>{v.poster.name}</h2>
                      <p>
                        {patterns.find((t) => t.id === v.poster.pattern)?.name}{" "}
                        · {v.poster.density} repetições
                      </p>
                      <div>
                        <button onClick$={() => load(v.poster)}>
                          Continuar ↗
                        </button>
                        <button
                          aria-label={`Remover estudo ${v.poster.name}`}
                          onClick$={() => {
                            s.removed = v;
                            s.prints = s.prints.filter((p) => p.id !== v.id);
                            s.notice =
                              "Estudo removido. Você pode desfazer a remoção.";
                          }}
                        >
                          Remover ×
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}
      </main>
      {s.notice && (
        <div class="notice">
          <span role="status">{s.notice}</span>
          {s.removed && (
            <button
              onClick$={() => {
                if (s.prints.length >= 12) {
                  s.notice =
                    "A coleção está cheia. Libere um espaço para restaurar.";
                  return;
                }
                if (!s.prints.some((v) => v.id === s.removed!.id))
                  s.prints = [...s.prints, s.removed!].sort(
                    (a, b) => a.id - b.id,
                  );
                s.removed = null;
                s.notice = "Estudo restaurado.";
              }}
            >
              Desfazer remoção
            </button>
          )}
          <button
            aria-label="Fechar aviso"
            onClick$={() => {
              s.notice = "";
            }}
          >
            ×
          </button>
        </div>
      )}
      <footer>
        <span>CROMA / EXPERIMENTE SEM PEDIR LICENÇA.</span>
        <span>EVENTOS DOS MODELOS SÃO FICTÍCIOS.</span>
        <a
          href="https://github.com/gustapaz/croma-lab"
          target="_blank"
          rel="noreferrer"
        >
          Gustavo Paz · código ↗
        </a>
      </footer>
    </>
  );
});
