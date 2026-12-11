# AEON OS, painel de gestao

Codigo publicado em https://gestao.aeonplataform.com.br (projeto Vercel atelier-aeon-gestao).

Este primeiro commit e uma copia fiel do deploy de producao dpl_GjWZ99TTECmpA9DnLHQECNX286sg, baixada em 11/12/2026.
Os arquivos ficam em src/ exatamente como estavam publicados. MANIFEST-producao.sha256 tem o hash de cada arquivo.

Banco: Supabase aeon-diagnostico (skgusslgrppjbzoewxsf). Backup das tabelas antes das mudancas: esquema backup_20261211.

## Como publicar

O Vercel serve a pasta src/ como raiz (vercel.json). Toda mudança entra por um branch, gera uma prévia na Vercel e só vai para produção depois de testada e aprovada.
