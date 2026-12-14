# NefroAPP Mearim para Windows

[Baixar a versão publicada para Windows x64](https://github.com/andersoncrato/nefroapp-windows/releases/latest) · [Acessar o NefroAPP na web](https://nefroapp-mearim.andersoncrato.chatgpt.site/) · [Acompanhar a compilação](https://github.com/andersoncrato/nefroapp-windows/actions/workflows/release.yml)

## Instalar ou atualizar

Baixe o arquivo de instalação com extensão `.exe` na página da versão publicada. Se já utiliza o aplicativo, feche os documentos e salve o trabalho em andamento. A instalação cria atalhos no menu Iniciar e na área de trabalho.

O aplicativo verifica atualizações ao iniciar e a cada 12 horas quando há conexão. Se houver uma nova versão, use o aviso para baixar a atualização e confirmar a reinicialização. A numeração do instalador é própria do canal Windows. O histórico interno também informa a versão web incorporada.

## Conteúdo para uso local

O inventário aprovado para a **web v531** identifica 463 arquivos do aplicativo, incluindo 37 PDFs. O leitor usa os caminhos locais dos documentos instalados, inclusive os cartões em subpastas e os materiais de Admissão em HD. Serviços externos e atualização do aplicativo exigem acesso à internet.

## Conferência da origem

O arquivo `windows-source.json` registra a revisão web aprovada e o SHA-256 dos recursos distribuídos. O campo de conferência da Farmácia Popular registra a verificação do elenco, separada da data de revisão do documento oficial.

Em um diretório limpo, com Node.js 22 e acesso ao site oficial, execute os comandos abaixo a partir da raiz do projeto.

```sh
node bootstrap.mjs --check --approved
node bootstrap.mjs --approved
```

A primeira etapa confronta a versão do cache com a origem e prepara o inventário. A segunda baixa e verifica cada arquivo, adapta o leitor de PDF ao diretório local e prepara os arquivos do Electron. Para verificar a distribuição, compare o instalador com o tamanho e o SHA-512 de `latest.yml` e confira `site-hash.txt` e `site-etags.json` na mesma release.

O fluxo do GitHub Actions é acionado por alterações no inventário na branch principal, por agenda e por execução manual. Na publicação, o trabalho do Windows executa os testes de atualização sobre a versão anterior e de instalação limpa antes de disponibilizar o instalador. Consulte o resultado da execução correspondente para confirmar o estado de cada release.
