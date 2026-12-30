# Rotas de ônibus

App pessoal (PWA) para desenhar linhas de ônibus no mapa e seguir o trajeto com GPS.
As linhas ficam salvas no próprio aparelho. Use "Salvar backup" de vez em quando.

## Banco de linhas
Regras do Firestore (dentro de `match /databases/{database}/documents`); troque SEU_EMAIL pelo e-mail do administrador:

```
match /catalog/{id} {
  allow read: if true;   // qualquer um vê e traz linhas, mesmo sem conta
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

## Créditos
`models/onibus-byd.glb` é baseado em ["Torino BYD"](https://sketchfab.com/3d-models/torino-byd-7395e1d063c14bbb8c246220373a0de7), de [lael.eugenio](https://sketchfab.com/lael.eugenio), licença [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Modificado: simplificado, sem interior nem logos, com cores trocáveis, vidros escuros e LEDs. O arquivo segue a mesma licença.

`models/moto-r1.glb` é baseado em ["&#91;XYZ School&#93; Course work Yamaha YZF-R1 Draft"](https://sketchfab.com/3d-models/xyz-school-course-work-yamaha-yzf-r1-draft-c9a0a8711ed044098816f93fe64762ab), de [F1re_L1ne](https://sketchfab.com/mironovstas55), licença [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Modificado: simplificado, só o exterior, sem logos, com cores trocáveis, vidros escuros e LEDs. O arquivo segue a mesma licença.

`models/carro-gtr50.glb` é baseado em ["Nissan Gtr-50"](https://sketchfab.com/3d-models/nissan-gtr-50-bd7848e1e3de479e873c27ca11bcf573), de [LagzDesign](https://sketchfab.com/LagzDesign), licença [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Modificado: simplificado, só o exterior, sem logos, com cores trocáveis, vidros escuros e LEDs. O arquivo segue a mesma licença.

`models/carreta-daf.glb` é baseado em ["low poly DAF xf105"](https://sketchfab.com/3d-models/low-poly-daf-xf105-51f67c0bd11440dcbe0d1141f5d3508f), de [Alvin.Woodly](https://sketchfab.com/Alvin.Woodly), licença [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Modificado: simplificado, só o exterior, sem logos, com cores trocáveis, vidros escuros e LEDs. O arquivo segue a mesma licença.

`models/caminhonete-lightbody.glb` é baseado em ["Lightbody Lifted '85 - Low poly model"](https://sketchfab.com/3d-models/lightbody-lifted-85-low-poly-model-67beae18c3d24be68f9c8f0ec382d8e3), de [Daniel Zhabotinsky](https://sketchfab.com/DanielZhabotinsky), licença [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Modificado: simplificado, com cores trocáveis e LEDs, vidros escuros, sem interior nem emblemas. O arquivo segue a mesma licença.

`models/moto-chopper.glb` é baseado em ["Motorcycle Chopper / bobber"](https://sketchfab.com/3d-models/motorcycle-chopper-bobber-8d28f58332f144d283f586853144c4cf), de [UnforgettableName](https://sketchfab.com/austinchasejez23), licença [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Modificado: simplificado, com cores trocáveis e LEDs, com luz de freio e setas acrescentadas e sem o descanso lateral. O arquivo segue a mesma licença.

`models/carro-huracan.glb` é baseado em ["VEHICLE - LAMBORGHINI HURACAN (Liberty Walk)"](https://sketchfab.com/3d-models/vehicle-lamborghini-huracan-liberty-walk-7370a156fc3747fab5082be8163b1cc2), de [thcyrax](https://sketchfab.com/thcyrax3D), licença [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/), **sem uso comercial**. Modificado: cores trocáveis, vidros escuros, LEDs, setas acrescentadas e rodas refeitas. O arquivo segue a mesma licença: se o app passar a cobrar ou ter anúncio, este modelo precisa sair.

`models/ponto.glb` é baseado em ["Standard Bus Stop"](https://sketchfab.com/3d-models/standard-bus-stop-32cc4c5f6aa147acabdb173e2d2373fa), de [Pukka Films](https://sketchfab.com/pukkafilms), e em ["Hanging light"](https://sketchfab.com/3d-models/hanging-light-d5c6dac20c40430e9a534f0535f314ff), de [Sousinho](https://sketchfab.com/sousinho), os dois com licença [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Modificado: os dois juntos num arquivo só, simplificados, sem o cartaz de filme e os adesivos, com placas em português. O arquivo segue a mesma licença.
