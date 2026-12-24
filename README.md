# Rotas de ônibus

App pessoal (PWA) para desenhar linhas de ônibus no mapa e seguir o trajeto com GPS.
As linhas ficam salvas no próprio aparelho. Use "Salvar backup" de vez em quando.

## Banco de linhas
Regras do Firestore (dentro de `match /databases/{database}/documents`); troque SEU_EMAIL pelo e-mail do administrador:

```
match /catalog/{id} {
  allow read: if request.auth != null;
  // só o desenvolvedor publica e atualiza; qualquer um pode ler e o dono pode apagar o que já publicou
  allow create: if request.auth != null && request.auth.token.email == 'SEU_EMAIL'
    && request.resource.data.fromUid == request.auth.uid && id.matches(request.auth.uid + '_.*');
  allow update: if request.auth != null && request.auth.token.email == 'SEU_EMAIL'
    && request.resource.data.fromUid == resource.data.fromUid;
  allow delete: if request.auth != null
    && (resource.data.fromUid == request.auth.uid || request.auth.token.email == 'SEU_EMAIL');
}
```

Sugestões de atualização (qualquer pessoa logada envia; só o administrador lê, aplica ou recusa):

```
match /suggestions/{id} {
  allow read: if request.auth != null && request.auth.token.email == 'SEU_EMAIL';
  allow create, update: if request.auth != null && request.resource.data.fromUid == request.auth.uid
    && id.matches(request.auth.uid + '_.*');
  allow delete: if request.auth != null
    && (resource.data.fromUid == request.auth.uid || request.auth.token.email == 'SEU_EMAIL');
}
```

## Modelos 3D com licença
Alguns veículos 3D não podem ficar abertos para baixar, então não estão neste repositório. Eles ficam criptografados no Firestore (`modelos-privados.js`) e aparecem só para quem entrou na conta; sem login, o app usa os de `models/`. O administrador envia os `.glb` em Perfil, Dados, "Enviar modelos 3D". Não coloque esses arquivos no repositório.

```
match /modelos/{id} {
  allow read: if request.auth != null;
  allow write: if request.auth != null && request.auth.token.email == 'SEU_EMAIL';
}
```

## Créditos
`models/onibus-byd.glb` é baseado em ["Torino BYD"](https://sketchfab.com/3d-models/torino-byd-7395e1d063c14bbb8c246220373a0de7), de [lael.eugenio](https://sketchfab.com/lael.eugenio), licença [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Modificado: simplificado, sem interior nem logos, com cores trocáveis, vidros escuros e LEDs. O arquivo segue a mesma licença.
