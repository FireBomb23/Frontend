# Frontend web LAB CD

Frontend web independente em HTML, CSS e JavaScript, ligado à API Django.
`index.html` é a página pública responsiva; `portal.html` é a área autenticada.

## Executar localmente

Com o backend ativo em `http://127.0.0.1:8000`:

```powershell
cd frontend
python -m http.server 5500
```

Abrir `http://127.0.0.1:5500`. O token é guardado no `localStorage` e enviado
como `Authorization: Token ...`. Para outro endereço da API, definir antes de
carregar a página:

```html
<script>window.LABCD_API_URL = 'https://api.exemplo.pt/api';</script>
```

Em desenvolvimento, o Django permite CORS global quando `DEBUG=True`. Em
produção, adicionar a origem do frontend a `CORS_ALLOWED_ORIGINS`.
