/* Pacote de idiomas: português (padrão) e espanhol. O texto do app é escrito em português; no espanhol ele é trocado na tela. */
(function(){
  const LANGS = [{id:'pt', s:'PT-BR', n:'Português (Brasil)', tag:'pt-BR'}, {id:'es', s:'ES', n:'Español (Venezuela)', tag:'es-VE'}];
  const ES = {
    'Rotas de ônibus':'Rutas de autobús',
    '⚠️ Pista molhada':'⚠️ Vía mojada', 'Clima:':'Clima:', 'Temporal':'Tormenta', 'Chuva forte':'Lluvia fuerte', 'Chuva fraca':'Lluvia leve', 'Garoa':'Llovizna', 'Neblina':'Neblina', 'Nublado':'Nublado', 'Parcialmente nublado':'Parcialmente nublado', 'Poucas nuvens':'Pocas nubes', 'Céu limpo':'Cielo despejado', 'Sem chuva por 2 horas':'Sin lluvia por 2 horas', '⚠️ Via molhada':'⚠️ Vía mojada', '⚠️ Via molhada e pouca visualização.':'⚠️ Vía mojada y poca visibilidad.', 'Redobrar a ATENÇÃO':'Redoblar la ATENCIÓN', 'Via molhada. Redobre a atenção.':'Vía mojada. Redobla la atención.', 'Clima':'Clima',
    'Minhas linhas':'Mis líneas', 'Linhas':'Líneas', 'Linha':'Línea', 'Gravar':'Grabar', '+ Nova':'+ Nueva', 'Nova linha':'Nueva línea',
    'Seguir':'Seguir', 'Voltar':'Volver', 'Cancelar':'Cancelar', 'Salvar':'Guardar', 'Editar':'Editar', 'Editar linha':'Editar línea',
    'Duplicar':'Duplicar', 'Excluir':'Eliminar', 'Apagar':'Borrar', 'Apagar?':'¿Borrar?', 'Limpar':'Limpiar', 'Desfazer':'Deshacer',
    'Pronto':'Listo', 'Entrar':'Entrar', 'Sair':'Salir', 'Login':'Iniciar sesión', 'Perfil':'Perfil', 'Mapa':'Mapa', 'Dados':'Datos',
    'Buscar':'Buscar', 'Buscando…':'Buscando…', 'Ver':'Ver', 'Ver no mapa':'Ver en el mapa', 'Ver a linha toda':'Ver toda la línea',
    'Adicionar linha':'Agregar línea', '+ Adicionar trajeto':'+ Agregar trayecto', 'Publicar em Linhas':'Publicar en Líneas',
    'Carregar mais linhas':'Cargar más líneas', 'Substituir pela minha cópia':'Reemplazar por mi copia', 'Confirmar?':'¿Confirmar?',
    'Dia e Noite Automático':'Día y Noche Automático', 'Farol':'Faros', 'Posição':'Posición', 'Ângulo na navegação':'Ángulo en la navegación', 'Reta':'Recta', 'Curva':'Curva', 'Voltar ao recomendado':'Volver a lo recomendado', 'Ícone':'Icono', 'Ícone do mapa':'Icono del mapa',
    'Paleta de cor':'Paleta de color', 'Cores (corpo e detalhe)':'Colores (cuerpo y detalle)', 'Cor do corpo':'Color del cuerpo', 'Cor do detalhe':'Color del detalle', 'Outra cor para o corpo':'Otro color para el cuerpo', 'Outra cor para o detalhe':'Otro color para el detalle', 'Azul':'Azul', 'Amarelo':'Amarillo', 'Vermelho-tijolo':'Rojo ladrillo', 'Verde':'Verde', 'Vermelho-puro':'Rojo puro', 'Rosa-claro':'Rosa claro', 'Cinza':'Gris', 'Rosa-magenta':'Rosa magenta', 'Azul-claro':'Azul claro', 'Branco':'Blanco', 'Preto':'Negro',
    'Esquerda':'Izquierda', 'Centro':'Centro', 'Direita':'Derecha', 'Automático':'Automático', 'Nenhuma':'Ninguna',
    'Salvar backup':'Guardar copia de seguridad', 'Importar backup':'Importar copia de seguridad', 'Ônibus 3D:':'Autobús 3D:', 'Moto 3D:':'Moto 3D:', 'Carro 3D:':'Carro 3D:', 'Caminhão 3D:':'Camión 3D:', 'Caminhonete 3D:':'Camioneta 3D:', 'Chopper 3D:':'Chopper 3D:', 'Lamborghini 3D:':'Lamborghini 3D:', 'Ponto 3D:':'Parada 3D:', 'Luminária 3D:':'Lámpara 3D:', 'modificado':'modificado', 'Trocar e-mail':'Cambiar correo', 'Trocar senha':'Cambiar clave',
    'Trocar foto':'Cambiar foto', 'Foto do perfil':'Foto de perfil', 'Criar conta':'Crear cuenta', 'Esqueci a senha':'Olvidé mi clave', 'Enviar link':'Enviar enlace',
    'Sincronizado como':'Sincronizado como', 'Sincronizar PC e celular.':'Sincroniza PC y celular.', 'Sincronização: conectando…':'Sincronización: conectando…',
    'Senha (mínimo 6 caracteres)':'Clave (mínimo 6 caracteres)', 'Senha atual':'Clave actual', 'Novo e-mail':'Correo nuevo', 'E-mail':'Correo',
    'Caminhão':'Camión', 'Caminhonete':'Camioneta', 'Chopper':'Chopper', 'Lamborghini':'Lamborghini', 'Ônibus':'Autobús', 'Moto':'Moto', 'Carro':'Carro', 'Bolinha':'Punto', 'Seta':'Flecha',
    'Ida':'Ida', 'Volta':'Vuelta', 'Trajeto':'Trayecto', 'Rota única':'Ruta única', 'Cor da ida':'Color de ida', 'Cor da volta':'Color de vuelta', 'Cor da rota':'Color de la ruta',
    'Curvas':'Curvas', 'Controle':'Control', 'Pontos':'Paradas', 'Ponto':'Punto', 'Ponto de ônibus':'Parada de autobús', 'Ponto de ônibus aqui':'Parada de autobús aquí',
    'Ponto de ônibus marcado.':'Parada de autobús marcada.', 'Ponto de controle ':'Punto de control ', 'Nome do ponto':'Nombre de la parada', 'Nome do ponto de controle':'Nombre del punto de control',
    'Para':'Para', 'Ignorar':'Ignorar', 'Para nesta linha':'Para en esta línea', 'Ignorar nesta linha':'Ignorar en esta línea',
    'Nesta linha: IGNORA (oculto)':'En esta línea: IGNORA (oculta)', 'Nesta linha: PARA aqui':'En esta línea: PARA aquí', 'Nesta linha: automático':'En esta línea: automático',
    'Remover ponto':'Quitar punto', 'Excluir ponto':'Eliminar parada', 'Excluir curva':'Eliminar curva',
    'Mantenha-se à esquerda':'Mantente a la izquierda', 'Mantenha-se à direita':'Mantente a la derecha', 'Vire à esquerda':'Gira a la izquierda', 'Vire à direita':'Gira a la derecha',
    'Mantenha-se na rotatória':'Mantente en la redoma', 'Rotatória: 5ª saída':'Redoma: 5.ª salida', 'Rotatória: 6ª saída':'Redoma: 6.ª salida', 'Na rotatória, pegue a quinta saída':'En la redoma, toma la quinta salida', 'Na rotatória, pegue a sexta saída':'En la redoma, toma la sexta salida', 'Saindo da rotatória':'Saliendo de la redoma', 'Saia da rotatória':'Sal de la redoma', 'Rotatória: 1ª saída':'Redoma: 1.ª salida', 'Rotatória: 2ª saída':'Redoma: 2.ª salida', 'Rotatória: 3ª saída':'Redoma: 3.ª salida', 'Rotatória: 4ª saída':'Redoma: 4.ª salida',
    'Na rotatória, pegue a primeira saída':'En la redoma, toma la primera salida', 'Na rotatória, pegue a segunda saída':'En la redoma, toma la segunda salida', 'Na rotatória, pegue a terceira saída':'En la redoma, toma la tercera salida', 'Na rotatória, pegue a quarta saída':'En la redoma, toma la cuarta salida',
    'Bifurcação esq.':'Bifurcación izq.', 'Bifurcação dir.':'Bifurcación der.', 'Entrar na via esq.':'Entrar en la vía izq.', 'Entrar na via dir.':'Entrar en la vía der.', 'Saída esq.':'Salida izq.', 'Saída dir.':'Salida der.',
    'Na bifurcação, mantenha-se à esquerda':'En la bifurcación, mantente a la izquierda', 'Na bifurcação, mantenha-se à direita':'En la bifurcación, mantente a la derecha', 'Entre na via à esquerda':'Entra en la vía de la izquierda', 'Entre na via à direita':'Entra en la vía de la derecha', 'Pegue a saída à esquerda':'Toma la salida a la izquierda', 'Pegue a saída à direita':'Toma la salida a la derecha',
    'Seguir':'Seguir', 'Curvas':'Curvas', 'Retornos':'Retornos', 'Pistas':'Carriles', 'Tipo de curva (como no GPS)':'Tipo de curva (como en el GPS)',
    'Refazer o desenho (usa as curvas)':'Rehacer el trazado (usa las curvas)', 'Refazendo…':'Rehaciendo…',
    'Animação':'Animación', 'Animação 2D':'Animación 2D', 'Animação 3D':'Animación 3D', 'Poucos efeitos, economiza bateria':'Pocos efectos, ahorra batería', 'Só veículos, com todos os efeitos':'Solo vehículos, con todos los efectos',
    'No 3D só aparecem veículos. A bolinha e a seta ficam no 2D.':'En 3D solo aparecen vehículos. El punto y la flecha quedan en 2D.',
    'Em frente':'Derecho', 'Aberta esq.':'Abierta izq.', 'Aberta dir.':'Abierta der.', 'Fechada esq.':'Cerrada izq.', 'Fechada dir.':'Cerrada der.', 'Retorno':'Retorno',
    'Retorno esquerdo':'Retorno a la izquierda', 'Retorno direito':'Retorno a la derecha', 'Rotatória':'Redoma',
    'Siga em frente':'Sigue derecho', 'Faça o retorno':'Haz el retorno', 'Entre na rotatória':'Entra en la redoma',
    'Faça a curva aberta à esquerda':'Haz la curva abierta a la izquierda', 'Faça a curva aberta à direita':'Haz la curva abierta a la derecha',
    'Faça a curva fechada à esquerda':'Haz la curva cerrada a la izquierda', 'Faça a curva fechada à direita':'Haz la curva cerrada a la derecha',
    'Faça o retorno à esquerda':'Haz el retorno a la izquierda', 'Faça o retorno à direita':'Haz el retorno a la derecha',
    'Siga em frente até o fim da linha':'Sigue derecho hasta el final de la línea',
    'à esquerda':'a la izquierda', 'à direita':'a la derecha',
    'Sem mais curvas até o fim.':'Sin más curvas hasta el final.', 'Você chegou ao fim da linha':'Llegaste al final de la línea',
    'Você está fora do trajeto desta linha.':'Estás fuera del trayecto de esta línea.', 'Você saiu do trajeto':'Te saliste del trayecto', 'De volta ao trajeto':'De vuelta al trayecto',
    'Volte para a linha no mapa':'Vuelve a la línea en el mapa', 'fora do trajeto':'fuera del trayecto', 'Fora do trajeto':'Fuera del trayecto',
    'Voz ligada':'Voz activada', 'Voz desligada':'Voz desactivada', 'Voz ligada. Toque para silenciar':'Voz activada. Toca para silenciar', 'Voz desligada. Toque para ligar':'Voz desactivada. Toca para activar',
    'Parar':'Detener', 'Pausar':'Pausar', 'Continuar':'Continuar', 'Terminar':'Terminar', 'Iniciar':'Iniciar', 'Descartar':'Descartar', 'Gravando trajeto':'Grabando trayecto',
    'distância':'distancia', 'tempo':'tiempo', 'precisão GPS':'precisión GPS', 'restante':'restante', 'sem nome':'sin nombre',
    'Ajustando…':'Ajustando…', 'Ajustando às ruas…':'Ajustando a las calles…',
    'Faça a linha normalmente. O app desenha por onde você passa. Toque em':'Haz la línea con normalidad. La app dibuja por donde pasas. Toca en',
    'quando passar por um.':'cuando pases por una.',
    'Trajeto muito curto. Ande mais um pouco ou toque em Cancelar.':'Trayecto muy corto. Camina un poco más o toca en Cancelar.',
    'Ainda sem sinal de GPS.':'Aún sin señal de GPS.', 'Sem sinal de GPS por enquanto.':'Sin señal de GPS por los momentos.', 'Aguardando sinal de GPS…':'Esperando señal de GPS…',
    'Procurando sua posição…':'Buscando tu posición…', 'Este navegador não tem GPS.':'Este navegador no tiene GPS.', 'Permita a localização no navegador para usar o GPS.':'Permite la ubicación en el navegador para usar el GPS.',
    'Minha posição':'Mi posición', 'Voltar para a minha posição':'Volver a mi posición', 'Mudar a visão do mapa':'Cambiar la vista del mapa', 'Trocar estilo do mapa':'Cambiar estilo del mapa',
    'Mapa de dia. Toque para trocar dia e noite':'Mapa de día. Toca para cambiar día y noche', 'Mapa à noite. Toque para trocar dia e noite':'Mapa de noche. Toca para cambiar día y noche',
    'Mostrar ou ocultar pontos de ônibus':'Mostrar u ocultar paradas de autobús', 'Norte para cima':'Norte arriba', 'Rumo à frente (2D)':'Rumbo al frente (2D)', 'Visão 3D':'Vista 3D',
    'O mapa não carregou. Confira a internet do celular.':'El mapa no cargó. Revisa el internet del celular.',
    'Arrastar para esconder ou mostrar a lista':'Arrastra para ocultar o mostrar la lista',
    'Sua lista.':'Tu lista.', 'Toque em':'Toca', 'para criar uma linha,':'para crear una línea,', 'em':'', 'para adicionar uma linha à sua lista':'para agregar una línea a tu lista', 'ou em':'o', 'para gravar seu trajeto.':'para grabar tu trayecto.',
    'e marque no mapa os pontos por onde o ônibus passa, ou em':'y marca en el mapa los puntos por donde pasa el autobús, o en',
    'para o app desenhar enquanto você anda a linha.':'para que la app dibuje mientras haces la línea.',
    'Nenhuma linha encontrada. Para publicar a sua, abra a linha em Minhas linhas e toque em':'No se encontró ninguna línea. Para publicar la tuya, abre la línea en Mis líneas y toca en',
    'Título':'Título', 'Rota (ex.: T. Aero Rancho - T. General Osório)':'Ruta (ej.: T. Aero Rancho - T. General Osório)', 'Início (ex.: Terminal)':'Inicio (ej.: Terminal)', 'Fim (ex.: Bairro)':'Fin (ej.: Barrio)', 'Número ou nome (ex.: 313)':'Número o nombre (ej.: 313)', 'Número da linha (ex.: 313)':'Número de la línea (ej.: 313)',
    'Nome da rota (ex.: T. Aero Rancho - via Centro)':'Nombre de la ruta (ej.: T. Aero Rancho - vía Centro)', 'Nome do ponto A (ex.: T. Aero Rancho)':'Nombre del punto A (ej.: T. Aero Rancho)',
    'Linha salva.':'Línea guardada.', 'Linha corrompida.':'Línea dañada.', 'Linha grande demais para publicar.':'Línea demasiado grande para publicar.',
    'Publicação substituída.':'Publicación reemplazada.', 'Adicione a linha, edite e depois toque aqui para substituir.':'Agrega la línea, edítala y luego toca aquí para reemplazar.',
    'Só o desenvolvedor publica em Linhas. Você pode adicionar e alterar as linhas para você.':'Solo el desarrollador publica en Líneas. Puedes agregar y modificar las líneas para ti.',
    'Entre na sincronização para ver as Linhas.':'Inicia la sincronización para ver las Líneas.',
    'O Firebase ainda não liberou as Linhas (falta atualizar as regras).':'Firebase aún no habilitó las Líneas (faltan actualizar las reglas).',
    'Não consegui carregar (sem internet?).':'No pude cargar (¿sin internet?).', 'Não consegui publicar (sem internet?).':'No pude publicar (¿sin internet?).',
    'Não consegui apagar.':'No pude borrar.', 'Não consegui substituir.':'No pude reemplazar.', 'Não consegui salvar neste navegador.':'No pude guardar en este navegador.', 'Não consegui salvar os pontos.':'No pude guardar los puntos.',
    'Sem internet.':'Sin internet.', 'Sem conexão. Tento de novo quando voltar.':'Sin conexión. Lo intento de nuevo cuando vuelva.', 'Sem conexão com o serviço de ruas. Desenhei linhas retas.':'Sin conexión con el servicio de calles. Dibujé líneas rectas.',
    'Salva sem as ruas ajustadas. Edite com internet para guiar as curvas.':'Guardada sin las calles ajustadas. Edita con internet para guiar las curvas.',
    'Sincronização indisponível (sem internet?).':'Sincronización no disponible (¿sin internet?).', 'Saiu da sincronização. Seus dados continuam neste aparelho.':'Cerraste la sincronización. Tus datos siguen en este dispositivo.',
    'Arquivo inválido.':'Archivo no válido.', 'Nada novo para importar.':'Nada nuevo para importar.', 'Backup salvo na pasta de downloads.':'Copia guardada en la carpeta de descargas.',
    'Marque pelo menos 2 pontos.':'Marca al menos 2 puntos.', 'Agora toque nos próximos pontos do trajeto.':'Ahora toca los siguientes puntos del trayecto.',
    'Desenhe o trajeto antes de marcar curvas.':'Dibuja el trayecto antes de marcar curvas.', 'Desenhe o trajeto antes de marcar pontos de controle.':'Dibuja el trayecto antes de marcar puntos de control.',
    'Toque mais perto da linha.':'Toca más cerca de la línea.', 'Já existe um ponto aqui.':'Ya existe un punto aquí.', 'O ponto está longe da linha em edição.':'El punto está lejos de la línea en edición.',
    'Ponto sem sentido. Desenhe o trajeto antes para o app saber o sentido.':'Punto sin sentido. Dibuja el trayecto antes para que la app sepa el sentido.',
    'Para excluir um ponto de ônibus, toque nele no mapa.':'Para eliminar una parada, tócala en el mapa.',
    'Desvio registrado. Confirme na tela se quer gravar.':'Desvío registrado. Confirma en la pantalla si quieres guardarlo.', 'Desvio gravado.':'Desvío guardado.', 'Nenhum desvio gravado.':'Ningún desvío guardado.',
    'Gravar como desvio?':'¿Guardar como desvío?', 'O mapa deu uma volta grande para chegar neste ponto.':'El mapa dio una vuelta grande para llegar a este punto.',
    'Se o ônibus vira direto, desenhe esse trecho livre.':'Si el autobús gira directo, dibuja ese tramo libre.',
    'Desenho livre':'Dibujo libre', 'Desenho livre:':'Dibujo libre:', 'Desenhar este trecho livre':'Dibujar este tramo libre', 'Seguir as ruas':'Seguir las calles',
    'Ajustar o desenho às ruas':'Ajustar el dibujo a las calles', 'Trecho até aqui: linha reta':'Tramo hasta aquí: línea recta', 'Trecho até aqui: seguir ruas':'Tramo hasta aquí: seguir calles',
    'Ao tocar no mapa':'Al tocar el mapa', 'Apagar daqui para frente':'Borrar de aquí en adelante', 'Criar rota inversa':'Crear ruta inversa', 'Escolha uma rota.':'Elige una ruta.',
    'Nenhuma rota sai de onde a Ida termina. Mostrando todas.':'Ninguna ruta sale de donde termina la Ida. Mostrando todas.', 'Sentido pela linha em edição':'Sentido según la línea en edición',
    'Vale para qualquer sentido':'Vale para cualquier sentido', 'Valer para qualquer sentido':'Valer para cualquier sentido',
    'Navegação iniciada. ':'Navegación iniciada. ', 'Fim da linha. Iniciando ':'Fin de la línea. Iniciando ', 'Iniciando ':'Iniciando ', 'Saída ':'Salida ', 'Terminal ':'Terminal ', 'chegada B':'llegada B',
    'Como seu nome vai aparecer nas Linhas? Use um apelido, não o e-mail.':'¿Cómo aparecerá tu nombre en las Líneas? Usa un apodo, no el correo.', 'Salvar nome':'Guardar nombre',
    'Digite a sua senha atual.':'Escribe tu clave actual.', 'Digite um e-mail válido.':'Escribe un correo válido.', 'Digite seu e-mail no campo acima e toque de novo.':'Escribe tu correo en el campo de arriba y toca de nuevo.',
    'Preencha e-mail e senha.':'Completa correo y clave.', 'E-mail inválido.':'Correo no válido.', 'E-mail ou senha incorretos.':'Correo o clave incorrectos.', 'Esse e-mail já tem conta. Toque em Entrar.':'Ese correo ya tiene cuenta. Toca en Entrar.',
    'Senha fraca. Use pelo menos 6 caracteres.':'Clave débil. Usa al menos 6 caracteres.', 'Ative o login por e-mail e senha no Firebase.':'Activa el inicio de sesión por correo y clave en Firebase.',
    'Use o mesmo e-mail e senha nos dois. Na primeira vez, toque em Criar conta.':'Usa el mismo correo y clave en ambos. La primera vez, toca en Crear cuenta.',
    'Escolha apenas uma foto.':'Elige solo una foto.', 'Foto atualizada.':'Foto actualizada.', 'Não consegui abrir essa foto.':'No pude abrir esa foto.',
    'Saia, entre de novo e tente outra vez.':'Cierra sesión, entra de nuevo e inténtalo otra vez.', 'Não deu certo (':'No funcionó (',
    'Terminal: ponto no centro.':'Terminal: punto en el centro.', ': ponto no centro.':': punto en el centro.',
    'Júlio de Castilho':'Júlio de Castilho', '© OpenStreetMap':'© OpenStreetMap',
    'Trocar':'Cambiar', 'Desvio':'Desvío', 'Desvio à frente':'Desvío adelante', 'O app troca sozinho quando você entrar no desvio.':'La app cambia sola cuando entres al desvío.', 'De volta à rota normal.':'De vuelta a la ruta normal.', 'Seguindo o desvio':'Siguiendo el desvío', 'Rota normal':'Ruta normal', 'Rota normal.':'Ruta normal.', 'Seguir rua':'Seguir calle', 'Linha reta':'Línea recta', 'Os próximos pontos seguem a rua.':'Los próximos puntos siguen la calle.', 'Os próximos pontos ligam em linha reta.':'Los próximos puntos se unen en línea recta.', 'Sem conexão com o serviço de ruas. Liguei em linha reta.':'Sin conexión con el servicio de calles. Uní en línea recta.', 'Desfazer ponto':'Deshacer punto', 'Concluir':'Terminar', 'Toque no mapa para desenhar o desvio. Termine perto da rota.':'Toca en el mapa para dibujar el desvío. Termina cerca de la ruta.', 'Marque pelo menos 1 ponto no mapa.':'Marca al menos 1 punto en el mapa.', 'Excluir':'Eliminar', '+ ponto':'+ punto', '− ponto':'− punto', 'Zoom':'Zoom', 'Ajustar posição, ícone e ângulo':'Ajustar posición, icono y ángulo', 'Posição, ícone e ângulo':'Posición, icono y ángulo', 'Confirmar':'Confirmar', 'Plataforma':'Plataforma', 'Automático (o mais curto)':'Automático (el más corto)', '(automático)':'(automático)', 'Usar o trajeto do terminal':'Usar el trayecto del terminal', 'Toque em um trajeto para ver no mapa. Os números são os das imagens.':'Toca un trayecto para verlo en el mapa. Los números son los de las imágenes.', ': role a lista até o fim.':': desliza la lista hasta el final.', 'perto do':'cerca del',
    'Parar a navegação?':'¿Detener la navegación?', 'Esta navegação não tem outra rota para trocar.':'Esta navegación no tiene otra ruta para cambiar.',
    'Diga sim ou não':'Di sí o no', 'Procurando no banco de dados…':'Buscando en la base de datos…', 'Entre no Perfil para buscar linhas no banco de dados.':'Entra en el Perfil para buscar líneas en la base de datos.', 'Não consegui buscar no banco de dados (sem internet?).':'No pude buscar en la base de datos (¿sin internet?).', 'Continuando na rota atual.':'Continuando en la ruta actual.', 'Escolha as rotas e toque em Iniciar.':'Elige las rutas y toca Iniciar.',
    'Perfil e ajustes':'Perfil y ajustes',
    'Mostrar ou esconder o nome da linha':'Mostrar u ocultar el nombre de la línea',
    'O limite de uso do banco de dados foi atingido. Tente mais tarde.':'Se alcanzó el límite de uso de la base de datos. Intenta más tarde.',
    'Mostrando as linhas guardadas neste aparelho.':'Mostrando las líneas guardadas en este dispositivo.',
    'Desenhe o trajeto antes de marcar os pontos.':'Dibuja el recorrido antes de marcar los puntos.', 'Este ponto está longe do trajeto.':'Este punto está lejos del recorrido.', 'Desmarcar todos':'Desmarcar todos',
    'Esse ponto já existe no mapa. Marquei para esta rota.':'Ese punto ya existe en el mapa. Lo marqué para esta ruta.', 'Ponto do mapa marcado.':'Punto del mapa marcado.', 'Ponto do mapa marcado':'Punto del mapa marcado',
    'Aproxime o mapa para ver os pontos.':'Acerca el mapa para ver los puntos.', 'Toque num ponto do mapa para marcar ou desmarcar. Onde não existe, toque na rua para criar.':'Toca un punto del mapa para marcarlo o desmarcarlo. Donde no exista, toca la calle para crearlo.',
    'Não consegui salvar neste aparelho. Não feche o app: toque em Salvar backup no Perfil.':'No pude guardar en este dispositivo. No cierres la app: toca Guardar copia de seguridad en el Perfil.', 'Não consegui abrir suas linhas. Feche o app e abra de novo.':'No pude abrir tus líneas. Cierra la app y ábrela de nuevo.',
    'Ajustado: 1 m fora do meio-fio, à direita':'Ajustado: 1 m fuera del brocal, a la derecha', 'Ajustado: em cima do meio-fio (rua estreita)':'Ajustado: sobre el brocal (calle angosta)', 'Deixar onde eu soltei':'Dejar donde la solté',
    'Rua, linha ou número do ponto':'Calle, línea o número de la parada', 'Procurar ponto':'Buscar parada', 'Pontos de ônibus':'Paradas de autobús', 'Carregando as ruas…':'Cargando las calles…', 'Nenhum ponto encontrado.':'No se encontró ninguna parada.', '1 ponto encontrado':'1 parada encontrada', 'Mais próximos de você, em linha reta':'Más cercanas a ti, en línea recta',
    'Esse ponto já existe. Marquei para esta rota.':'Esa parada ya existe. La marqué para esta ruta.',
    'Dentro do terminal não precisa de ponto.':'Dentro del terminal no hace falta parada.', 
    'Toque na linha para marcar. Arraste para mover.':'Toca la línea para marcar. Arrastra para mover.', 'Solte mais perto da linha.':'Suelta más cerca de la línea.', 'Pontos desta rota limpos. Para voltar, toque em Desfazer.':'Paradas de esta ruta quitadas. Para volver, toca Deshacer.',
    'Posição automática':'Posición automática', 'Seu veículo':'Tu vehículo', 'Selecionar veículo':'Elegir vehículo', 'Posição automática ligada.':'Posición automática activada.', 'Posição automática desligada.':'Posición automática desactivada.',
    'Não perguntar de novo':'No volver a preguntar',
    'Instale como um aplicativo':'Instálalo como una aplicación', 'Abre em tela cheia, direto do ícone.':'Abre en pantalla completa, directo desde el ícono.', 'Instalar':'Instalar', 'Criar atalho':'Crear acceso directo',
    'App instalado. Abra pelo ícone na tela inicial.':'App instalada. Ábrela desde el ícono en la pantalla de inicio.',
    'Toque em Compartilhar (o quadrado com a seta para cima) e depois em Adicionar à Tela de Início.':'Toca Compartir (el cuadrado con la flecha hacia arriba) y luego Agregar a inicio.',
    'Abra o menu do navegador (⋮) e toque em Adicionar à tela inicial ou Instalar app.':'Abre el menú del navegador (⋮) y toca Agregar a la pantalla de inicio o Instalar app.',
    'No computador, clique no ícone de instalar na barra de endereço. Se não aparecer, abra o menu do navegador e procure Instalar ou Criar atalho.':'En la computadora, haz clic en el ícono de instalar en la barra de direcciones. Si no aparece, abre el menú del navegador y busca Instalar o Crear acceso directo.',
    'Créditos':'Créditos', 'Demonstração':'Demostración', 'Em breve':'Próximamente',
    'Último ponto passou. Posição: Esquerda':'Pasó la última parada. Posición: Izquierda',
    'Fale e solte para terminar':'Habla y suelta para terminar', 'Um instante…':'Un momento…', 'Nenhuma linha encontrada.':'No se encontró ninguna línea.',
    'O banco de dados ainda pede login. Entre no Perfil para ver as Linhas.':'La base de datos todavía pide iniciar sesión. Entra en el Perfil para ver las Líneas.',
    'Banco de dados indisponível agora (sem internet?).':'Base de datos no disponible ahora (¿sin internet?).', 'Conectando ao banco de dados… Tente de novo em instantes.':'Conectando a la base de datos… Intenta de nuevo en un momento.',
    'Restante':'Restante', 'Comando de voz':'Comando de voz', 'Comando':'Comando', 'Falar':'Hablar', 'Pode falar…':'Puedes hablar…', 'Não entendi. Tente de novo.':'No entendí. Intenta de nuevo.',
    'Não ouvi nada. Toque ou segure o microfone e fale.':'No oí nada. Toca o mantén presionado el micrófono y habla.', 'Toque ou segure o microfone e fale.':'Toca o mantén presionado el micrófono y habla.', 'Não achei o microfone.':'No encontré el micrófono.', 'O comando de voz precisa de internet.':'El comando de voz necesita internet.',
    'Este navegador não reconhece voz. Toque no campo e fale pelo microfone do teclado.':'Este navegador no reconoce la voz. Toca el campo y habla con el micrófono del teclado.',
    'Microfone sem permissão. Libere nas configurações do navegador ou fale pelo microfone do teclado.':'Micrófono sin permiso. Habilítalo en la configuración del navegador o habla con el micrófono del teclado.',

    'Pesquisar':'Buscar',
    'início':'inicio', 'fim':'fin', 'agora':'ahora', 'min':'min', 'ajustado às ruas':'ajustado a las calles', 'suavizado':'suavizado'
  };
  const RULES = [
    [/^(\d+) pontos encontrados$/, '$1 paradas encontradas'], [/^(\d+) pontos encontrados, os (\d+) mais perto$/, '$1 paradas encontradas, las $2 más cercanas'],
    [/^1 ponto saiu da rua para a calçada\.$/, '1 parada pasó de la calle a la acera.'], [/^(\d+) pontos saíram da rua para a calçada\.$/, '$1 paradas pasaron de la calle a la acera.'],
    [/^Versão (\d+)$/, 'Versión $1'],
    [/^Chuva na rota em (\d+) km(: .+)?$/, 'Lluvia en la ruta en $1 km$2'], [/^Chuva forte na rota em (\d+) km(: .+)?$/, 'Lluvia fuerte en la ruta en $1 km$2'], [/^Previsão de chuva mais à frente na rota, em (\d+) quilômetros\.$/, 'Lluvia prevista más adelante en la ruta, en $1 kilómetros.'], [/^Previsão de chuva forte mais à frente na rota, em (\d+) quilômetros\.$/, 'Lluvia fuerte prevista más adelante en la ruta, en $1 kilómetros.'],
    [/^Chuva em (\d+) min$/, 'Lluvia en $1 min'], [/^Chuva forte em (\d+) min$/, 'Lluvia fuerte en $1 min'], [/^A chuva para em (\d+) min$/, 'La lluvia para en $1 min'],
    [/^Linha (.+)$/, 'Línea $1'],
    [/^Seguir (.+)$/, 'Seguir $1'],
    [/^(\d+) trajeto\(s\) · (\d+) ponto\(s\)$/, '$1 trayecto(s) · $2 punto(s)'],
    [/^(\d+) rotas?$/, '$1 ruta(s)'],
    [/^Em (\d+) metros, (.+)$/, 'En $1 metros, $2'],
    [/^Vire à esquerda$/, 'Gira a la izquierda'], [/^Vire à direita$/, 'Gira a la derecha'],
    [/^Mantenha-se à esquerda$/, 'Mantente a la izquierda'], [/^Mantenha-se à direita$/, 'Mantente a la derecha'],
    [/^Faça curva fechada à esquerda$/, 'Haz la curva cerrada a la izquierda'], [/^Faça curva fechada à direita$/, 'Haz la curva cerrada a la derecha'],
    [/^Na bifurcação, mantenha-se à esquerda$/, 'En la bifurcación, mantente a la izquierda'], [/^Na bifurcação, mantenha-se à direita$/, 'En la bifurcación, mantente a la derecha'],
    [/^Próximo ponto de ônibus: (.+)$/, 'Próxima parada de autobús: $1'], [/^Próximo ponto de ônibus, (\d+) metros$/, 'Próxima parada de autobús, $1 metros'],
    [/^Ponto de ônibus: (.+)$/, 'Parada de autobús: $1'], [/^Ponto: (.+)$/, 'Parada: $1'],
    [/^Ponto (\d+)$/, 'Punto $1'], [/^Controle (\d+)$/, 'Control $1'], [/^Trajeto (.+)$/, 'Trayecto $1'],
    [/^Terminal (.+)$/, 'Terminal $1'], [/^trajeto (\d+)$/, 'trayecto $1'], [/^· cortando por dentro$/, '· cortando por dentro'], [/^Cortar por dentro \((\d+) m a menos\)$/, 'Cortar por dentro ($1 m menos)'], [/^Opção (\d+)$/, 'Opción $1'], [/^Marcar os pontos do trajeto \((\d+)\)$/, 'Marcar los puntos del recorrido ($1)'], [/^Ponto (\d+): não para aqui\.$/, 'Punto $1: no para aquí.'], [/^Ponto (\d+): para aqui\.$/, 'Punto $1: para aquí.'], [/^Ponto (\d+): para aqui\. Confira, parece do outro lado da rua\.$/, 'Punto $1: para aquí. Revisa, parece del otro lado de la calle.'], [/^(\d+) param$/, '$1 paran'], [/^(\d+) só desta rota$/, '$1 solo de esta ruta'], [/^em (.+)$/, 'en $1'], [/^Seguindo o desvio: (.+)$/, 'Siguiendo el desvío: $1'], [/^Mudou para: (.+)$/, 'Cambió a: $1'], [/^Ângulo: reta (\d+)°, curva (\d+)°$/, 'Ángulo: recta $1°, curva $2°'], [/^A linha (.+) não está em Minhas linhas nem no banco de dados\.$/, 'La línea $1 no está en Mis líneas ni en la base de datos.'], [/^A linha (.+) não está em Minhas linhas\.\nQuer trazer do banco de dados\?$/, 'La línea $1 no está en Mis líneas.\n¿Quieres traerla de la base de datos?'], [/^A linha (.+) não está em Minhas linhas\.\nQuer trazer do banco de dados e iniciar a navegação\?$/, 'La línea $1 no está en Mis líneas.\n¿Quieres traerla de la base de datos e iniciar la navegación?'], [/^Linha (.+)\nIda: (.+)\nVolta: (.+)\nEstá correto\?$/, 'Línea $1\nIda: $2\nVuelta: $3\n¿Es correcto?'], [/^Linha (.+)\nRota única: (.+)\nEstá correto\?$/, 'Línea $1\nRuta única: $2\n¿Es correcto?'], [/^· pelo norte$/, '· por el norte'], [/^· rumo ao norte$/, '· rumbo al norte'], [/^· pelo nordeste$/, '· por el noreste'], [/^· rumo ao nordeste$/, '· rumbo al noreste'], [/^· pelo leste$/, '· por el este'], [/^· rumo ao leste$/, '· rumbo al este'], [/^· pelo sudeste$/, '· por el sureste'], [/^· rumo ao sudeste$/, '· rumbo al sureste'], [/^· pelo sul$/, '· por el sur'], [/^· rumo ao sul$/, '· rumbo al sur'], [/^· pelo sudoeste$/, '· por el suroeste'], [/^· rumo ao sudoeste$/, '· rumbo al suroeste'], [/^· pelo oeste$/, '· por el oeste'], [/^· rumo ao oeste$/, '· rumbo al oeste'], [/^· pelo noroeste$/, '· por el noroeste'], [/^· rumo ao noroeste$/, '· rumbo al noroeste'], [/^(.+): siga pelo trecho destacado\.$/, '$1: sigue por el tramo resaltado.'], [/^Opção (\d+) criada\. Salve a linha para guardar\.$/, 'Opción $1 creada. Guarda la línea para conservarla.'], [/^Entrar no terminal (.+)$/, 'Entrar al terminal $1'], [/^Sair do terminal (.+)$/, 'Salir del terminal $1'], [/^Plataforma (\d+)$/, 'Andén $1'], [/^Plat\. (\d+)$/, 'And. $1'], [/^(\d+) trajetos$/, '$1 trayectos'], [/^entra por (.+)$/, 'entra por $1'], [/^sai por (.+)$/, 'sale por $1'], [/^· plataforma (\d+)$/, '· plataforma $1'], [/^Ponto (A|B|\d+) perto do$/, 'Punto $1 cerca del'], [/^Mapa: (.+)$/, 'Mapa: $1'],
    [/^(\d+) curva\(s\) marcada\(s\)\.?$/, '$1 curva(s) marcada(s).'],
    [/^Trajeto (ajustado às ruas|suavizado)\. (.+)$/, 'Trayecto $1. $2'],
    [/^Adicionei a linha (.+)$/, 'Agregué la línea $1'],
    [/^Enviei um link para (.+)$/, 'Envié un enlace a $1']
  ];
  let lang = 'pt'; try{ lang = localStorage.getItem('rotas.lang') || 'pt'; }catch(e){}
  if(!LANGS.some(l => l.id===lang)) lang = 'pt';
  const split = s => { const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s); return [m[1], m[2], m[3]]; };
  function tr(s){
    if(lang==='pt' || typeof s!=='string' || !s) return s;
    const [a, core, b] = split(s); if(!core) return s;
    if(ES[core]!==undefined) return a + ES[core] + b;
    for(const [re, to] of RULES){ if(re.test(core)) return a + core.replace(re, to) + b; }
    return s;
  }
  const textOrig = new WeakMap(), attrOrig = new WeakMap(), ATTRS = ['placeholder','title','aria-label'];
  let busy = false;
  function doText(n){
    if(!textOrig.has(n)) textOrig.set(n, n.nodeValue);
    const o = textOrig.get(n), v = lang==='pt' ? o : tr(o);
    if(n.nodeValue!==v) n.nodeValue = v;
  }
  function doEl(el){
    ATTRS.forEach(a => {
      if(!el.hasAttribute || !el.hasAttribute(a)) return;
      let m = attrOrig.get(el); if(!m){ m = {}; attrOrig.set(el, m); }
      if(m[a]===undefined || (lang==='pt' ? false : el.getAttribute(a)!==m['t_'+a])) m[a] = el.getAttribute(a);
      const v = lang==='pt' ? m[a] : tr(m[a]); m['t_'+a] = v;
      if(el.getAttribute(a)!==v) el.setAttribute(a, v);
    });
  }
  function walk(root){
    if(!root) return;
    if(root.nodeType===3){ if(root.parentNode && !/^(SCRIPT|STYLE)$/.test(root.parentNode.nodeName)) doText(root); return; }
    if(root.nodeType!==1 || /^(SCRIPT|STYLE)$/.test(root.nodeName)) return;
    doEl(root);
    const w = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    let n; while((n = w.nextNode())){ if(n.nodeType===3){ if(!/^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName)) doText(n); } else if(!/^(SCRIPT|STYLE)$/.test(n.nodeName)) doEl(n); }
  }
  let mo = null;
  function apply(root){
    busy = true;
    try{ walk(root || document.body); document.title = lang==='pt' ? 'Rotas de ônibus' : tr('Rotas de ônibus'); document.documentElement.lang = (LANGS.find(l => l.id===lang)||LANGS[0]).tag; }
    finally{ if(mo) mo.takeRecords(); busy = false; }
  }
  function start(){
    mo = new MutationObserver(ms => {
      if(busy) return; busy = true;
      try{
        ms.forEach(m => {
          if(m.type==='characterData'){ textOrig.delete(m.target); doText(m.target); }
          else if(m.type==='attributes'){ const a = m.attributeName; const m2 = attrOrig.get(m.target); if(m2 && m2['t_'+a]===m.target.getAttribute(a)) return; if(m2) delete m2[a]; doEl(m.target); }
          else m.addedNodes.forEach(n => walk(n));
        });
      } finally { mo.takeRecords(); busy = false; }
    });
    mo.observe(document.body, {childList:true, subtree:true, characterData:true, attributes:true, attributeFilter:ATTRS});
    apply();
  }
  window.i18n = {
    LANGS, tr,
    get lang(){ return lang; },
    get tag(){ return (LANGS.find(l => l.id===lang)||LANGS[0]).tag; },
    get vozTag(){ return lang==='es' ? 'es-US' : (LANGS.find(l => l.id===lang)||LANGS[0]).tag; },
    set(l){ if(!LANGS.some(x => x.id===l) || l===lang) return; lang = l; try{ localStorage.setItem('rotas.lang', l); }catch(e){} apply(); }
  };
  window.tr = tr;
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
