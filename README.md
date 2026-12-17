# Rotas de ônibus

App pessoal (PWA) para desenhar linhas de ônibus no mapa e seguir o trajeto com GPS.
As linhas ficam salvas no próprio aparelho. Use "Salvar backup" de vez em quando.

## Banco de linhas
Regras do Firestore (dentro de `match /databases/{database}/documents`); troque SEU_EMAIL pelo e-mail do administrador:

```
match /catalog/{id} {
  allow read: if request.auth != null;
  allow create: if request.auth != null && request.resource.data.fromUid == request.auth.uid && id.matches(request.auth.uid + '_.*');
  allow update: if request.auth != null && request.resource.data.fromUid == resource.data.fromUid
    && (resource.data.fromUid == request.auth.uid || request.auth.token.email == 'SEU_EMAIL');
  allow delete: if request.auth != null
    && (resource.data.fromUid == request.auth.uid || request.auth.token.email == 'SEU_EMAIL');
}
```
