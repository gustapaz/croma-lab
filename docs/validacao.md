# Validação

- Formatação, TypeScript e build estático aprovados.
- 12 testes de domínio: histórico, aplicação de edições com referência reativa estável, limites, documentos inválidos, variações, escape XML, padrões, formatos e contraste.
- Auditoria npm da instalação: nenhuma vulnerabilidade conhecida reportada.
- Prévia de produção inspecionada em 1280 px, 768 px, 390 px e 320 px. Sem rolagem horizontal acidental nas áreas revisadas.
- Confirmados: texto e cores, abertura e busca de modelos sem acentos, filtro e vazio, variações, salvamento e reabertura, remoção e restauração da coleção, persistência após recarregar, abas por setas, repetição por teclado, desfazer/refazer e proteção do último rascunho válido quando o título fica vazio.
- Corrigida a sincronização entre a geometria, os números e os controles após edição ou recarga. O objeto editável mantém identidade estável para as atualizações do Qwik; o histórico conserva cópias independentes.
- Downloads SVG e PNG concluídos. PNG vertical conferido visualmente em 1600 × 2000; SVG final contém as fontes incorporadas, metadados e licenças OFL. Formatos quadrado e horizontal conferidos na prévia.
- Metadados, idioma, canonical e base path configurados para GitHub Pages.

Não foram atribuídas notas de Lighthouse nem realizada certificação completa com leitor de tela. Movimento reduzido é implementado em CSS. A indisponibilidade de armazenamento tem tratamento no código, mas não foi forçada no navegador. Exportações foram verificadas no navegador Chromium disponível; não há promessa de compatibilidade de fontes com todo editor vetorial.
