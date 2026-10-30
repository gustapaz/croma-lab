# Croma ✳

Um pequeno estúdio de cartazes geométricos: escolha formas, texto e cores, experimente outra combinação e leve o resultado em vetor ou imagem.

**[Abrir estúdio](https://gustapaz.github.io/croma-lab/)** · [Repositório](https://github.com/gustapaz/croma-lab)

![Bancada do Croma](docs/estudio.jpg)

## Recursos

- Quatro famílias geométricas: Órbita, Fenda, Onda e Mosaico.
- Seis modelos originais de eventos fictícios e seis paletas, além de cores personalizadas.
- Edição de título, apoio e rodapé; repetição, inclinação e variação determinística.
- Formatos vertical (800 × 1000), quadrado (900 × 900) e horizontal (1200 × 800).
- Desfazer e refazer até 40 alterações durante a sessão.
- Coleção de até 12 estudos, com reabertura, remoção e restauração da última remoção.
- Rascunho e coleção no armazenamento local. Nome e título vazios não substituem o último rascunho válido.
- Exportação SVG com fontes e licenças incorporadas; PNG com resolução 2×, independente da tela.
- Busca de modelos sem acentos, filtros, estado vazio e indicação do contraste entre texto e papel.

## Stack e execução

Qwik 1.20, TypeScript 6 e Vite 7. O projeto usa renderização no cliente e arquivos estáticos, sem servidor de aplicação. A prévia tem configuração Vite própria para servir o build CSR. Não é uma demonstração de SSR ou de retomada de estado serializado no servidor.

```sh
npm ci
npm run dev -- --host 127.0.0.1
npm run check
npm test
npm run build
npm run preview -- --host 127.0.0.1
```

Requer Node.js 24. A URL local usa `/croma-lab/`. O build fica em `dist/`; o GitHub Actions valida formatação, testes e compilação antes de publicar no GitHub Pages.

## Dados e privacidade

Os modelos, eventos e lugares são fictícios. Desenhos são gerados em SVG com geometria e semente locais, sem serviço de IA. Não existe backend, conta, banco, API de aplicação ou análise de tráfego. As fontes são arquivos do próprio site, carregados também para exportação. A demonstração usa hospedagem gratuita, sem cartão, trial ou faturamento ativado.

Dados ficam na chave `croma:studio:1`, neste navegador. Não sincronizam entre dispositivos; a última gravação prevalece entre abas. Apagar os dados do site remove a coleção. SVG e PNG são cópias visuais, não arquivos de projeto reimportáveis. O histórico de desfazer não persiste após recarregar. Exporte para conservar o resultado fora do navegador. Não há garantia de cache offline.

## Qualidade e limites

Doze testes verificam histórico, limites e leitura do armazenamento, validade das variações, escape XML, todos os padrões e formatos e cálculo de contraste. A validação visual e funcional está em [docs/validacao.md](docs/validacao.md).

Interface com landmarks, rótulos, foco visível, abas por teclado e movimento reduzido. As cores personalizadas podem produzir baixo contraste; o estúdio informa a razão calculada entre texto e papel. Isso não certifica a acessibilidade da arte final.

Metadados sociais, idioma e canonical correspondem à demonstração. O conteúdo completo é renderizado com JavaScript; os trajetos internos de interface compartilham uma URL. Não foram atribuídas notas de Lighthouse nem feita certificação com leitor de tela. As fontes cobrem o alfabeto latino; outros alfabetos podem depender de fontes de fallback.

## Direção e licenças

A composição de bancada, o cartaz inclinado, a galeria assimétrica e a coleção em faixas são próprios. Veja [docs/design.md](docs/design.md).

Código e desenhos originais: MIT, Gustavo Paz. Bebas Neue e DM Sans: SIL Open Font License 1.1, preservadas em `docs/` e nas exportações SVG. As licenças das dependências permanecem nos pacotes. O runtime do Qwik é empacotado pelo Vite, sem CDN.

