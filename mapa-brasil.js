/* Mapa do Brasil para GPS (camadas do Leaflet).
   Dados: OpenStreetMap e Overture Maps, em dois arquivos PMTiles divididos em partes. Ícones: Maki (domínio público). */
(() => {
'use strict';
const ICON = {
  "comida": "M3.5,0l-1,5.5c-0.1464,0.805,1.7815,1.181,1.75,2L4,14c-0.0384,0.9993,1,1,1,1s1.0384-0.0007,1-1L5.75,7.5 c-0.0314-0.8176,1.7334-1.1808,1.75-2L6.5,0H6l0.25,4L5.5,4.5L5.25,0h-0.5L4.5,4.5L3.75,4L4,0H3.5z M12,0 c-0.7364,0-1.9642,0.6549-2.4551,1.6367C9.1358,2.3731,9,4.0182,9,5v2.5c0,0.8182,1.0909,1,1.5,1L10,14c-0.0905,0.9959,1,1,1,1 s1,0,1-1V0z",
  "mercado": "M 13.199219 1.5 C 13.199219 1.5 11.808806 1.4588 11.253906 2 C 10.720406 2.5202 10.5 2.9177 10.5 4 L 1.1992188 4 L 2.59375 8.8144531 C 2.59725 8.8217531 2.6036219 8.8287375 2.6074219 8.8359375 C 2.8418219 9.4932375 3.4545469 9.9666406 4.1855469 9.9941406 C 4.1885469 9.9954406 4.1992187 10 4.1992188 10 L 10.699219 10 L 10.699219 10.199219 C 10.699219 10.199219 10.7 10.500391 10.5 10.900391 C 10.3 11.300391 10.200391 11.5 9.4003906 11.5 L 2.9003906 11.5 C 1.9003906 11.5 1.9003906 13 2.9003906 13 L 4.0996094 13 L 4.1992188 13 L 9.0996094 13 L 9.1992188 13 L 9.3007812 13 C 10.500781 13 11.399219 12.299609 11.699219 11.599609 C 11.999219 10.899609 12 10.300781 12 10.300781 L 12 10 L 12 4 C 12 3.4764 12.228619 3 12.699219 3 L 13.25 3 C 13.6642 3 14 2.6642 14 2.25 C 14 1.8358 13.6642 1.5 13.25 1.5 L 13.199219 1.5 z M 9.1992188 13 C 8.5992188 13 8.1992188 13.4 8.1992188 14 C 8.1992188 14.6 8.5992187 15 9.1992188 15 C 9.7992187 15 10.199219 14.6 10.199219 14 C 10.199219 13.4 9.7992188 13 9.1992188 13 z M 4.1992188 13 C 3.5992188 13 3.1992188 13.4 3.1992188 14 C 3.1992188 14.6 3.5992187 15 4.1992188 15 C 4.7992188 15 5.1992188 14.6 5.1992188 14 C 5.1992188 13.4 4.7992187 13 4.1992188 13 z ",
  "combustivel": "m14 6v5.5c0 .2761-.2239.5-.5.5s-.5-.2239-.5-.5v-2c0-.8284-.6716-1.5-1.5-1.5h-1.5v-6c0-.5523-.4477-1-1-1h-6c-.5523 0-1 .4477-1 1v11c0 .5523.4477 1 1 1h6c.5523 0 1-.4477 1-1v-4h1.5c.2761 0 .5.2239.5.5v2c0 .8284.6716 1.5 1.5 1.5s1.5-.6716 1.5-1.5v-6.5c0-.5523-.4477-1-1-1v-1.51c-.0054-.2722-.2277-.4901-.5-.49-.2816.0047-.5062.2367-.5015.5184.0002.0105.0007.0211.0015.0316v2.45c0 .5523.4477 1 1 1s1-.4477 1-1-.4477-1-1-1zm-5 .5c0 .2761-.2239.5-.5.5h-5c-.2761 0-.5-.2239-.5-.5v-3c0-.2761.2239-.5.5-.5h5c.2761 0 .5.2239.5.5z",
  "farmacia": "M9.5,4l1.07-1.54c0.0599,0.0046,0.1201,0.0046,0.18,0c0.6904-0.0004,1.2497-0.5603,1.2494-1.2506 C11.999,0.519,11.4391-0.0404,10.7487-0.04C10.0584-0.0396,9.499,0.5203,9.4994,1.2106c0,0.0131,0.0002,0.0262,0.0006,0.0394 c0,0,0,0.07,0,0.1L7,4H9.5z M12,6V5H3v1l1.5,3.5L3,13v1h9v-1l-1-3.5L12,6z M10,10H8v2H7v-2H5V9h2V7h1v2h2V10z",
  "saude": "M7,1C6.4,1,6,1.4,6,2v4H2C1.4,6,1,6.4,1,7v1 c0,0.6,0.4,1,1,1h4v4c0,0.6,0.4,1,1,1h1c0.6,0,1-0.4,1-1V9h4c0.6,0,1-0.4,1-1V7c0-0.6-0.4-1-1-1H9V2c0-0.6-0.4-1-1-1H7z",
  "banco": "M1,3C0.446,3,0,3.446,0,4v7c0,0.554,0.446,1,1,1h13c0.554,0,1-0.446,1-1V4c0-0.554-0.446-1-1-1H1z M1,4h1.5 C2.7761,4,3,4.2239,3,4.5S2.7761,5,2.5,5S2,4.7761,2,4.5L1.5,5C1.7761,5,2,5.2239,2,5.5S1.7761,6,1.5,6S1,5.7761,1,5.5V4z M7.5,4 C8.8807,4,10,5.567,10,7.5l0,0C10,9.433,8.8807,11,7.5,11S5,9.433,5,7.5S6.1193,4,7.5,4z M12.5,4H14v1.5C14,5.7761,13.7761,6,13.5,6 S13,5.7761,13,5.5S13.2239,5,13.5,5L13,4.5C13,4.7761,12.7761,5,12.5,5S12,4.7761,12,4.5S12.2239,4,12.5,4z M7.5,5.5 c-0.323,0-0.5336,0.1088-0.6816,0.25h1.3633C8.0336,5.6088,7.823,5.5,7.5,5.5z M6.625,6C6.5795,6.091,6.5633,6.1711,6.5449,6.25 h1.9102C8.4367,6.1711,8.4205,6.091,8.375,6H6.625z M6.5,6.5v0.25h2V6.5H6.5z M6.5,7v0.25h2V7H6.5z M6.5,7.5v0.25h2V7.5H6.5z M6.5,8 L6.25,8.25h2L8.5,8H6.5z M6,8.5c0,0,0.0353,0.1024,0.1016,0.25H8.375L8,8.5H6z M1.5,9C1.7761,9,2,9.2239,2,9.5S1.7761,10,1.5,10 L2,10.5C2,10.2239,2.2239,10,2.5,10S3,10.2239,3,10.5S2.7761,11,2.5,11H1V9.5C1,9.2239,1.2239,9,1.5,9z M6.2383,9 C6.2842,9.0856,6.3144,9.159,6.375,9.25h2.2676C8.7092,9.1121,8.75,9,8.75,9H6.2383z M13.5,9C13.7761,9,14,9.2239,14,9.5V11h-1.5 c-0.2761,0-0.5-0.2239-0.5-0.5s0.2239-0.5,0.5-0.5s0.5,0.2239,0.5,0.5l0.5-0.5C13.2239,10,13,9.7761,13,9.5S13.2239,9,13.5,9z  M6.5664,9.5c0.0786,0.0912,0.1647,0.1763,0.2598,0.25h1.4199C8.3462,9.6727,8.4338,9.5883,8.5,9.5H6.5664z",
  "hotel": "M0.5,2.5C0.2,2.5,0,2.7,0,3v7.5v2C0,12.8,0.2,13,0.5,13S1,12.8,1,12.5V11h13v1.5 c0,0.3,0.2,0.5,0.5,0.5s0.5-0.2,0.5-0.5v-2c0-0.3-0.2-0.5-0.5-0.5H1V3C1,2.7,0.8,2.5,0.5,2.5z M3.5,3C2.7,3,2,3.7,2,4.5l0,0 C2,5.3,2.7,6,3.5,6l0,0C4.3,6,5,5.3,5,4.5l0,0C5,3.7,4.3,3,3.5,3L3.5,3z M7,4C5.5,4,5.5,5.5,5.5,5.5V7h-3C2.2,7,2,7.2,2,7.5v1 C2,8.8,2.2,9,2.5,9H6h9V6.5C15,4,12.5,4,12.5,4H7z",
  "escola": "M5.542 3.647 3.106 3l.443-1.63a.505.505 0 0 1 .618-.352l1.46.392a.5.5 0 0 1 .355.613l-.44 1.624Zm-4.52 7.356a.496.496 0 0 1-.005-.276l1.819-6.726 2.435.647-1.819 6.726a.499.499 0 0 1-.143.237l-1.457 1.347a.152.152 0 0 1-.247-.066l-.583-1.889ZM10 5c-2.25 0-3-.75-3-3 2.25 0 3 .75 3 3Zm-1.4 7.984c-1.37.21-3.126-1.706-3.52-3.8L5.969 5.9c.399-.35.903-.533 1.419-.533a2.71 2.71 0 0 1 1.564.489.964.964 0 0 0 1.089-.01 2.438 2.438 0 0 1 1.46-.479c.77 0 1.643.489 2.05 1.201 1.536 2.696-1.194 6.709-3.144 6.417a.867.867 0 0 1-.255-.093 1.427 1.427 0 0 0-1.302 0 .866.866 0 0 1-.25.092Z",
  "oficina": "M3 5C3.74028 5 4.38662 4.5978 4.73243 4H12C12.5523 4 13 3.55228 13 3 13 2.44772 12.5523 2 12 2H4.73243C4.38662 1.4022 3.74028 1 3 1 2.25972 1 1.61337 1.4022 1.26756 2H3V4H1.26756C1.61337 4.5978 2.25972 5 3 5ZM2.14645 9.35355C2.05268 9.44732 2 9.5745 2 9.70711V13.5C2 13.7761 2.22386 14 2.5 14H4C4.27614 14 4.5 13.7761 4.5 13.5V13H10.5V13.5C10.5 13.7761 10.7239 14 11 14H12.5C12.7761 14 13 13.7761 13 13.5V9.70711C13 9.5745 12.9473 9.44732 12.8536 9.35355L12 8.5 10.6456 6.24275C10.5553 6.09215 10.3925 6 10.2169 6H4.78309C4.60746 6 4.44471 6.09215 4.35435 6.24275L3 8.5 2.14645 9.35355ZM11.1338 9H3.86622L5.06619 7H9.93381L11.1338 9ZM5.5 10.8279V11.2C5.5 11.3657 5.36568 11.5 5.2 11.5H3.3C3.13431 11.5 3 11.3657 3 11.2V10.3659C3 10.1766 3.1732 10.0346 3.35883 10.0718L5.17844 10.4357C5.36541 10.4731 5.5 10.6372 5.5 10.8279ZM12 10.4879V11.2C12 11.3657 11.8657 11.5 11.7 11.5H9.8C9.63431 11.5 9.5 11.3657 9.5 11.2V10.7459C9.5 10.6029 9.60094 10.4798 9.74116 10.4518L11.5216 10.0957C11.7691 10.0462 12 10.2355 12 10.4879Z",
  "igreja": "M6,0.9552V4H3v3h3v8h3V7h3V4H9V1 c0-1-0.9776-1-0.9776-1H6.9887C6.9887,0,6,0,6,0.9552z",
  "lazer": "M14,5.75c0.0113-0.6863-0.3798-1.3159-1-1.61C12.9475,3.4906,12.4014,2.9926,11.75,3 c-0.0988,0.0079-0.1962,0.0281-0.29,0.06c-0.0607-0.66-0.6449-1.1458-1.3048-1.0851C9.8965,1.9987,9.6526,2.1058,9.46,2.28l0,0 c0-0.6904-0.5596-1.25-1.25-1.25S6.96,1.5896,6.96,2.28C6.96,2.28,7,2.3,7,2.33C6.4886,1.8913,5.7184,1.9503,5.2797,2.4618 C5.1316,2.6345,5.0347,2.8451,5,3.07C4.8417,3.0195,4.6761,2.9959,4.51,3C3.6816,2.9931,3.0044,3.659,2.9975,4.4874 C2.9958,4.6872,3.0341,4.8852,3.11,5.07C2.3175,5.2915,1.8546,6.1136,2.0761,6.9061C2.2163,7.4078,2.6083,7.7998,3.11,7.94 c0.2533,0.7829,1.0934,1.2123,1.8763,0.959C5.5216,8.7258,5.9137,8.2659,6,7.71C6.183,7.8691,6.4093,7.9701,6.65,8v5L5,14h5l-1.6-1 v-2c0.7381-0.8915,1.6915-1.5799,2.77-2c0.8012,0.1879,1.603-0.3092,1.7909-1.1103C12.9893,7.7686,13.0025,7.6444,13,7.52 c0.0029-0.0533,0.0029-0.1067,0-0.16C13.6202,7.0659,14.0113,6.4363,14,5.75z M8.4,10.26V6.82C8.6703,7.3007,9.1785,7.5987,9.73,7.6 h0.28c0.0156,0.4391,0.2242,0.849,0.57,1.12C9.7643,9.094,9.0251,9.6162,8.4,10.26z",
  "governo": "M13,4H9l0-3L7.5,0L6,1v3H2L1,5v1h13V5L13,4z M7.5,1.5c0.4,0,0.7,0.3,0.7,0.8S7.9,3,7.5,3S6.7,2.7,6.7,2.2 C6.7,1.8,7.1,1.5,7.5,1.5z M13,7H2v4l-1,1.5V14h13v-1.5L13,11V7z M5,12.5H4V8h1V12.5z M8,12.5H7V8h1V12.5z M11,12.5h-1V8h1V12.5z",
  "policia": "M5.5,1L6,2h5l0.5-1H5.5z M6,2.5v1.25c0,0,0,2.75,2.5,2.75S11,3.75,11,3.75V2.5H6z M1.9844,3.9863 C1.4329,3.9949,0.9924,4.4485,1,5v4c-0.0001,0.6398,0.5922,1.1152,1.2168,0.9766L5,9.3574V14l5.8789-6.9297 C10.7391,7.0294,10.5947,7,10.4414,7H6.5L3,7.7539V5C3.0077,4.4362,2.5481,3.9775,1.9844,3.9863z M11.748,7.7109L6.4121,14H12 V8.5586C12,8.2451,11.9061,7.9548,11.748,7.7109z",
  "transporte": "M4 2V13H6V9H8.5C10.433 9 12 7.433 12 5.5C12 3.567 10.433 2 8.5 2H4ZM6 7V4H8.5C9.32843 4 10 4.67157 10 5.5C10 6.32843 9.32843 7 8.5 7H6Z",
  "loja": "m13.33 5h-1.83l-.39-2.33c-.1601-.7182-.7017-1.2905-1.41-1.49-.3493-.1124-.7131-.173-1.08-.18h-2.24c-.3669.007-.7307.0676-1.08.18-.7083.1995-1.2499.7718-1.41 1.49l-.39 2.33h-1.83c-.2761-.0017-.5013.2208-.503.497-.0003.0519.0074.1035.023.153l1.88 6.3c.1964.6246.7753 1.0496 1.43 1.05h6c.651-.0047 1.2247-.4289 1.42-1.05l1.88-6.3c.0829-.2634-.0635-.5441-.3269-.627-.0463-.0146-.0945-.0223-.1431-.023zm-8.81 0 .36-2.17c.0807-.3625.3736-.6395.74-.7.2463-.0776.5019-.1213.76-.13h2.24c.2614.0078.5205.0515.77.13.3664.0605.6593.3375.74.7l.35 2.17h-6z",
  "servico": "M4.5 4V2C4.5 1.44772 4.94772 1 5.5 1H9.5C10.0523 1 10.5 1.44772 10.5 2V4H12C12.5523 4 13 4.44772 13 5V11C13 11.5523 12.5523 12 12 12H3C2.44771 12 2 11.5523 2 11V5C2 4.44772 2.44772 4 3 4H4.5ZM5.5 2V4H9.5V2H5.5Z",
  "outro": "M7.5 1C5.42312 1 3 2.2883 3 5.56759C3 7.79276 6.46156 12.7117 7.5 14C8.42309 12.7117 12 7.90993 12 5.56759C12 2.2883 9.57688 1 7.5 1Z",
  "ponto": "M2 3C2 1.9 2.9 1 4 1H11C12.1 1 13 1.9 13 3V11C13 12 12 12 12 12V13C12 13.55 11.55 14 11 14C10.45 14 10 13.55 10 13V12H5V13C5 13.55 4.55 14 4 14C3.45 14 3 13.55 3 13V12C2 12 2 11 2 11V3ZM3.5 4C3.22 4 3 4.22 3 4.5V7.5C3 7.78 3.22 8 3.5 8H11.5C11.78 8 12 7.78 12 7.5V4.5C12 4.22 11.78 4 11.5 4H3.5ZM4 9C3.45 9 3 9.45 3 10C3 10.55 3.45 11 4 11C4.55 11 5 10.55 5 10C5 9.45 4.55 9 4 9ZM11 9C10.45 9 10 9.45 10 10C10 10.55 10.45 11 11 11C11.55 11 12 10.55 12 10C12 9.45 11.55 9 11 9ZM4 2.5C4 2.78 4.22 3 4.5 3H10.5C10.78 3 11 2.78 11 2.5C11 2.22 10.78 2 10.5 2H4.5C4.22 2 4 2.22 4 2.5Z",
  "terminal": "M2 3C2 1.9 2.9 1 4 1H11C12.1 1 13 1.9 13 3V11C13 12 12 12 12 12V13C12 13.55 11.55 14 11 14C10.45 14 10 13.55 10 13V12H5V13C5 13.55 4.55 14 4 14C3.45 14 3 13.55 3 13V12C2 12 2 11 2 11V3ZM3.5 4C3.22 4 3 4.22 3 4.5V7.5C3 7.78 3.22 8 3.5 8H11.5C11.78 8 12 7.78 12 7.5V4.5C12 4.22 11.78 4 11.5 4H3.5ZM4 9C3.45 9 3 9.45 3 10C3 10.55 3.45 11 4 11C4.55 11 5 10.55 5 10C5 9.45 4.55 9 4 9ZM11 9C10.45 9 10 9.45 10 10C10 10.55 10.45 11 11 11C11.55 11 12 10.55 12 10C12 9.45 11.55 9 11 9ZM4 2.5C4 2.78 4.22 3 4.5 3H10.5C10.78 3 11 2.78 11 2.5C11 2.22 10.78 2 10.5 2H4.5C4.22 2 4 2.22 4 2.5Z"
  };

const COR = {comida:'#e8710a', mercado:'#1e88e5', combustivel:'#d93025', farmacia:'#0b8f5a', saude:'#d93025', banco:'#3f51b5', hotel:'#8e44ad', escola:'#8d6e3f', oficina:'#546e7a', igreja:'#7a6a9b', lazer:'#2e9e4f', governo:'#5f6b7a', policia:'#1f4fa3', transporte:'#1a73e8', loja:'#1e88e5', servico:'#78828f', outro:'#78828f', ponto:'#1565c0', terminal:'#1565c0', pedagio:'#5f6b7a'};
const DIA = {fundo:'#f3f1ec', urbano:'#ebe9e4', verde:'#cdebc8', comercio:'#f3ead9', escola:'#efe6d3', saude:'#f7e0e0', cemiterio:'#d9e4d2', militar:'#e6e2d6', praca:'#eceae6', agua:'#a5d3f2', rio:'#8cc4ec', limite:'#9a8fb0', trilho:'#a7a7a7',
  via:'#ffffff', borda:'#c4c0b8', terc:'#ffffff', prim:'#fde293', primB:'#dfb04a', trunk:'#fbc26a', trunkB:'#d28f2c', auto:'#f59e5b', autoB:'#c96f25', trilha:'#b59f7c', pe:'#c9a99a', privada:'#e9e6e0', patio:'#dcdde0', patioB:'#a9adb5', plat:'#fff6dc', platB:'#c79a3a', predio:'#d9d2c6', grama:'#cdebc8', seta:'#56606e',
  texto:'#3c4048', halo:'#ffffff', cidade:'#23262b', bairro:'#6b6f78', nagua:'#3a7ca8', refBg:'#ffffff', refTx:'#2b2f36'};
const NOITE = {fundo:'#172230', urbano:'#1b2737', verde:'#1a3a30', comercio:'#222b38', escola:'#262c38', saude:'#33283a', cemiterio:'#1d332f', militar:'#222b34', praca:'#202c3c', agua:'#0b1a2c', rio:'#1d4468', limite:'#73689a', trilho:'#4c5868',
  via:'#3a4a60', borda:'#101924', terc:'#46587180', prim:'#6d6240', primB:'#101924', trunk:'#8a6a35', trunkB:'#101924', auto:'#a5682f', autoB:'#101924', trilha:'#5b523f', pe:'#4f4a52', privada:'#2a3647', patio:'#2f3b4d', patioB:'#566479', plat:'#8f7a45', platB:'#d9b765', predio:'#3c4656', grama:'#1a3a30', seta:'#c6d3e6',
  texto:'#dbe4f0', halo:'#121b27', cidade:'#ffffff', bairro:'#93a3b8', nagua:'#6fb0de', refBg:'#26364b', refTx:'#e8eefc'};
NOITE.terc = '#465871';
const FONTE = 'system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';

/* ---------- arquivo PMTiles dividido em partes (o GitHub limita cada arquivo a 100 MB) ---------- */
class Partes {
  constructor(url, tam, total){ this.url = url; this.tam = tam; this.total = total; }
  getKey(){ return this.url; }
  async getBytes(off, len, signal){
    const fim = Math.min(off + len, this.total), ps = [];
    for(let a = off; a < fim; ){
      const i = Math.floor(a / this.tam), ini = a - i*this.tam, n = Math.min(this.tam - ini, fim - a);
      ps.push(fetch(this.url + '.' + String(i).padStart(3, '0') + '.bin', {signal, headers:{Range:'bytes=' + ini + '-' + (ini + n - 1)}}).then(r => {
        if(r.status !== 206){ if(r.body) r.body.cancel(); throw new Error('mapa: resposta ' + r.status); }
        return r.arrayBuffer();
      }));
      a += n;
    }
    const bs = await Promise.all(ps); if(bs.length === 1) return {data:bs[0]};
    const out = new Uint8Array(bs.reduce((s, b) => s + b.byteLength, 0)); let p = 0; bs.forEach(b => { out.set(new Uint8Array(b), p); p += b.byteLength; });
    return {data:out.buffer};
  }
}

/* ---------- blocos guardados: na memória (dia e noite usam o mesmo) e no aparelho (lugares já vistos funcionam sem internet) ---------- */
const MAX_DISCO = 15000;
class Blocos {
  constructor(nome, versao, fonte, zmin, ajuste){ this.nome = nome; this.pm = new pmtiles.PMTiles(fonte); this.aj = ajuste && new pmtiles.PMTiles(ajuste);   /* blocos corrigidos depois do envio do mapa: valem no lugar dos do arquivo principal */
    this.mem = new Map(); this.zmin = zmin; this.cache = 'mapa-brasil-' + versao; this.n = 0; }
  chave(z, x, y){ return 'https://mapa.local/' + this.nome + '/' + z + '/' + x + '/' + y; }
  getZxy(z, x, y){
    if(z < this.zmin || x < 0 || y < 0 || x >= 2**z || y >= 2**z) return Promise.resolve(undefined);
    const k = z + '/' + x + '/' + y; let p = this.mem.get(k);
    if(p){ this.mem.delete(k); this.mem.set(k, p); return p; }
    /* sem o sinal de cancelamento: o mesmo pedido pode servir às camadas de dia e de noite */
    p = this.busca(z, x, y); this.mem.set(k, p); p.catch(() => this.mem.delete(k));
    if(this.mem.size > 250) this.mem.delete(this.mem.keys().next().value);
    return p;
  }
  async busca(z, x, y){
    let c = null; const k = this.chave(z, x, y);
    try{ c = await caches.open(this.cache); const h = await c.match(k); if(h){ const b = await h.arrayBuffer(); return b.byteLength ? {data:b} : undefined; } }catch(e){}
    let r; for(let i = 0; ; i++){ try{ r = this.aj && await this.aj.getZxy(z, x, y) || await this.pm.getZxy(z, x, y); break; }catch(e){ if(i > 2) throw e; await new Promise(ok => setTimeout(ok, 400*2**i)); } }   /* internet falhou: tenta de novo */
    if(c){ c.put(k, new Response(r ? r.data.slice(0) : new ArrayBuffer(0))).catch(() => {}); if(++this.n % 200 === 0) this.poda(c); }
    return r;
  }
  async poda(c){ try{ const ks = await c.keys(); for(const k of ks.slice(0, Math.max(0, ks.length - MAX_DISCO))) await c.delete(k); }catch(e){} }
}

/* ---------- desenho ---------- */
const P = () => protomapsL;
const larg = st => { const f = P().exp(1.6, st); return z => f(z); };
/* largura das vias em metros, usada do zoom 18 para cima e na navegação. gerador/pontos.py usa a mesma tabela para pôr os pontos na calçada */
const LARGURA = {auto:11, trunk:10.5, prim:10, sec:9.5, terc:9, local:8, serv:4.5};
const L_ = {   /* largura das vias por zoom */
  auto:[[4,.6],[6,1.1],[8,1.6],[12,3],[15,8]], trunk:[[5,.5],[6,1],[8,1.4],[12,2.6],[15,7.5]], prim:[[6,.7],[8,1],[10,1.3],[12,2.2],[15,7]],
  sec:[[8,.6],[10,1],[12,1.8],[15,6]], terc:[[11,.5],[13,1.8],[15,5]], local:[[13,.7],[14,1.6],[15,3.4]], serv:[[14,.6],[15,1.6]]};
for(const k in L_) for(let z = 18; z <= 22; z++) L_[k].push([z, LARGURA[k]*256*2**z/(40075016.7*.94)]);   /* .94: cosseno da latitude média */
const TIPO = {motorway:'auto', trunk:'trunk', primary:'prim', secondary:'sec', tertiary:'terc', unclassified:'local', residential:'local', living_street:'local', unknown:'local', busway:'local', service:'serv', pedestrian:'serv'};
const TRILHA = new Set(['track']), PE = new Set(['footway','cycleway','path','steps','bridleway']);
const W = {}; const w = (t, z) => (W[t] || (W[t] = larg(L_[t])))(z);
const wf = (z, f) => { const b = w(TIPO[f.props.k], z); return f.props.l === 1 ? b*.65 : f.props.l === 2 ? b*.7 : b; };

/* só desenha as linhas que passam pelo quadro: um bloco de dados cobre muitos quadros nos zooms altos */
class Via {
  constructor(o){ this.o = o; }
  draw(ctx, geom, z, f){
    const o = this.o, lw = o.w(z, f); if(lw <= .2) return;
    const m = ctx.getTransform(), s = m.a, x0 = -m.e/s - lw - 4, y0 = -m.f/s - lw - 4, x1 = (ctx.canvas.width - m.e)/s + lw + 4, y1 = (ctx.canvas.height - m.f)/s + lw + 4;
    ctx.beginPath(); let any = false;
    for(const ls of geom){
      let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for(const p of ls){ if(p.x < a) a = p.x; if(p.x > c) c = p.x; if(p.y < b) b = p.y; if(p.y > d) d = p.y; }
      if(c < x0 || a > x1 || d < y0 || b > y1) continue;
      any = true; ctx.moveTo(ls[0].x, ls[0].y); for(let i = 1; i < ls.length; i++) ctx.lineTo(ls[i].x, ls[i].y);
    }
    if(!any) return;
    ctx.globalAlpha = 1; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.lineCap = o.cap || 'round'; ctx.strokeStyle = typeof o.c === 'function' ? o.c(z, f) : o.c;
    ctx.setLineDash(o.dash ? o.dash(z) : []); ctx.stroke(); ctx.setLineDash([]);
  }
}
/* setas de mão única: seguem o traçado (o=1) ou o contrário (o=-1) */
class Setas {
  constructor(cor){ this.cor = cor; }
  draw(ctx, geom, z, f){
    const m = ctx.getTransform(), s = m.a, x0 = -m.e/s - 12, y0 = -m.f/s - 12, x1 = (ctx.canvas.width - m.e)/s + 12, y1 = (ctx.canvas.height - m.f)/s + 12;
    const lw = wf(z, f), t = Math.max(3.2, Math.min(z >= 20 ? 14 : 9, lw*.36)), passo = z >= 20 ? 220 : z >= 17 ? 110 : 80, inv = f.props.o === -1;
    ctx.globalAlpha = .9; ctx.strokeStyle = this.cor; ctx.lineWidth = Math.max(1.3, t*.32); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for(const ls of geom){
      let tot = 0; for(let i = 1; i < ls.length; i++) tot += Math.hypot(ls[i].x - ls[i-1].x, ls[i].y - ls[i-1].y);
      if(tot < t*4) continue;
      const n = Math.max(1, Math.round(tot/passo)), d = tot/n; let alvo = d/2, ac = 0;
      for(let i = 1; i < ls.length; i++){
        const a = ls[i-1], b = ls[i], L = Math.hypot(b.x - a.x, b.y - a.y); if(!L) continue;
        while(alvo <= ac + L){
          const k = (alvo - ac)/L, x = a.x + (b.x - a.x)*k, y = a.y + (b.y - a.y)*k; alvo += d;
          if(x < x0 || x > x1 || y < y0 || y > y1) continue;
          let ux = (b.x - a.x)/L, uy = (b.y - a.y)/L; if(inv){ ux = -ux; uy = -uy; }
          ctx.beginPath(); ctx.moveTo(x - ux*t*1.5, y - uy*t*1.5); ctx.lineTo(x + ux*t*1.3, y + uy*t*1.3);
          ctx.moveTo(x + ux*t*.3 - uy*t*.8, y + uy*t*.3 + ux*t*.8); ctx.lineTo(x + ux*t*1.3, y + uy*t*1.3); ctx.lineTo(x + ux*t*.3 + uy*t*.8, y + uy*t*.3 - ux*t*.8); ctx.stroke();
        }
        ac += L;
      }
    }
  }
}
const paths = {};
function icone(ctx, k, r, noite){
  ctx.globalAlpha = 1; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = COR[k] || COR.outro; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = noite ? '#0f1722' : '#ffffff'; ctx.stroke();
  const p = ICON[k]; if(!p) return; const e = r*1.3/15;
  ctx.save(); ctx.translate(-7.5*e, -7.5*e); ctx.scale(e, e); ctx.fillStyle = '#fff'; ctx.fill(paths[k] || (paths[k] = new Path2D(p))); ctx.restore();
}
function quebra(t){ if(t.length < 17) return [t]; const ps = t.split(' '), out = ['']; for(const p of ps){ const u = out.length - 1; if(out[u] && (out[u] + ' ' + p).length > 16 && u < 2) out.push(p); else out[u] = out[u] ? out[u] + ' ' + p : p; } return out.map(l => l.length > 24 ? l.slice(0, 22) + '…' : l); }
/* ícone com nome embaixo; se o nome não couber, fica só o ícone */
class Local {
  constructor(t, noite, o){ this.t = t; this.noite = noite; this.o = o; }
  place(layout, geom, f){
    const k = f.props.k, a = geom[0][0], r = this.o.r, z = layout.zoom, noite = this.noite, t = this.t, g = layout.scratch;
    const anchor = a.clone(), ib = {minX:a.x - r - 2, minY:a.y - r - 2, maxX:a.x + r + 2, maxY:a.y + r + 2};
    const so = {anchor, bboxes:[ib], draw:ctx => icone(ctx, k, r, noite)};
    if(!f.props.n || !this.o.nome(z, f)) return [so];
    const font = '500 11px ' + FONTE, ls = quebra(String(f.props.n)); g.font = font; const W = Math.max(...ls.map(l => g.measureText(l).width));
    const tb = {minX:a.x - W/2 - 2, minY:a.y + r + 2, maxX:a.x + W/2 + 2, maxY:a.y + r + 3 + ls.length*12};
    const com = {anchor, bboxes:[ib, tb], draw:ctx => { icone(ctx, k, r, noite); ctx.font = font; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.lineJoin = 'round'; ctx.lineWidth = 3; ctx.strokeStyle = t.halo; ctx.fillStyle = noite ? '#c9d6e8' : (COR[k] === '#78828f' ? '#59616c' : COR[k] || t.texto); ls.forEach((l, i) => { ctx.strokeText(l, 0, r + 3 + i*12); ctx.fillText(l, 0, r + 3 + i*12); }); }};
    return layout.index.labelCollides(com, Infinity) ? [so] : [com];
  }
}
class Semaforo {
  place(layout, geom){ const a = geom[0][0]; return [{anchor:a.clone(), bboxes:[{minX:a.x - 4, minY:a.y - 8, maxX:a.x + 4, maxY:a.y + 8}], deduplicationKey:'sem', deduplicationDistance:34, draw:ctx => { ctx.globalAlpha = 1; ctx.fillStyle = '#2b323d'; ctx.strokeStyle = '#ffffffcc'; ctx.lineWidth = 1; ctx.beginPath(); ctx.rect(-3.5, -8, 7, 16); ctx.fill(); ctx.stroke(); ['#ff5a52','#ffc531','#35c759'].forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(0, -5 + i*5, 1.8, 0, 7); ctx.fill(); }); }}]; }
}
/* escudo com o número da rodovia */
class Rodovia {
  constructor(t){ this.t = t; }
  place(layout, geom, f){
    const n = String(f.props.r).split(';')[0], ls = geom.reduce((a, b) => b.length > a.length ? b : a), p = ls[ls.length >> 1], t = this.t; layout.scratch.font = '700 10.5px ' + FONTE; const W = layout.scratch.measureText(n).width/2 + 5;
    return [{anchor:p.clone(), bboxes:[{minX:p.x - W, minY:p.y - 8, maxX:p.x + W, maxY:p.y + 8}], deduplicationKey:'r' + n, deduplicationDistance:260, draw:ctx => { ctx.globalAlpha = 1; ctx.beginPath(); if(ctx.roundRect) ctx.roundRect(-W, -8, 2*W, 16, 4); else ctx.rect(-W, -8, 2*W, 16); ctx.fillStyle = t.refBg; ctx.fill(); ctx.strokeStyle = t.refTx; ctx.lineWidth = 1.2; ctx.stroke(); ctx.font = '700 10.5px ' + FONTE; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = t.refTx; ctx.fillText(n, 0, .5); }}];
  }
}

function pintura(t, noite){
  const X = P(), a = [], k = (...ks) => (z, f) => ks.includes(f.props.k);
  const area = (kk, c) => a.push({dataLayer:'areas', symbolizer:new X.PolygonSymbolizer({fill:c}), filter:k(kk)});
  ['urbano','comercio','militar','escola','saude','verde','cemiterio','praca'].forEach(n => area(n, t[n]));
  a.push({dataLayer:'rios', symbolizer:new Via({c:t.rio, w:larg([[9,.6],[14,1.6],[18,6]])})});
  a.push({dataLayer:'agua', symbolizer:new X.PolygonSymbolizer({fill:t.agua})});
  a.push({dataLayer:'ruas', minzoom:10, filter:k('ferry'), symbolizer:new Via({c:t.nagua, cap:'butt', w:() => 1.4, dash:() => [5,4]})});
  /* interior dos terminais: pátio por onde o ônibus anda, plataformas, prédios e canteiros */
  const term = (kk, c, b) => a.push({dataLayer:'terminais', minzoom:15, filter:k(kk), symbolizer:new X.PolygonSymbolizer({fill:c, stroke:b, width:z => !b ? 0 : z >= 17 ? 1.6 : .8, perFeature:true})});
  term('patio', t.patio, t.patioB); term('grama', t.grama);
  const vias = cond => {   /* bordas primeiro, depois o miolo, do menor para o maior */
    a.push({dataLayer:'ruas', minzoom:14, filter:(z, f) => TRILHA.has(f.props.k) && cond(f), symbolizer:new Via({c:t.trilha, cap:'butt', w:larg([[14,.8],[18,4]]), dash:z => z > 15 ? [8,4] : [5,3]})});
    a.push({dataLayer:'ruas', minzoom:16, filter:(z, f) => PE.has(f.props.k) && cond(f), symbolizer:new Via({c:t.pe, cap:'butt', w:larg([[15,.8],[18,2.5]]), dash:() => [4,3]})});
    const ord = [['serv'],['local'],['terc','sec'],['prim'],['trunk'],['auto']];
    const corB = {prim:t.primB, trunk:t.trunkB, auto:t.autoB}, cor = {serv:t.via, local:t.via, terc:t.terc, sec:t.terc, prim:t.prim, trunk:t.trunk, auto:t.auto};
    ord.forEach(g => a.push({dataLayer:'ruas', minzoom:6, filter:(z, f) => g.includes(TIPO[f.props.k]) && (z >= 12 || !noite) && cond(f), symbolizer:new Via({c:corB[g[0]] || t.borda, cap:'butt', w:(z, f) => { const v = wf(z, f); return v + (z < 12 ? .6 : z < 16 ? 1.4 : 2.4); }})}));
    ord.forEach(g => a.push({dataLayer:'ruas', minzoom:6, filter:(z, f) => g.includes(TIPO[f.props.k]) && cond(f), symbolizer:new Via({c:(z, f) => f.props.x && g[0] !== 'auto' ? t.privada : z < 11 && g[0] === 'terc' ? t.borda : cor[g[0]], w:wf})}));
  };
  vias(f => !f.props.b); 
  a.push({dataLayer:'trilhos', minzoom:12, symbolizer:new Via({c:t.trilho, cap:'butt', w:larg([[11,.6],[15,1.6],[18,3]])})});
  a.push({dataLayer:'trilhos', minzoom:15, symbolizer:new Via({c:t.trilho, cap:'butt', w:larg([[15,5],[18,9]]), dash:() => [1.5,8]})});
  term('plataforma', t.plat, t.platB); term('predio', t.predio, t.patioB);
  vias(f => !!f.props.b);
  /* de longe (até o zoom 8) o contorno e as divisas são de mapa-longe.js */
  a.push({dataLayer:'limites', minzoom:9, symbolizer:new Via({c:t.limite, cap:'butt', w:larg([[3,.8],[10,1.6],[16,2.5]]), dash:() => [7,4]})});
  a.push({dataLayer:'ruas', minzoom:16, filter:(z, f) => !!f.props.o && !!TIPO[f.props.k] && (z >= 17 || TIPO[f.props.k] !== 'serv'), symbolizer:new Setas(t.seta)});
  return a;
}
function rotulos(t, noite, ocultar, semPontos){
  const X = P(), a = [], tx = (o, s) => Object.assign({labelProps:['n'], fill:t.texto, stroke:t.halo, width:3}, o, s && {font:s});
  const nome = (kk, min, max, font, fill, filt) => a.push({dataLayer:'nomes', minzoom:min, maxzoom:max, filter:(z, f) => f.props.k === kk && (!filt || filt(z, f)), symbolizer:new X.CenteredTextSymbolizer(tx({fill}, font))});
  nome('cidade', 7, 14, (z, f) => ((f.props.p || 0) > 300000 ? '700 ' + (z > 9 ? 17 : 13) : '600 ' + (z > 10 ? 14 : 12)) + 'px ' + FONTE, t.cidade);
  nome('vila', 11, 16, '600 12px ' + FONTE, t.texto);
  a.push({dataLayer:'ruas', minzoom:8, filter:(z, f) => !!f.props.r && (z >= 11 || ['motorway','trunk'].includes(f.props.k)), symbolizer:new Rodovia(t)});
  a.push({dataLayer:'onibus', minzoom:14, filter:(z, f) => f.props.k === 'terminal' && !(ocultar || []).includes(f.props.n), symbolizer:new Local(t, noite, {r:10, nome:() => true})});
  if(!semPontos) a.push({dataLayer:'onibus', minzoom:16, filter:(z, f) => f.props.k === 'ponto', symbolizer:new Local(t, noite, {r:8.5, nome:z => z >= 19})});
  const rua = (ks, min, px) => a.push({dataLayer:'ruas', minzoom:min, filter:(z, f) => ks.includes(TIPO[f.props.k]) && !!f.props.n && f.props.k !== 'busway', symbolizer:new X.LineLabelSymbolizer({labelProps:['n'], fill:t.texto, stroke:t.halo, width:3, position:X.LineLabelPlacement ? X.LineLabelPlacement.Center : 2, font:z => '500 ' + (z >= 18 ? px + 2 : z >= 17 ? px + 1 : px) + 'px ' + FONTE, repeatDistance:320})});
  rua(['auto','trunk','prim'], 13, 12); rua(['sec','terc'], 14, 12); 
  nome('bairro', 13, 16, '600 12px ' + FONTE, t.bairro);
  a.push({dataSource:'locais', dataLayer:'locais', minzoom:15, filter:(z, f) => f.props.g === 1, symbolizer:new Local(t, noite, {r:9, nome:z => z >= 16})});
  rua(['local'], 16, 11);
  a.push({dataLayer:'onibus', minzoom:17, filter:(z, f) => f.props.k === 'semaforo', symbolizer:new Semaforo()});
  a.push({dataSource:'locais', dataLayer:'locais', minzoom:17, filter:(z, f) => f.props.g !== 1 && (z >= 18 || !['servico','outro'].includes(f.props.k)), symbolizer:new Local(t, noite, {r:8, nome:() => true})});
  rua(['serv'], 18, 11);
  a.push({dataLayer:'areas', minzoom:15, filter:(z, f) => !!f.props.n && f.props.k === 'verde', symbolizer:new X.CenteredTextSymbolizer(tx({fill:noite ? '#7fc796' : '#2f7d43'}, '500 11px ' + FONTE))});
  a.push({dataLayer:'rios', minzoom:13, filter:(z, f) => !!f.props.n, symbolizer:new X.LineLabelSymbolizer({labelProps:['n'], fill:t.nagua, stroke:t.halo, width:2, font:'italic 500 11px ' + FONTE, repeatDistance:500})});
  return a;
}

let fontes = null;
/* lê a descrição do mapa (mapa.json); devolve false se o mapa não estiver no ar */
async function abrir(url){
  const u = url.replace(/\/?$/, '/'); let d = null;
  try{ d = JSON.parse(localStorage.getItem('mapaBrasil') || 'null'); }catch(e){}
  if(d && d.url !== u) d = null;
  const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 8000);
  const net = fetch(u + 'mapa.json', {cache:'no-cache', signal:ctl.signal}).then(r => { if(!r.ok) throw new Error('mapa ' + r.status); return r.json(); }).then(j => {
    j.url = u; try{ localStorage.setItem('mapaBrasil', JSON.stringify(j)); }catch(e){}
    caches.keys().then(ks => ks.forEach(k => { if(k.startsWith('mapa-brasil-') && k !== 'mapa-brasil-' + j.versao) caches.delete(k); })).catch(() => {});
    return j;
  }).finally(() => clearTimeout(tm));
  if(d) net.catch(() => {});   /* já usado antes: abre na hora, mesmo sem internet; a versão nova entra na próxima abertura */
  else { try{ d = await net; }catch(e){ return false; } }
  const aj = d.base.ajuste;
  try{ if(aj && localStorage.getItem('mapaAjuste') !== aj.edicao){ const c = await caches.open('mapa-brasil-' + d.versao); await Promise.all(aj.blocos.map(k => c.delete('https://mapa.local/base/' + k))); localStorage.setItem('mapaAjuste', aj.edicao); } }catch(e){}   /* tira do aparelho a versão antiga dos blocos corrigidos */
  const arq = a => new Partes(new URL(a.arquivo, new URL(u, location.href)).href, d.parte, a.bytes), f = n => new Blocos(n, d.versao, arq(d[n]), d[n].zmin || 0, d[n].ajuste && arq(d[n].ajuste));
  fontes = {base:f('base'), locais:f('locais')};
  /* zoom 0 a 9 num arquivo à parte, com as estradas inteiras; mapas antigos não têm esse arquivo */
  if(d.longe){ const perto = fontes.base, longe = f('longe'), get = perto.getZxy.bind(perto); perto.getZxy = (z, x, y) => z <= d.longe.zmax ? longe.getZxy(z, x, y) : get(z, x, y); }
  return true;
}
function camada(noite, o){
  const t = noite ? NOITE : DIA;
  const l = P().leafletLayer(Object.assign({sources:{'':{url:fontes.base, maxDataZoom:14}, locais:{url:fontes.locais, maxDataZoom:15}}, paintRules:pintura(t, noite), labelRules:rotulos(t, noite, o && o.ocultar, o && o.semPontos), backgroundColor:t.fundo, devicePixelRatio:Math.min(2, window.devicePixelRatio || 1), maxZoom:22, noWrap:true, attribution:''}, o));
  /* mapa inclinado: o chão fica só com ruas e setas, em resolução menor porque a área desenhada é muito maior */
  const regras = l.labelRules, dpr = l.devicePixelRatio; let inc = false;
  l.inclinar = on => { on = !!on; if(on === inc) return; inc = on; l.labelRules = on ? [] : regras; l.devicePixelRatio = on ? Math.min(1.5, dpr) : dpr; l.tileSize = 256*l.devicePixelRatio; l.options.keepBuffer = on ? 0 : (o && o.keepBuffer) || 2; l.clearLayout(); if(l._map){ l._removeAllTiles(); l._tileZoom = undefined; l._resetView(); } };   /* redraw() do Leaflet não arredonda o zoom quebrado da pinça */
  /* a biblioteca abandona um quadrado quando o zoom muda no meio do desenho; se ele voltar a ser usado, ficaria vazio. Aqui ele é refeito */
  const cria = l.createTile.bind(l); l.createTile = (co, ok) => { let el; const fim = (e, t) => { el._feito = true; ok(e, t); }; el = cria(co, (e, t) => el ? fim(e, t) : Promise.resolve().then(() => fim(e, t))); el._fim = fim; return el; };
  let tm = 0, viz = 0; const confere = () => { if(!l._map) return; let falta = false; for(const k in l._tiles){ const t = l._tiles[k], el = t.el; if(!t.current || el._feito || t.coords.z !== l._tileZoom) continue; falta = true; if(el._visto !== l._tileZoom){ el._visto = l._tileZoom; continue; } el._visto = 0; const w = l._wrapCoords(t.coords); l.renderTile(w, el, el.key, () => el._fim(undefined, el)); } clearTimeout(tm); if(falta) tm = setTimeout(confere, 700); };
  /* já deixa na memória os blocos em volta, para o arrasto não esperar a internet */
  const vizinhos = () => { if(!l._map || l._map.getZoom() < 13) return; const c = l._map.getCenter(); for(const [f, z] of [[fontes.base, 14], [fontes.locais, 15]]){ const n = 2**z, x = Math.floor((c.lng+180)/360*n), y = Math.floor((1 - Math.asinh(Math.tan(c.lat*Math.PI/180))/Math.PI)/2*n); for(let i = -1; i <= 1; i++) for(let j = -1; j <= 1; j++) f.getZxy(z, x+i, y+j).catch(() => {}); } };
  let casa = null; const olha = () => { clearTimeout(tm); tm = setTimeout(confere, 350); clearTimeout(viz); viz = setTimeout(vizinhos, 500); };
  l.on('add', () => { casa = l._map; casa.on('moveend zoomend', olha); olha(); }); l.on('remove', () => { clearTimeout(tm); clearTimeout(viz); if(casa) casa.off('moveend zoomend', olha); });
  return l;
}
/* ---------- placas em pé para a navegação inclinada ----------
   Usa as variáveis do #map: --hd (rumo, em graus) e --isy (compensa a inclinação). */
const CSS = `.mbp{position:absolute;left:0;top:0;width:0;height:0;pointer-events:none}
.mbp>div{position:absolute;transform-origin:0 0;transform:rotate(calc(var(--hd,0)*1deg)) scaleY(var(--isy,1));transition:transform .6s linear}
.mbp span{position:absolute;left:0;bottom:4px;transform:translateX(-50%);white-space:nowrap;font:600 12px/1.25 ${FONTE};padding:2px 7px;border-radius:6px;background:#fffffff0;color:#23262b;box-shadow:0 1px 3px #0005}
.mbp i{position:absolute;left:-10px;bottom:0;width:20px;height:20px}
.mbp i+span{bottom:23px;font-weight:500;font-size:11px}
body.night .mbp span,body.noite .mbp span{background:#22324af0;color:#e8eefc}`;
const icCache = {};
function icUrl(k){ if(icCache[k]) return icCache[k]; const c = document.createElement('canvas'); c.width = c.height = 60; const x = c.getContext('2d'); x.translate(30, 30); x.scale(3, 3); icone(x, k, 9, false); return icCache[k] = 'url(' + c.toDataURL() + ')'; }
const LL = (px, py, n) => [Math.atan(Math.sinh(Math.PI*(1 - 2*py/n)))*180/Math.PI, px/n*360 - 180];
const texto26 = t => { t = String(t); return t.length > 26 ? t.slice(0, 25) + '…' : t; };
function placas(map, o){
  if(!document.getElementById('mbpCss')){ const s = document.createElement('style'); s.id = 'mbpCss'; s.textContent = CSS; document.head.appendChild(s); }
  const pane = map.getPane('placas') || map.createPane('placas'); pane.style.zIndex = 590; pane.style.pointerEvents = 'none';
  const grupo = L.layerGroup(); let on = false, seq = 0, ult = null, tm = 0, vivos = new Map();
  const itens = new Map();
  /* lê um bloco uma vez e guarda só o que vira placa, em coordenadas do mundo (zoom 0 = 1) */
  const lerBloco = (fonte, z, x, y) => {
    const k = fonte + z + '/' + x + '/' + y; if(itens.has(k)) return itens.get(k);
    if(itens.size > 40) itens.delete(itens.keys().next().value);
    const p = visoes(fonte).tileCache.get({z, x, y}).then(d => {
      const out = [], n = 2**z, W = p => [(x + p.x/512)/n, (y + p.y/512)/n];
      if(fonte === 'base'){
        for(const f of d.get('ruas') || []) if(f.props.n && TIPO[f.props.k] && TIPO[f.props.k] !== 'serv') for(const ls of f.geom){ const g = ls.map(W); out.push({t:'rua', n:f.props.n, g}); }
        for(const f of d.get('onibus') || []){ const k = f.props.k; if(k === 'semaforo' || k === 'ponto' && o.semPontos || (o.ocultar || []).includes(f.props.n)) continue; out.push({t:'pt', k, n:f.props.n, p:W(f.geom[0][0]), pr:0}); }
      } else for(const f of d.get('locais') || []) if(f.props.g === 1) out.push({t:'pt', k:f.props.k, n:f.props.n, p:W(f.geom[0][0]), pr:2});
      return out;
    });
    itens.set(k, p); p.catch(() => itens.delete(k)); return p;
  };
  async function monta(){
    if(!on) return; const me = ++seq, c = map.getCenter(), z = map.getZoom(), hd = (parseFloat(map.getContainer().style.getPropertyValue('--hd')) || 0)*Math.PI/180;
    const C = [(c.lng + 180)/360, (1 - Math.asinh(Math.tan(c.lat*Math.PI/180))/Math.PI)/2], esc = 256*2**z;
    /* alcance: mais à frente do que para trás */
    const frente = 900/esc, lado = 420/esc, tras = 160/esc, ux = Math.sin(hd), uy = -Math.cos(hd);
    const tela = p => { const dx = p[0] - C[0], dy = p[1] - C[1]; return [(dx*-uy + dy*ux)*esc, (dx*ux + dy*uy)*esc]; };   /* [direita, à frente] em pixels */
    const vis = p => { const [a, b] = tela(p); return b < 900 && b > -160 && Math.abs(a) < 420 + b*.35; };
    const R = Math.max(frente, lado, tras), ped = [];
    for(const [f, zz] of [['base', 14], ['locais', 15]]){ const n = 2**zz; for(let x = Math.floor((C[0] - R)*n); x <= Math.floor((C[0] + R)*n); x++) for(let y = Math.floor((C[1] - R)*n); y <= Math.floor((C[1] + R)*n); y++) ped.push(lerBloco(f, zz, x, y).catch(() => [])); }
    const todos = (await Promise.all(ped)).flat(); if(!on || me !== seq) return;
    const cand = [], ruas = new Map();
    for(const i of todos){
      if(i.t === 'pt'){ if(vis(i.p)) cand.push({id:i.k + i.p, k:i.k, n:i.n, p:i.p, s:tela(i.p), pr:i.pr}); continue; }
      /* nome da rua: no ponto visível mais perto do meio da tela à frente */
      for(let j = 1; j < i.g.length; j++){ const a = i.g[j-1], b = i.g[j], L = Math.hypot(b[0] - a[0], b[1] - a[1])*esc, m = Math.max(1, Math.min(12, Math.ceil(L/60)));
        for(let q = 0; q <= m; q++){ const p = [a[0] + (b[0] - a[0])*q/m, a[1] + (b[1] - a[1])*q/m]; if(!vis(p)) continue; const s = tela(p), d = Math.hypot(Math.abs(s[0]) - 110, (s[1] - 260)*.6); const r = ruas.get(i.n); if(!r || d < r.d) ruas.set(i.n, {d, p, s}); } }
    }
    /* a rua continua com a placa no mesmo lugar enquanto ele estiver à vista */
    for(const [n, r] of ruas){ const v = vivos.get('rua' + n); const p = v && vis(v.p) && tela(v.p)[1] > 30 ? v.p : r.p; cand.push({id:'rua' + n, n, p, s:tela(p), pr:1}); }
    cand.sort((a, b) => a.pr - b.pr || a.s[1] - b.s[1]);
    const ocup = [], novo = new Map(), cos = .44;
    for(const q of cand){
      if(novo.size >= 26) break; if(novo.has(q.id)) continue;
      const w = (q.n ? Math.min(150, q.n.length*7 + 16) : 22)/2, h = q.k ? (q.n ? 40 : 22) : 20, y = q.s[1]*cos;
      let nome = !!q.n; const bate = (w, h) => ocup.some(o => Math.abs(o.x - q.s[0]) < o.w + w && y < o.y + o.h && y + h > o.y);
      if(bate(w, h)){ if(!q.k || bate(12, 22)) continue; nome = false; }
      ocup.push({x:q.s[0], y, w:nome ? w : 12, h:nome ? h : 22}); novo.set(q.id, {...q, nome});
    }
    for(const [id, v] of vivos) if(!novo.has(id) || novo.get(id).nome !== v.nome || novo.get(id).p !== v.p && novo.get(id).p.join() !== v.p.join()){ grupo.removeLayer(v.m); vivos.delete(id); }
    for(const [id, q] of novo) if(!vivos.has(id)){
      const el = document.createElement('div'); if(q.k){ const i = document.createElement('i'); i.style.background = icUrl(q.k) + ' center/contain'; el.appendChild(i); }
      if(q.nome){ const s = document.createElement('span'), t = String(q.n); s.textContent = t.length > 26 ? t.slice(0, 25) + '…' : t; el.appendChild(s); }
      const m = L.marker(LL(q.p[0], q.p[1], 1), {pane:'placas', interactive:false, keyboard:false, icon:L.divIcon({className:'mbp', html:el, iconSize:[0,0], iconAnchor:[0,0]})}); grupo.addLayer(m); vivos.set(id, {m, p:q.p, nome:q.nome});
    }
  }
  const pede = () => { if(on && !tm) tm = setTimeout(() => { tm = 0; const c = map.getCenter(), z = map.getZoom(), h = map.getContainer().style.getPropertyValue('--hd'), u = ult; if(u && u.z === z && Math.abs(u.h - h) < 8 && map.distance(u.c, c) < 12) return; ult = {c, z, h}; monta(); }, 350); };
  map.on('move zoomend', pede);
  return {ligar(v){ v = !!v; if(v === on) return; on = v; ult = null; if(on){ grupo.addTo(map); pede(); } else { seq++; grupo.clearLayers(); vivos = new Map(); map.removeLayer(grupo); } }};
}
const vs = {}; function visoes(f){ return vs[f] || (vs[f] = P().sourcesToViews({url:fontes[f], maxDataZoom:f === 'base' ? 14 : 15}).get('')); }
/* velocidade máxima da via em que se está, em km/h: a rua mais perto que combina com o rumo e com a mão.
   Devolve {v, nome}; v é null quando a via não tem o limite no mapa. null: fora de qualquer via, ou mapa fora do ar. */
async function velocidade(lat, lng, rumo, raio = 20){
  if(!fontes) return null; const RAD = Math.PI/180, n = 2**14, fx = (lng+180)/360*n, fy = (1 - Math.asinh(Math.tan(lat*RAD))/Math.PI)/2*n, m = 40075016.7*Math.cos(lat*RAD)/n, x0 = Math.floor(fx), y0 = Math.floor(fy);
  const d = await visoes('base').tileCache.get({z:14, x:x0, y:y0}), k = m/512, px = (fx-x0)*512, py = (fy-y0)*512, hx = Math.sin(rumo*RAD), hy = -Math.cos(rumo*RAD), sabe = Number.isFinite(rumo); let melhor = raio, a = null;
  for(const f of d.get('ruas') || []){ const tp = TIPO[f.props.k]; if(!tp) continue; const o = f.props.o || 0;
    for(const ls of f.geom) for(let i = 1; i < ls.length; i++){ const u = ls[i-1], vx = ls[i].x-u.x, vy = ls[i].y-u.y, L = Math.hypot(vx, vy); if(!L) continue;
      const al = sabe ? (vx*hx + vy*hy)/L : 0; if(sabe && (Math.abs(al) < .8 || o && al*o < 0)) continue;
      const t = Math.max(0, Math.min(1, ((px-u.x)*vx + (py-u.y)*vy)/(L*L))), s = Math.hypot(u.x+vx*t-px, u.y+vy*t-py)*k + (tp === 'serv' ? 4 : 0); if(s < melhor){ melhor = s; a = {p:f.props, volta:al < 0}; } } }
  if(!a) return null; const p = a.p, v = a.volta && p.vb ? p.vb : p.v || (p.o === -1 ? p.vb : 0); return {v:v >= 10 && v <= 130 ? v : null, nome:p.n || ''};
}
/* nome do lugar: o bairro com o nome mais perto no mapa (até 2 km); fora da cidade, a cidade ou vila mais perto (até 12 km).
   O mapa tem só o ponto do nome, não o limite do bairro: perto da divisa pode sair o vizinho */
async function lugar(lat, lng){
  if(!fontes) return ''; const RAD = Math.PI/180, n = 2**12, fx = (lng+180)/360*n, fy = (1 - Math.asinh(Math.tan(lat*RAD))/Math.PI)/2*n, m = 40075016.7*Math.cos(lat*RAD)/n;
  for(const [tipos, raio] of [[['bairro'], 2000], [['cidade', 'vila'], 12000]]){ const r = raio/m; let melhor = raio, nome = '';
    for(let x = Math.floor(fx-r); x <= Math.floor(fx+r); x++) for(let y = Math.floor(fy-r); y <= Math.floor(fy+r); y++){ let d; try{ d = await visoes('base').tileCache.get({z:12, x, y}); }catch(e){ continue; }
      for(const f of d.get('nomes') || []) if(f.props.n && tipos.includes(f.props.k)){ const p = f.geom[0][0], s = Math.hypot(x + p.x/512 - fx, y + p.y/512 - fy)*m; if(s < melhor){ melhor = s; nome = f.props.n; } } }
    if(nome) return nome; }
  return '';
}
window.MapaBrasil = {abrir, camada, placas, velocidade, lugar, interno:{visoes, TIPO, DIA, NOITE, FONTE, LARGURA, icone, texto26}};
})();
