# Rotas de ônibus

App pessoal (PWA) para desenhar linhas de ônibus no mapa e seguir o trajeto com GPS.
As linhas ficam salvas no próprio aparelho. Use "Salvar backup" de vez em quando.

## Enviar linha para outra conta (v13)
Regras do Firestore (adicione dentro de `match /databases/{database}/documents`):

```
match /shares/{id} {
  allow create: if request.auth != null && request.resource.data.fromUid == request.auth.uid;
  allow read, delete: if request.auth != null && (resource.data.to == request.auth.token.email.lower() || resource.data.fromUid == request.auth.uid);
}
```
