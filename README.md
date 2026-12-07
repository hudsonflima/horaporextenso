# Hora por Extenso

Conversor de horas e minutos para texto em português brasileiro, com interface cinematográfica, ampulheta animada e glassmorphism. Projeto baseado no Next.js 14, React 18, TypeScript e Tailwind CSS 3.

## Executar localmente

Requer Node.js 18.17 ou superior (prefira uma versão LTS compatível) e npm. Na pasta que contém o `package.json`:

```bash
npm ci
npm run dev
```

Acesse `http://localhost:3000`. Digite `14:30` (ou `1430`) para obter `Quatorze horas e trinta minutos`. Copie o resultado usando o botão de cópia. A área de transferência requer HTTPS ou localhost, conforme as permissões do navegador.

## Temas Dark e Light

O tema âmbar escuro é o padrão na primeira visita. Clique no sol no canto superior direito para ativar o tema claro, em tons de marfim, e na lua para voltar ao escuro. A seleção é gravada em `localStorage` (`hora-por-extenso-theme`) e recuperada antes da pintura da página. Não é necessário recarregar; o formulário permanece montado. Se o navegador bloquear o armazenamento, a alternância funciona durante a sessão atual.

A imagem WebP e as animações são compartilhadas pelos dois temas; a aparência é controlada por variáveis CSS em `src/app/globals.css`. O botão de tema é um pequeno componente cliente com SVGs nativos e `aria-pressed`, sem novas dependências.

## Testes e produção

```bash
npm test
npm run lint
npm run build
npm start
```

Os 21 testes nativos do Node.js não dependem de bibliotecas externas: 13 cobrem exemplos, limites, formatos inválidos e todas as 1.440 combinações de horas e minutos; 8 cobrem alternância dos temas, armazenamento simulado, restauração, valor inválido e indisponibilidade do armazenamento. O build do Next.js deve ser executado após a instalação das dependências.

## Design e desempenho

- A imagem original está em `public/hourglass.webp` (1000 × 667, aproximadamente 29 KB). A camada animada tem opacidade de 50% sobre fundo preto, com zoom/pan suave, reflexos animados na areia e gradiente escuro para legibilidade.
- O painel usa `backdrop-filter`, transparência, bordas delicadas e fallback opaco em navegadores sem suporte. Layout responsivo e preferência de movimento reduzido respeitada.
- Entrada escalonada em seis etapas (atrasos de 120 a 620 ms), resultado animado, validação inline e feedback acessível de cópia.
- Sem bibliotecas de animação, fontes remotas ou pacote de ícones. Ícones são SVGs inline; cabeçalho e rodapé são componentes de servidor, com um pequeno componente cliente no cabeçalho para alternar o tema.
- Tailwind compila apenas as classes encontradas no código-fonte; o build de produção do Next.js utiliza minificação SWC de JavaScript, otimização/minificação de CSS e HTML pré-renderizado. `compress: true` habilita compressão gzip no servidor Next.js quando aplicável. Em hospedagem gerenciada, a compressão HTTP é responsabilidade da plataforma. Não há minificação manual do JSX.

## Deploy na Vercel

Envie o projeto para um repositório Git e importe-o na Vercel com o preset Next.js. Não são necessárias variáveis de ambiente nem serviços externos. O framework detecta a instalação e o build padrão. Verifique dependências e atualizações de segurança antes de publicar; as versões do framework foram preservadas do projeto original.

## Validação realizada

- 21/21 testes unitários aprovados; sintaxe TSX verificada com transpileModule do TypeScript (não substitui a checagem integral de tipos).
- Chromium: prévia estática baseada no JSX e CSS do projeto, com Tailwind 4 disponível no ambiente apenas para a prévia, armazenamento simulado e eventos do botão ligados ao módulo real de temas. Verificados: ícones, troca por teclado e clique, opacidade da imagem, glassmorphism, preferência de movimento reduzido, ausência de overflow horizontal em 390 px e restauração simulada. Não equivale a um teste E2E do React/Next.js.
- O registro npm está inacessível no ambiente de edição (EAI_AGAIN). O build, lint, hidratação do React e armazenamento real devem ser validados no projeto local.

### Checklist manual de aceitação

1. Execute `npm test`, `npm run lint`, `npm run build` e `npm run dev`.
2. Em uma janela anônima, confirme que o tema escuro é o padrão; clique no sol e confirme a lua e o tema claro.
3. Digite 23:59, converta, alterne os temas e confirme que o horário e o resultado continuam na tela. Teste também a cópia e a validação de 24:00 nos dois temas.
4. Recarregue a página em cada tema e confirme que a preferência permanece; use Tab/Enter/Espaço para testar o botão.
5. Verifique o layout em 390 px e a ausência de erros de hidratação no console.
6. Antes de publicar, execute `npm audit` e `npm audit --omit=dev`. As dependências e o lockfile permanecem iguais aos da versão anterior; esta atualização visual não corrige os alertas de segurança. Evite `npm audit fix --force` sem revisar as mudanças de versão.

Desenvolvido por Hudson Lima. Links originais do autor preservados.
