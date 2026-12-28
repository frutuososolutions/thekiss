# The Kiss

Uma carta ilustrada em sete capítulos, feita com HTML, CSS, JavaScript, GSAP, ScrollTrigger e Canvas. O Vite gera um site estático. A biblioteca pdf-lib só é carregada quando a visitante solicita o certificado.

## Desenvolvimento

Use Node.js 22.12 ou superior e npm. Na raiz do projeto, execute

```sh
npm ci
npm run dev
```

Nesta máquina existe também um Node portátil na pasta local ignorada pelo Git. Para usá-lo no PowerShell, execute antes dos comandos acima

```powershell
$env:Path="$PWD\.tools\node-v22.16.0-win-x64;$env:Path"
```

No PowerShell, use npm.cmd caso a execução de scripts esteja desativada.

## Produção e privacidade

Execute `npm run build` e depois `npm run preview`. Abra o endereço local mostrado pelo Vite. Para publicar futuramente na Vercel, use a raiz do projeto, o preset Vite e a saída dist. O vercel.json define também os cabeçalhos de privacidade. A pasta .tools fica fora da publicação.

A homenagem contém nome e data no conteúdo. O título, a descrição e a imagem de compartilhamento são genéricos. A diretiva noindex pede aos buscadores que não indexem a página. Qualquer pessoa com acesso ao endereço poderá ler a homenagem e o código estático. Para uma entrega privada, mantenha o repositório privado e restrinja o acesso à publicação na hospedagem antes de distribuir o endereço.

As imagens, a música e as fontes são locais. O site não usa cookies de análise, armazenamento persistente, formulários remotos nem rastreadores. O traço manuscrito e o documento ficam na memória da aba. Recarregar a página descarta ambos. A data vem do relógio do dispositivo. Os downloads ficam sob controle da visitante. A opção de compartilhar só aparece se o navegador aceitar o PNG como arquivo pela Web Share API, normalmente em HTTPS. O arquivo inclui a assinatura.

## Percurso e testes manuais

1. Abra o envelope, leia a carta e use “Abrir meu presente”. Confira o comportamento com e sem movimento reduzido. O som começa desligado.
2. Use a rolagem ou o índice. Tab percorre os controles, Enter os ativa e Escape fecha o índice. Abra a fotografia do ateliê.
3. Toque nos seis pontos da obra. Alterne com gestos horizontais ou com as setas quando um controle estiver em foco. “Obra inteira” restaura o quadro. Arraste a luz pelo manto ou use Enter para mudar o foco. Toque no número de aniversário.
4. Responda às seis perguntas, peça o resultado e confirme que a cerimônia está disponível com qualquer pontuação. É possível pular o quiz.
5. Teste a validação em branco. Desenhe um traço fictício com o dedo ou mouse, gire a tela, apague e assine outra vez. Emita e confira o traço, a data e o selo no PNG de 3000 × 2120 e no PDF A4 horizontal de uma página. A prévia usa o mesmo desenho dos arquivos.
6. Releia a carta e volte ao certificado sem recarregar a aba.

## Fontes e créditos

- [O Beijo, Google Cultural Institute via Wikimedia Commons](https://commons.wikimedia.org/wiki/File:The_Kiss_-_Gustav_Klimt_-_Google_Cultural_Institute.jpg). Reprodução em domínio público usada também nos recortes e texturas.
- [Opernring, Viena, 1890–1900](https://commons.wikimedia.org/wiki/File:Opernring,_Vienna,_Austro-Hungary-LCCN2002708403.jpg). Fotocromo, Library of Congress.
- Moriz Nähr, [Klimt com gato, maio de 1911](https://commons.wikimedia.org/wiki/File:Moriz_N%C3%A4hr_Gustav_Klimt_mit_Katze_1911.jpg) e [ateliê, cerca de 1917](https://commons.wikimedia.org/wiki/File:Klimt_studio_by_Moritz_N%C3%A4hr.jpg). Imagens históricas em domínio público, posteriores à primeira exposição da tela.
- [Natural Earth, massas terrestres 1:50m](https://www.naturalearthdata.com/downloads/50m-physical-vectors/50m-land/). Recorte em domínio público. A linha entre as cidades é ilustrativa.
- Belvedere, [Viena moderna, p. 8](https://www.belvedere.at/sites/default/files/2025-11/PM_WienerModerne_EN.pdf#page=8), [Gustav Klimt](https://www.belvedere.at/en/stories/who-was-gustav-klimt) e [o uso do ouro](https://www.belvedere.at/en/stories/why-did-gustav-klimt-use-gold).
- [Gustav Klimt Database, viagens à Itália e relato de Maximilian Lenz](https://www.klimt-database.com/en/network-vienna-1900/places/italy/) e [Neue Galerie, trajetória do artista](https://www.neuegalerie.org/gustav-klimt).
- Cormorant Garamond, Cinzel e Pinyon Script via Fontsource. Licenças em public/fonts.
- Nocturne, instrumental original gerado com Sound para este projeto. MP3 local de 45 segundos.

