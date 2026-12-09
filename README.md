# Hora por Extenso

Conversor gratuito de horas e minutos em palavras, em português brasileiro, para durações acumuladas de 00:00 a 999:59. Interface cinematográfica com ampulheta animada, glassmorphism, temas Amber Dark e Champagne Light e animação de máquina de escrever no resultado.

Stack: Next.js 16.5.1 (App Router, Turbopack e exportação estática), React 19.3.1, TypeScript 5.9, Tailwind CSS 3.4 e Node.js 26.x (conforme `package.json`). Não necessita de backend, banco de dados, fontes remotas ou bibliotecas de animação.

## Desenvolvimento local

```powershell
npm ci
npm run dev
```

Acesse `http://localhost:3000`. Digite `14:30` (ou `1430`) e converta para `Quatorze horas e trinta minutos`. O botão Copiar usa a área de transferência do navegador (HTTPS ou localhost, conforme permissões). Digite também `125:30` ou `12530` para `Cento e vinte e cinco horas e trinta minutos`; `999` representa 999 horas inteiras. Entradas de um a três dígitos representam horas inteiras; quatro ou cinco dígitos reservam os dois últimos para minutos. Durações inválidas são rejeitadas.

O tema escuro é o padrão; o botão de sol/lua alterna o tema e salva a preferência em `localStorage` quando disponível. A preferência é recuperada antes da pintura. O resultado animado revela uma string progressivamente a cada 40 ms, com limpeza de temporizadores e respeito a movimento reduzido. A cópia usa sempre o texto completo.

## SEO e segurança HTTP

- `src/lib/seo.mjs`: configuração compartilhada de título, descrição, URL canônica e JSON-LD.
- `src/app/layout.tsx`: metadados, Open Graph, Twitter Card, `lang` e inicialização de tema.
- `src/app/robots.ts` e `src/app/sitemap.ts`: arquivos gerados no build estático.
- `public/social-preview.jpg`: recorte da imagem original, 1200 × 630 px, para compartilhamento.
- `vercel.json`: cabeçalhos HTTP básicos na hospedagem. O CSP deve ser avaliado separadamente, pois existem scripts inline de inicialização e do Next.js.

### Domínio canônico (importante)

A variável de ambiente `SITE_URL` tem prioridade e deve ser a origem HTTPS pública de produção, sem caminho, query ou fragmento (por exemplo, `https://example.com`). Configure-a na Vercel caso use domínio personalizado ou queira escolher explicitamente o endereço principal. Se ela não for definida, o código utiliza `VERCEL_PROJECT_PRODUCTION_URL`, desde que os system environment variables da Vercel estejam disponíveis no build.

Em builds preview/development ou sem domínio válido, a página recebe `noindex`, e o sitemap fica vazio. Isso evita indexar previews ou publicar uma canonical errada. **Antes de lançar, confirme que a produção contém a canonical correta e não contém `noindex` ou um cabeçalho `X-Robots-Tag: noindex`.** Não use o domínio temporário de um deployment como canonical. Alterações de ambiente exigem novo build/deploy.

A marcação JSON-LD descreve o aplicativo gratuito e não contém avaliações inventadas. Ela não garante rich results nem ranking.

## Validação e exportação estática

No PowerShell, configure a origem pública confirmada (substitua o domínio ilustrativo):

```powershell
$env:SITE_URL = 'https://example.com'
npm run validate
node scripts/check-seo.mjs
```

O pipeline executa ESLint sem avisos, checagem TypeScript, testes nativos Node.js, build e auditoria de dependências. A suíte inclui testes de conversão, temas e SEO, com cobertura das 60.000 combinações de horas e minutos. O script `check-seo.mjs` verifica os arquivos efetivamente gerados em `out/`, canonical, meta robots, título, descrição, compartilhamento, JSON-LD, imagem, robots e sitemap. Não é um teste do servidor público nem do Lighthouse.

```powershell
python -m http.server 8080 --directory out --bind 127.0.0.1
```

Acesse `http://localhost:8080`. Não use `next start` para a distribuição com `output: 'export'`.

## Deploy na Vercel

O repositório utiliza a branch `main` para deploy. Mantenha Node.js 26.x, `npm ci`, comando de build `npm run validate` (se configurado no projeto) e exportação `out/`. A configuração `SITE_URL` é opcional quando a Vercel expõe o domínio de produção correto. Confirme os cabeçalhos HTTP e a ausência de bloqueios de indexação no endereço público. Não há serviços externos obrigatórios.

## Auditoria Lighthouse (baseline e pós-alteração)

1. Abra a URL pública em janela anônima, F12 → Lighthouse → Navigation → Mobile. Selecione Performance, Accessibility, Best Practices e SEO.
2. Execute também Desktop. Repita cada perfil três vezes em condições semelhantes, usando a mediana; conserve relatórios JSON/HTML para comparação.
3. Registre FCP, LCP, TBT, CLS e Speed Index. Os dados de campo do CrUX/INP podem não existir para um site de baixo tráfego.
4. Verifique a página nos dois temas, o teclado, a cópia, a digitação progressiva, a preferência de movimento reduzido e a estabilidade do layout. O Lighthouse não comprova conformidade integral WCAG.
5. Compare os resultados antes/depois. Só otimize animações, blur, carregamento do fundo ou scripts com base em medições. Avalie um controle de pausa para a animação contínua de fundo e areia.

## Histórico

A versão 2.0.0 foi homologada localmente e publicada na Vercel; o código recebeu configuração de Node.js 26.x, melhoria de H1 e efeito Typewriter. O pacote de melhorias SEO é candidato à versão 2.1.0, condicionado à validação e medição em produção. Não modifica as dependências nem os componentes interativos.

Desenvolvido por Hudson Lima.
