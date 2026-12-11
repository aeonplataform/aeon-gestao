# AEON OS, painel de gestao

Codigo publicado em https://gestao.aeonplataform.com.br (projeto Vercel atelier-aeon-gestao).

Este primeiro commit e uma copia fiel do deploy de producao dpl_GjWZ99TTECmpA9DnLHQECNX286sg, baixada em 11/12/2026.
Os arquivos ficam em src/ exatamente como estavam publicados. MANIFEST-producao.sha256 tem o hash de cada arquivo.

Banco: Supabase aeon-diagnostico (skgusslgrppjbzoewxsf). Backup das tabelas antes das mudancas: esquema backup_20261211.

## Como publicar

O Vercel serve a pasta src/ como raiz (vercel.json). Toda mudança entra por um branch, gera uma prévia na Vercel e só vai para produção depois de testada e aprovada.

## Links da Bio

Menu Links da Bio (src/links-bio.js e src/links-bio.css): administra a página aeonplataform.com.br/links do site. Lê e grava `site_bio_links` e `site_bio_page`, mostra indicadores por `site_bio_stats` e envia fotos ao bucket `site-public` (pasta `bio/`). A prévia mobile abre `https://aeonplataform.com.br/links/previa` em um iframe (liberado no CSP do index.html).
