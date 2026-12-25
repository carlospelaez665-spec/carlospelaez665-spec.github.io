// Contenido del sitio. Cada texto va en dos idiomas: [español, inglés].
// Para cambiar un título, una descripción o el orden de las fotos, este es el único archivo que hay que tocar.
//
//  grupo     a qué parte de la lista pertenece: uno de los GRUPOS
//  rendija   lo que se ve en la lista de trabajos: una foto o un loop, y a qué altura cortar (0 arriba, 100 abajo)
//  modulo    la pieza interactiva del proyecto
//  galeria   filas de fotos; cada fila comparte altura sin recortar nada
//  videos    [archivo, h u v, título, segundo desde el que rueda en silencio], a todo el ancho; van arriba, o con videosDespues al final (true) o tras la pieza ('pieza')
//  clips     videos horizontales en cuadrícula: [archivo, título]
//  reels     videos verticales en cuadrícula: [archivo, título]
//  corto     título breve para las tiras de la portada, cuando el largo no cabe
//  ficha     un dato más al lado del texto: [nombre, valor]
//  momentos  tiras cortas de un video; al tocarlas, el video de arriba salta a ese segundo
//  bloques   para los proyectos con muchas piezas: se dibujan en el orden en que están escritos aquí.
//            capitulo  título, frase y un enlace opcional a otro proyecto
//            tanda     una fila a todo el ancho, todas las piezas con la misma altura
//            riel      una fila que se corre al bajar la página; al: 1 va hacia la izquierda, -1 hacia la derecha
//            mosaico   cinco piezas cuadradas: la primera grande y cuatro pequeñas; lado: 'der' pone la grande a la derecha
//            cine      un video a todo el ancho
//            Dentro de cada bloque, 'carpeta/foto' es una foto y [archivo, título, proporción] es un video.

// Los grupos de la lista son los mismos de la carpeta Archivo: el orden de aquí es el orden de la página.
// Cada uno tiene su enlace, por ejemplo #modelaje, que abre la lista ya filtrada.
const GRUPOS = [
  { id: 'marcas', nombre: ['Marcas', 'Brands'], linea: ['Campañas y contenido para belleza, gastronomía y vivienda.', 'Campaigns and content for beauty, food and housing.'] },
  { id: 'aftermovies', nombre: ['Aftermovies', 'Aftermovies'], linea: ['Noches que valía la pena volver a ver.', 'Nights worth watching again.'] },
  { id: 'modelaje', nombre: ['Modelaje', 'Modeling'], linea: ['Retrato y moda, del estudio a la intervención digital.', 'Portrait and fashion, from the studio to digital intervention.'] },
  { id: 'escolar', nombre: ['Escolar', 'School'], linea: ['Retratos de grado y eventos de colegio.', 'Graduation portraits and school events.'] },
  { id: 'documental', nombre: ['Documental', 'Documentary'], linea: ['La gente como la encontré, en la obra, en el metro y frente a un micrófono.', 'People as I found them, on site, on the metro and at a microphone.'] },
  { id: 'piezas-creativas', nombre: ['Piezas creativas', 'Creative pieces'], linea: ['Ideas propias, experimentos y ejercicios de animación.', 'My own ideas, experiments and animation exercises.'] }
];

const PROYECTOS = [
  {
    id: 'bembe', grupo: 'marcas', titulo: ['Bembé', 'Bembé'], tipo: ['video'], fecha: ['Agosto de 2026', 'August 2026'],
    linea: ['Salsa en vinilo, cocina típica y una bandeja que se arma sola.', 'Salsa on vinyl, traditional food and a platter that builds itself.'],
    texto: ['Bembé es el son del barrio: música, cocina típica y noches de coleccionistas. Los videos muestran el lugar con su propia gente, desde la cocina hasta los vinilos. La bandeja paisa va partida por la mitad: a la derecha ya está servida y a la izquierda la van armando.',
      'Bembé is el son del barrio, the sound of the neighborhood: music, traditional food and collectors’ nights. The videos show the place through its own people, from the kitchen to the records. The bandeja paisa is split down the middle: on the right it is already served, on the left it is being put together.'],
    hice: ['Dirección creativa y video', 'Creative direction and video'],
    fondo: '#b81f2d', tinta: '#fff',
    rendija: { loop: 'bembe', y: 46 },
    modulo: 'sesion', pasos: { carpeta: 'plato', n: 29, pausa: 1.8 }, rango: ['Avance de la bandeja', 'Platter progress'],
    ayuda: ['Mueve el cursor de izquierda a derecha y sirve la bandeja.', 'Move the cursor from left to right and serve the platter.'],
    ayudaTactil: ['Desliza el dedo de izquierda a derecha y sirve la bandeja.', 'Slide your finger from left to right and serve the platter.'],
    clips: [['bembe-importante', ['Lo más importante', 'What matters most']], ['bembe-noche', ['Noches de coleccionistas', 'Collectors’ nights']], ['bembe-local', ['El local', 'The place']], ['bembe-posta', ['La posta cartagenera', 'The posta cartagenera']]],
    reels: [['bembe-plato', ['La bandeja', 'The platter']], ['bembe-tabla', ['¿Qué se cayó?', 'What fell?']], ['bembe-carta', ['La carta', 'The menu']]],
    videos: [['detras', 'h', ['Detrás de cámaras', 'Behind the scenes']]], videosDespues: true
  },
  {
    id: 'buena-vista', grupo: 'marcas', titulo: ['Buena Vista', 'Buena Vista'], tipo: ['diseno', 'video'], fecha: ['2026', '2026'],
    linea: ['Una casa que pasa por la carretera, el mar y el desierto antes de llegar a su sitio.', 'A house that goes by the road, the sea and the desert before it reaches its place.'],
    texto: ['Buena Vista es el proyecto campestre de HYP Constructora en San Pedro de los Milagros. Lideré el mercadeo, de la estrategia a las piezas. Como las casas se venden antes de existir, una línea punteada, la misma de los planos, las va dibujando de una pieza a la otra.',
      'Buena Vista is HYP Constructora’s country housing project in San Pedro de los Milagros. I led its marketing, from strategy to the finished pieces. The houses are sold before they exist, so a dashed line, the same one floor plans use, keeps drawing them from one piece to the next.'],
    hice: ['Mercadeo, dirección creativa, diseño y video', 'Marketing, creative direction, design and video'], ficha: [['Cliente', 'Client'], ['HYP Constructora', 'HYP Constructora']],
    fondo: '#12291d', tinta: '#eef4ec',
    rendija: { loop: 'buenavista', y: 50 },
    modulo: 'lugares', lugares: [['bv-carretera', ['La casa en una carretera', 'The house on a road']], ['bv-acantilado', ['La casa en un acantilado', 'The house on a cliff']], ['bv-mar', ['La casa bajo el mar', 'The house under the sea']], ['bv-desierto', ['La casa en el desierto', 'The house in the desert']], ['bv-sanpedro', ['La casa en Buena Vista', 'The house in Buena Vista']]],
    ayuda: ['Pasa el cursor y cambia la casa de lugar.', 'Move the cursor and the house changes places.'],
    ayudaTactil: ['Toca o desliza y cambia la casa de lugar.', 'Tap or swipe and the house changes places.'],
    bloques: [
      { t: 'capitulo', titulo: ['La obra', 'The site'], texto: ['Antes del render está la gente. Aquí la línea marca un sombrero, una viga y un balde.', 'Before the render there are people. Here the line follows a hat, a beam and a bucket.'] },
      { t: 'mosaico', de: ['bv/obra1', 'bv/obra2', 'bv/obra3', 'bv/obra4', 'bv/obra5'] },
      { t: 'tanda', de: [['bv-obra', ['Así va la obra', 'How the site is going'], 16 / 9], ['buenavista-ruta', ['El camino a San Pedro', 'The road to San Pedro'], 16 / 9]] },
      { t: 'capitulo', titulo: ['La casa', 'The house'], texto: ['Después sigue el techo, el mesón y el lindero de los lotes.', 'Then it follows the roof, the counter and the edge of the lots.'] },
      { t: 'riel', al: 1, de: ['bv/pensados', 'bv/metodo', 'bv/lugar', 'bv/paz', 'bv/porque', 'bv/seguridad', 'bv/calma'] },
      { t: 'riel', al: -1, de: ['bv/proposito', 'bv/planos', 'bv/santuario', 'bv/luz', 'bv/cincuenta', 'bv/respira', 'bv/esencial'] },
      { t: 'tanda', de: ['bv/ojo', 'bv/descanso', 'bv/naturaleza'] },
      { t: 'capitulo', titulo: ['El equipo', 'The team'], texto: ['Cinco personas de HYP frente a las mismas preguntas.', 'Five people from HYP facing the same questions.'] },
      { t: 'cine', de: [['bv-equipo', 'h', ['El equipo', 'The team']]] },
      { t: 'tanda', de: [['buenavista-plano', ['Camínalo', 'Walk through it']], ['buenavista-casas', ['Últimas casas', 'Last houses']], ['buenavista-fotos', ['Yo solo tomo fotos', 'I only take photos']], ['bv-ideal', ['Tu casa ideal', 'Your ideal house']]] }
    ]
  },
  {
    id: 'alizz', grupo: 'marcas', titulo: ['Alízz', 'Alízz'], tipo: ['video', 'diseno'], fecha: ['2026', '2026'],
    linea: ['Del estudio al monte: la campaña Raíces y todo lo que creció alrededor.', 'From the studio to the woods: the Raíces campaign and everything that grew around it.'],
    texto: ['Alízz Professional hace herramientas y cuidado para el pelo. En la campaña Raíces el producto sale del estudio y vuelve a la tierra, con un video, una serie de imágenes con IA y sus historias. Alrededor fueron creciendo láminas, animaciones de producto y un comercial, todo con la misma voz: una línea liviana y otra bien pesada.',
      'Alízz Professional makes hair tools and hair care. In the Raíces campaign the product leaves the studio and goes back to the soil, with a film, a series of AI images and its stories. Around it grew posts, product animations and a commercial, all in the same voice: one light line and one heavy line.'],
    hice: ['Diseño, video, edición e imagen con IA', 'Design, video, editing and AI imagery'], ficha: [['Cliente', 'Client'], ['Alízz Professional', 'Alízz Professional']],
    fondo: '#d5d2d1', tinta: '#0c0b0c',
    rendija: { loop: 'alizz', y: 46 },
    bloques: [
      { t: 'tanda', junta: true, de: [['raices', ['Raíces, el video', 'Raíces, the film']], 'raices/afro'] },
      { t: 'capitulo', titulo: ['Raíces', 'Raíces'], texto: ['Cada herramienta tiene su propio paisaje: musgo, lavanda, piedra y agua.', 'Each tool has a landscape of its own: moss, lavender, stone and water.'], enlace: ['raices', ['Ver las fotos de la campaña', 'See the campaign photos']] },
      { t: 'tanda', de: [['alizz-bosque-cepillo', ['Cepillo, en el monte', 'Brush, in the woods']], ['alizz-bosque-plancha', ['Plancha, en el monte', 'Flat iron, in the woods']], ['alizz-bosque-secador', ['Secador, en el monte', 'Dryer, in the woods']], ['alizz-bosque-pinza', ['Pinza, en el monte', 'Curling iron, in the woods']], ['alizz-bosque-plex', ['Ampolla, en el monte', 'Ampoule, in the woods']]] },
      { t: 'riel', al: -1, de: ['alizz/r-secador', 'alizz/r-plancha', 'alizz/r-plex', 'alizz/r-pinza', 'alizz/r-cepillo', 'alizz/r-secador2', 'alizz/r-plancha2', 'alizz/r-pinza2'] },
      { t: 'capitulo', titulo: ['Reparar', 'Repair'], texto: ['Para la ampolla Plex el daño se muestra de frente, y la foto sigue de una lámina a la otra.', 'For the Plex ampoule the damage is shown up front, and the photo carries on from one slide to the next.'] },
      { t: 'riel', al: 1, junta: true, de: ['alizz/m1', 'alizz/m2', 'alizz/m3', 'alizz/m4'] },
      { t: 'tanda', de: ['alizz/p1', 'alizz/p2', 'alizz/p3'] },
      { t: 'capitulo', titulo: ['Querer el pelo', 'Loving your hair'], texto: ['Láminas e historias de San Valentín y del mes de la mujer que hablan de amor propio desde el pelo.', 'Posts and stories for Valentine’s and women’s month that talk about self-love through hair.'] },
      { t: 'mosaico', lado: 'der', de: ['alizz/a4', 'alizz/a1', 'alizz/a2', 'alizz/a3', 'alizz/a5'] },
      { t: 'tanda', de: [['alizz-friccion', ['En una relación, la fricción sobra', 'In a relationship, friction is not needed'], 1], 'alizz/f1', 'alizz/f2'] },
      { t: 'riel', al: -1, de: ['alizz/h-elegancia', 'alizz/h-volumen', 'alizz/h-honestas', 'alizz/h-tecnologia', 'alizz/h-mujer', 'alizz/h-catorce', 'alizz/h-presencia', 'alizz/h-spoiler'] },
      { t: 'capitulo', titulo: ['Producto', 'Product'], texto: ['Cada video arranca pegado al material y se aleja hasta mostrar la herramienta completa.', 'Each video starts right up against the material and pulls back until the whole tool is in view.'] },
      { t: 'tanda', de: [['alizz-blanco-secador', ['Secador', 'Dryer']], ['alizz-blanco-cepillo', ['Cepillo', 'Brush']], ['alizz-blanco-plancha', ['Plancha', 'Flat iron']], ['alizz-blanco-pinza', ['Pinza', 'Curling iron']], ['alizz-blanco-plex', ['Ampolla', 'Ampoule']]] },
      { t: 'capitulo', titulo: ['Con voz propia', 'In their own voice'], texto: ['Un secador y un cepillo que se presentan solos, la línea completa y el comercial de un regalo.', 'A dryer and a brush that introduce themselves, the full line and the commercial about a gift.'] },
      { t: 'tanda', de: [['alizz-habla-secador', ['Habla el secador', 'The dryer speaks']], ['alizz-habla-cepillo', ['Habla el cepillo', 'The brush speaks']], ['alizz-linea', ['La línea completa', 'The full line']], ['alizz', ['El comercial', 'The commercial']]] }
    ]
  },
  {
    id: 'society-frapp', grupo: 'marcas', titulo: ['Society Frapp', 'Society Frapp'], tipo: ['video', 'foto'], fecha: ['Noviembre de 2026', 'November 2026'],
    linea: ['Un barrio pintado de morado antes de abrir la puerta.', 'A neighborhood painted purple before the door opened.'],
    texto: ['Campaña de apertura para Society Frapp en Cabañas, Bello. La intriga empezó en la calle, con stickers y volantes. Después llegaron los comerciales, las fotos y la invitación, y el 13 de noviembre de 2026 se abrió la puerta.',
      'Opening campaign for Society Frapp in Cabañas, Bello. The teaser started on the street, with stickers and flyers. Then came the commercials, the photos and the invitation, and on 13 November 2026 the door opened.'],
    hice: ['Dirección creativa, video y foto', 'Creative direction, video and photo'],
    fondo: '#21083f', tinta: '#f4e3ff',
    rendija: { loop: 'society', y: 22 },
    bloques: [
      { t: 'tanda', junta: true, de: ['society/1', ['society-labios', ['Labios', 'Lips']], 'society/2', ['society-carro', ['La llamada', 'The call']], 'society/3'] },
      { t: 'tanda', junta: true, de: [['society-stickers', ['Stickers', 'Stickers']], ['society-folletos', ['Volantes', 'Flyers']], ['society-invitacion', ['La invitación', 'The invitation']], ['society-after', ['La inauguración', 'Opening night']]] }
    ]
  },
  {
    id: 'lumbre', grupo: 'marcas', titulo: ['Lumbre', 'Lumbre'], tipo: ['video'], fecha: ['Octubre de 2026', 'October 2026'],
    linea: ['Carne a fuego lento, video a toda velocidad.', 'Slow-cooked meat, fast-cut video.'],
    texto: ['Reels para Lumbre, una marca de carnes a fuego lento. La receta es paciente y la edición no: cortes rápidos, voz encima y palabras que entran justo cuando se dicen, para que el mensaje se entienda hasta sin sonido.',
      'Reels for Lumbre, a brand of slow-cooked meats. The recipe is patient and the edit is not: fast cuts, voice on top and words that come in exactly as they are said, so the message lands even with the sound off.'],
    hice: ['Video, edición y texto en movimiento', 'Video, editing and moving type'],
    fondo: '#0f58a6', tinta: '#fff',
    rendija: { loop: 'lumbre', y: 24 },
    reels: [['lumbre-3', ['El combo', 'The combo']], ['lumbre-1', ['A fuego lento', 'Slow fire']], ['lumbre-2', ['La cadena de frío', 'The cold chain']], ['lumbre-5', ['Finca y paseo', 'Weekend trip']]]
  },
  {
    id: 'r0tto', grupo: 'aftermovies', titulo: ['r0tto', 'r0tto'], tipo: ['foto', 'video'], fecha: ['Mayo de 2026', 'May 2026'],
    linea: ['Una fiesta a oscuras, de 7:46 de la noche a 2:16 de la mañana.', 'A party in the dark, from 7:46 p.m. to 2:16 a.m.'],
    texto: ['Fotos y video de r0tto, la noche del 22 de mayo de 2026. Casi no había luz, así que dejé que el negro mandara y que la gente apareciera por pedazos: un abanico, un hombro, una sonrisa.',
      'Photos and video of r0tto, the night of 22 May 2026. There was almost no light, so I let black take over and people show up in pieces: a fan, a shoulder, a smile.'],
    hice: ['Fotografía, revelado y video', 'Photography, post-production and video'],
    fondo: '#000', tinta: '#e9e9e9',
    rendija: { foto: 'rotto/03646', y: 33, mas: [['rotto/03640', 30], ['rotto/03535', 14], ['rotto/03745', 34], ['rotto/03768', 40], ['rotto/03606', 38]], ritmo: 560 },
    modulo: 'flash',
    ayuda: ['Abre una foto y se dispara el flash.', 'Open a photo and the flash goes off.'],
    galeria: [['rotto/03646', 'rotto/03640', 'rotto/03606'], ['rotto/03521', 'rotto/03535'], ['rotto/03745', 'rotto/03575', 'rotto/03674'], ['rotto/03721', 'rotto/03729'], ['rotto/03757', 'rotto/03768'], ['rotto/03595', 'rotto/03515', 'rotto/03564']],
    videos: [['rotto', 'h', ['El video de esa noche', 'That night on video'], 13.9]], videosDespues: true
  },
  {
    id: 'la-gran-estrofa', grupo: 'aftermovies', titulo: ['La Gran Estrofa', 'La Gran Estrofa'], tipo: ['video'], fecha: ['Mayo de 2026', 'May 2026'],
    linea: ['Magenta, verde y ámbar: un concierto contado por su luz.', 'Magenta, green and amber: a concert told through its light.'],
    texto: ['La Gran Estrofa en la Feria Popular Días del Libro, en Medellín. Lo grabé en log para conservar todo el rango de las luces de tarima, y en la corrección de color llevé cada plano a un tono dominante. Más abajo se puede comparar el registro en log con la versión final.',
      'La Gran Estrofa at the Feria Popular Días del Libro, a book fair in Medellín. I shot it in log to keep the full range of the stage lights, and in the grade I took each shot to one dominant tone. Further down you can compare the log footage with the final version.'],
    hice: ['Grabación, edición y corrección de color', 'Filming, editing and color grading'],
    fondo: '#dbe7cf', tinta: '#10140b',
    rendija: { loop: 'estrofa', y: 38 },
    videos: [['estrofa', 'h', ['Versión final', 'Final cut'], 7.7]],
    modulo: 'revelado', despues: true,
    galeria: [['cuadros/estrofa-1'], ['cuadros/estrofa-2', 'cuadros/estrofa-3'], ['cuadros/estrofa-4'], ['cuadros/estrofa-5', 'cuadros/estrofa-6']]
  },
  {
    id: 'burgos', grupo: 'aftermovies', titulo: ['Burgos', 'Burgos'], tipo: ['video', 'foto'], fecha: ['Marzo y abril de 2026', 'March and April 2026'],
    linea: ['Del carro a la cabina: una noche entera en medio minuto.', 'From the car to the booth: a whole night in half a minute.'],
    texto: ['Aftermovie y fotos para el DJ Burgos. El video lo acompaña desde el carro hasta la cabina, primero con el lugar vacío y después con la pista llena. Las fotos van con flash directo: la luz pega en lo que está cerca y el resto se va a negro.',
      'Aftermovie and photos for DJ Burgos. The video rides with him from the car to the booth, first with the venue empty and then with the floor full. The photos use direct flash: the light hits whatever is close and the rest falls into black.'],
    hice: ['Video y fotografía', 'Video and photography'],
    fondo: '#5a0712', tinta: '#ffdfe0',
    rendija: { loop: 'burgos', y: 42 },
    videos: [['burgos', 'h', ['Burgos', 'Burgos'], 5.2]],
    modulo: 'flash',
    ayuda: ['Abre una foto y se dispara el flash.', 'Open a photo and the flash goes off.'],
    galeria: [['burgos/2466'], ['flash/3291', 'burgos/00824'], ['burgos/2398', 'burgos/2791'], ['flash/3196'], ['flash/3116', 'flash/3093']]
  },
  {
    id: 'los-22', grupo: 'aftermovies', titulo: ['Los 22', 'Turning 22'], tipo: ['video'], fecha: ['Agosto de 2026', 'August 2026'],
    linea: ['Un cumpleaños contado con dos cámaras, una vieja y una nueva.', 'A birthday told with two cameras, an old one and a new one.'],
    texto: ['Aftermovie de un cumpleaños con show, vestuario, coreografía y piscina. La videocámara vieja se queda con los ensayos y los chistes, la nueva con el escenario. Juntas hacen que la fiesta se vea como un recuerdo desde el primer día.',
      'Aftermovie of a birthday with a show, costumes, choreography and a pool. The old camcorder gets the rehearsals and the jokes, the new one gets the stage. Together they make the party look like a memory from day one.'],
    hice: ['Video y edición', 'Video and editing'],
    fondo: '#39c5bf', tinta: '#00110f',
    rendija: { loop: 'cumple', y: 44 },
    videos: [['cumple', 'h', ['Los 22', 'Turning 22'], 17.6]]
  },
  {
    id: 'raices', grupo: 'modelaje', titulo: ['Raíces', 'Raíces'], tipo: ['foto', 'video'], fecha: ['2026', '2026'],
    linea: ['El pelo como protagonista, del afro a los rizos, con el secador en la mano.', 'Hair in the lead role, from afro to curls, dryer in hand.'],
    texto: ['Sesión de estudio de la campaña Raíces, para Alízz Professional. En los retratos en blanco y negro el pelo ocupa casi todo el cuadro y la herramienta entra como un accesorio. El color aparece dos veces: con la vaquera y su silla de montar, y en el video, junto a una mesa de frutas.',
      'Studio session for the Raíces campaign, for Alízz Professional. In the black and white portraits hair takes up almost the whole frame and the tool comes in as an accessory. Color shows up twice: with the cowgirl and her saddle, and in the film, next to a table of fruit.'],
    hice: ['Fotografía y video', 'Photography and video'], ficha: [['Cliente', 'Client'], ['Alízz Professional', 'Alízz Professional']],
    fondo: '#c07f36', tinta: '#120a02',
    rendija: { foto: 'raices/afro', y: 36, mas: [['raices/perfil', 38], ['raices/rizo', 20], ['raices/silla', 29]], ritmo: 760 },
    bloques: [
      { t: 'tanda', junta: true, de: ['raices/silla', ['raices', ['Raíces, el video', 'Raíces, the film']], 'raices/rizo'] },
      { t: 'tanda', junta: true, de: ['raices/perfil'] },
      { t: 'tanda', junta: true, de: ['raices/afro'] }
    ]
  },
  {
    id: 'cadenas', grupo: 'modelaje', titulo: ['Cadenas', 'Chains'], tipo: ['foto'], fecha: ['Mayo de 2026', 'May 2026'],
    linea: ['Metal y piel, entre una luz roja y una fría.', 'Metal and skin, between a red light and a cold one.'],
    texto: ['Retratos en estudio donde la cadena pesa tanto como la persona. El fondo se va a negro y solo queda lo que la luz alcanza a tocar: un ojo, una mano, un eslabón.',
      'Studio portraits where the chain weighs as much as the person. The background falls into black and all that stays is what the light manages to touch: an eye, a hand, a link.'],
    hice: ['Fotografía y revelado', 'Photography and post-production'],
    fondo: '#000', tinta: '#fff',
    rendija: { foto: 'cadenas/abiertos', y: 58, mas: [['cadenas/02224', 47], ['cadenas/02163', 47], ['cadenas/02172', 44], ['cadenas/02179', 33]], ritmo: 620 },
    galeria: [['cadenas/02172'], ['cadenas/02163', 'cadenas/02224', 'cadenas/02179'], ['cadenas/02160', 'cadenas/02173', 'cadenas/02201'], ['cadenas/abiertos'], ['cadenas/02209', 'cadenas/02221', 'cadenas/02185'], ['cadenas/02182']]
  },
  {
    id: 'ballroom', grupo: 'modelaje', titulo: ['Ballroom', 'Ballroom'], tipo: ['video'], fecha: ['Agosto de 2026', 'August 2026'],
    linea: ['Una noche en blanco y negro con un solo color encendido a la vez.', 'A night in black and white with one color lit at a time.'],
    texto: ['Fashion film de una noche de ballroom en OTA Medallo, en la Casa de la Música. Todo corre en blanco y negro hasta que algo pide color: un vestido rosado, un pañuelo azul, el cielo. Abre con seis miradas cortadas en tiras, y de ahí salió la portada de este sitio.',
      'Fashion film of a ballroom night at OTA Medallo, in Casa de la Música. Everything runs in black and white until something asks for color: a pink dress, a blue scarf, the sky. It opens with six pairs of eyes cut into strips, and that is where the cover of this site comes from.'],
    hice: ['Grabación, edición y color', 'Filming, editing and color'],
    fondo: '#eda3dd', tinta: '#12000d',
    rendija: { loop: 'ballroom', y: 42 },
    videos: [['ballroom', 'h', ['Fashion film', 'Fashion film'], 14.1]],
    galeria: [['cuadros/ballroom-1', 'cuadros/ballroom-2'], ['cuadros/ballroom-3'], ['cuadros/ballroom-4', 'cuadros/ballroom-5']]
  },
  {
    id: 'espectro', grupo: 'modelaje', titulo: ['Espectro', 'Spectrum'], tipo: ['foto', 'diseno'], fecha: ['Abril de 2026', 'April 2026'],
    linea: ['Retratos con los píxeles estirados, como tinta fresca.', 'Portraits with stretched pixels, like fresh ink.'],
    texto: ['Cinco retratos en magenta, cian y negro trabajados con estiramiento de píxeles. La mirada se queda quieta y todo lo demás se corre hacia los lados hasta volverse luz.',
      'Five portraits in magenta, cyan and black, worked with pixel stretching. The eyes stay still and everything else slides sideways until it turns into light.'],
    hice: ['Retrato y manipulación digital', 'Portrait and digital manipulation'],
    fondo: '#a9fbff', tinta: '#000',
    rendija: { foto: 'arrastre/5', y: 49, mas: [['arrastre/7', 62], ['arrastre/6', 54], ['arrastre/3', 42], ['arrastre/8', 42]] },
    modulo: 'dedo', pieza: 'arrastre/5',
    ayuda: ['Arrastra el cursor sobre la cara.', 'Drag the cursor across the face.'],
    ayudaTactil: ['Arrastra el dedo sobre la cara.', 'Drag your finger across the face.'],
    galeria: [['arrastre/7'], ['arrastre/3', 'arrastre/8', 'arrastre/6']]
  },
  {
    id: 'semitono', grupo: 'modelaje', titulo: ['Semitono', 'Halftone'], tipo: ['diseno', 'video'], fecha: ['Septiembre de 2026', 'September 2026'],
    linea: ['Retratos llevados al punto de imprenta.', 'Portraits taken down to the printed dot.'],
    texto: ['El semitono convierte una foto en puntos, como en el papel periódico. Con esa trama armé dos portadas a punta de recortes, duotonos en azul y rojo, tiras de contacto y códigos de barras, y un video corto con el mismo modelo.',
      'Halftone turns a photo into dots, the way newsprint does. I used that screen to build two covers out of cut-outs, blue and red duotones, contact strips and barcodes, plus a short film of the same model.'],
    hice: ['Diseño, collage y video', 'Design, collage and video'], ficha: [['Modelo', 'Model'], ['Cxancy', 'Cxancy']],
    fondo: '#2c7d72', tinta: '#fff',
    rendija: { loop: 'cxancy', y: 14 },
    galeria: [['cxancy/1', 'cxancy/2']],
    videos: [['cxancy', 'h', ['El video', 'The video'], 0]], videosDespues: true,
    modulo: 'trama', despues: true,
    ayuda: ['Mueve el cursor de lado a lado y cambia el tamaño del punto.', 'Move the cursor from side to side and change the size of the dot.'],
    ayudaTactil: ['Desliza el dedo de lado a lado y cambia el tamaño del punto.', 'Slide your finger from side to side and change the size of the dot.']
  },
  {
    id: 'encaje-y-denim', grupo: 'modelaje', titulo: ['Encaje y denim', 'Lace and denim'], tipo: ['foto', 'video'], fecha: ['12 de septiembre de 2026', '12 September 2026'],
    linea: ['Un reel que parece improvisado y la sesión de fotos que esconde.', 'A reel that looks improvised and the photo session it hides.'],
    texto: ['El reel empieza como cualquier video de celular: ella habla, alguien se atraviesa con una cámara y la cosa termina en persecución. Después aparecen las fotos y se entiende todo. Son retratos al aire libre, oscuros y fríos, para que resalten el encaje, el denim y el metal.',
      'The reel starts like any phone video: she talks, someone with a camera gets in the way and it all ends in a chase. Then the photos appear and everything makes sense. They are outdoor portraits, dark and cool, so the lace, the denim and the metal stand out.'],
    hice: ['Fotografía, revelado y edición', 'Photography, post-production and editing'],
    fondo: '#d98a90', tinta: '#120305',
    rendija: { foto: 'man/05207', y: 27, mas: [['man/05209', 29], ['man/05224', 14], ['man/05198', 14], ['man/05229', 22], ['man/05194', 24]], ritmo: 480 },
    bloques: [
      { t: 'tanda', junta: true, de: [['man', ['El reel', 'The reel']], 'man/05207', 'man/05209', 'man/05198'] },
      { t: 'tanda', junta: true, de: ['man/05194', 'man/05229', 'man/05224', 'man/05236', 'man/05239'] }
    ]
  },
  {
    id: 'once', grupo: 'escolar', titulo: ['Once', 'Once'], tipo: ['foto'], fecha: ['16 de octubre de 2026', '16 October 2026'],
    linea: ['Una promoción de grado once, cada una con uniforme y con algo suyo.', 'A graduating class, each one in uniform and with something of her own.'],
    texto: ['Una promoción de grado once. Cada una sale dos veces, primero sola, de uniforme, y después con algo suyo: un rottweiler, un balón, un trombón, unos vinilos. El fondo y la luz son iguales para todas; la diferencia la ponen ellas.',
      'A graduating class. Each of them appears twice, first alone, in uniform, and then with something of her own: a Rottweiler, a ball, a trombone, some records. The background and the light are the same for everyone; they make the difference.'],
    hice: ['Fotografía y revelado', 'Photography and post-production'],
    fondo: '#141d3a', tinta: '#f3f1ee',
    rendija: { foto: 'once/1b', y: 24.5, mas: [['once/2a', 21], ['once/4b', 16], ['once/3b', 27], ['once/6b', 23], ['once/7a', 21]] },
    modulo: 'formacion',
    formacion: [
      ['once/1a', 0.498, 0.267, 'once/1b', 0.398, 0.249, ['un rottweiler', 'a Rottweiler']],
      ['once/2a', 0.502, 0.23, 'once/2b', 0.52, 0.218, ['un balón de voleibol', 'a volleyball']],
      ['once/3a', 0.506, 0.217, 'once/3b', 0.64, 0.266, ['un cachorro', 'a puppy']],
      ['once/4a', 0.657, 0.236, 'once/4b', 0.473, 0.162, ['un trombón', 'a trombone']],
      ['once/5a', 0.493, 0.291, 'once/5b', 0.735, 0.323, ['un espejo y una brocha', 'a mirror and a brush']],
      ['once/6a', 0.513, 0.209, 'once/6b', 0.496, 0.233, ['cuatro vinilos', 'four records']],
      ['once/7a', 0.521, 0.23, 'once/7b', 0.641, 0.339, ['un carro de Fórmula 1', 'a Formula 1 car']],
      ['once/8a', 0.481, 0.246, 'once/8b', 0.518, 0.239, ['una corona', 'a tiara']]
    ],
    ayuda: ['Pasa el cursor por la fila y mira con qué posó cada una.', 'Move along the line and see what each one posed with.'],
    ayudaTactil: ['Toca a cada una y mira con qué posó.', 'Tap each one to see what she posed with.'],
    galeria: [['once/m1', 'once/m2', 'once/m3', 'once/m4']]
  },
  {
    id: 'dia-del-ingles', grupo: 'escolar', titulo: ['Día del inglés', 'English Day'], tipo: ['video'], fecha: ['Noviembre de 2026', 'November 2026'],
    linea: ['De la fila en la puerta al último aplauso, en un minuto.', 'From the line at the door to the last round of applause, in one minute.'],
    texto: ['Aftermovie del Día del Inglés de un colegio de Medellín. Empieza afuera, entre impermeables, gorras y pompones, y entra al teatro cuando se abre la puerta. Los planos aparecen como ventanas, uno encima de otro, para que quepan todos: los grupos en tarima, la rectora y las familias.',
      'Aftermovie of English Day at a school in Medellín. It starts outside, among raincoats, caps and pom-poms, and steps into the theater when the door opens. The shots appear as windows, one on top of another, so that everyone fits: the groups on stage, the principal and the families.'],
    hice: ['Video y edición', 'Video and editing'],
    fondo: '#f2f0ea', tinta: '#a90f1b',
    rendija: { loop: 'ingles', y: 42 },
    videos: [['ingles', 'h', ['Día del inglés', 'English Day'], 17.1]]
  },
  {
    id: 'en-obra', grupo: 'documental', titulo: ['En obra', 'On site'], tipo: ['foto'], fecha: ['Mayo de 2026', 'May 2026'],
    linea: ['Veintidós minutos con la gente que levanta un edificio.', 'Twenty-two minutes with the people putting up a building.'],
    texto: ['Viernes 8 de mayo de 2026, de 10:17 a 10:39 de la mañana. Cascos numerados, varillas, concreto y las montañas detrás. El revelado en duotono junta el cielo con el cemento y deja toda la atención en la gente. El color original sigue ahí: la franja que cruza cada foto lo deja ver.',
      'Friday 8 May 2026, from 10:17 to 10:39 a.m. Numbered helmets, rebar, concrete and the mountains behind. The duotone ties the sky to the cement and leaves all the attention on the people. The original color is still there: the band crossing each photo lets it through.'],
    hice: ['Fotografía y revelado', 'Photography and post-production'],
    fondo: '#b7c6bd', tinta: '#0a1211',
    rendija: { foto: 'obra/02748', y: 50, mas: [['obra/02791', 34], ['obra/02794', 48], ['obra/02806', 34], ['obra/02785', 30], ['obra/02822', 40]] },
    modulo: 'franja',
    galeria: [['obra/02748'], ['obra/02791', 'obra/02785'], ['obra/02806'], ['obra/02794', 'obra/02822'], ['obra/02761', 'obra/02782'], ['obra/02755'], ['obra/02753', 'obra/02769'], ['obra/02812', 'obra/02789']]
  },
  {
    id: 'doble-exposicion', grupo: 'documental', titulo: ['Doble exposición', 'Double exposure'], tipo: ['foto'], fecha: ['Abril de 2026', 'April 2026'],
    linea: ['Dos momentos del mismo viaje en metro, en una sola foto.', 'Two moments of the same metro ride in a single photo.'],
    texto: ['Seis dobles exposiciones hechas dentro del metro de Medellín. Cada una junta dos instantes del mismo trayecto: una cara aparece sobre un hombro, una mano cruza una ventana y nadie se da cuenta.',
      'Six double exposures made inside the Medellín metro. Each one joins two instants of the same ride: a face shows up on a shoulder, a hand crosses a window and nobody notices.'],
    hice: ['Fotografía', 'Photography'],
    fondo: '#17150d', tinta: '#f3ead0',
    rendija: { foto: 'metro/01837', y: 48, mas: [['metro/01828', 50], ['metro/01867', 36], ['metro/02048', 34], ['metro/01863', 34]], ritmo: 900 },
    modulo: 'vagon',
    ayuda: ['Baja despacio: cada foto se queda un momento encima de la siguiente.', 'Scroll slowly: each photo lingers for a moment over the next.'],
    galeria: [['metro/01837', 'metro/01828', 'metro/01867'], ['metro/01863', 'metro/02048', 'metro/02077']]
  },
  {
    id: 'alvaro-uribe-velez', grupo: 'documental', titulo: ['Álvaro Uribe Vélez', 'Álvaro Uribe Vélez'], tipo: ['foto'], fecha: ['27 de septiembre de 2026', '27 September 2026'],
    linea: ['Retrato del expresidente de Colombia, en la pausa entre dos frases.', 'Portrait of the former president of Colombia, in the pause between two sentences.'],
    texto: ['Presidente de Colombia entre 2002 y 2010, retratado en blanco y negro con el micrófono en la mano. El fondo se va casi a negro para que la luz se quede en los ojos y en las gafas.',
      'President of Colombia from 2002 to 2010, photographed in black and white with the microphone in hand. The background drops almost to black so the light stays on the eyes and the glasses.'],
    hice: ['Fotografía y revelado', 'Photography and post-production'],
    fondo: '#c4c4c4', tinta: '#000',
    rendija: { foto: 'retrato/05416', y: 40 },
    galeria: [['retrato/05416']]
  },
  {
    id: 'bacalao-beer', grupo: 'piezas-creativas', titulo: ['Bacalao Beer', 'Bacalao Beer'], tipo: ['video'], fecha: ['Diciembre de 2026', 'December 2026'],
    linea: ['Un reel para quien siempre pide la misma cerveza.', 'A reel for anyone who always orders the same beer.'],
    texto: ['Bacalao Beer Project es un bar de cerveza artesanal en Envigado y El Poblado. El reel le habla al que siempre pide lo mismo: no lo juzga, le cambia la botella en la mano y lo invita a descubrir qué tipo de cervecero es.',
      'Bacalao Beer Project is a craft beer bar in Envigado and El Poblado. The reel speaks to the person who always orders the same thing: it doesn’t judge, it swaps the bottle in their hand and invites them to find out what kind of beer drinker they are.'],
    hice: ['Video, edición y animación de texto', 'Video, editing and type animation'], ficha: [['Contexto', 'Context'], ['Proyecto universitario', 'University project']],
    fondo: '#f29a1c', tinta: '#1a0b00',
    rendija: { loop: 'bacalao', y: 50 },
    modulo: 'cervezas', cervezas: [['apa', ['American', 'Pale Ale'], '#86ad3c', '#0f1d05'], ['ipa', ['India', 'Pale Ale'], '#f29a1c', '#1a0b00'], ['brown', ['Brown', 'Ale'], '#3a1411', '#f6dcc0'], ['blonde', ['Blonde', 'Ale'], '#f4d64e', '#2c2000'], ['amber', ['Amber', 'Ale'], '#c23f26', '#ffe6d2']],
    ayuda: ['Mueve el cursor y cambia de cerveza.', 'Move the cursor and switch beers.'],
    ayudaTactil: ['Desliza el dedo y cambia de cerveza.', 'Slide your finger and switch beers.'],
    reels: [['bacalao', ['Pedí distinto', 'Order something else']]]
  },
  {
    id: 'la-ciudad-se-repite', grupo: 'piezas-creativas', titulo: ['La ciudad se repite', 'The city on repeat'], tipo: ['video'],
    linea: ['Edificios, murales y avisos que se copian a sí mismos.', 'Buildings, murals and signs that copy themselves.'],
    texto: ['Planos fijos de la ciudad con una sola regla: algo adentro se repite. Una torre no para de subir, un mural se desfasa y un aviso se multiplica hasta salirse del cuadro. La calle de siempre termina convertida en patrón.',
      'Still shots of the city with a single rule: something inside repeats. A tower keeps climbing, a mural falls out of step and a sign multiplies until it leaves the frame. The same old street ends up as a pattern.'],
    hice: ['Video, edición y animación', 'Video, editing and animation'],
    fondo: '#f2dc1f', tinta: '#000',
    rendija: { loop: 'ciudad', y: 34 },
    modulo: 'crecer',
    ayuda: ['Cada clic sube un piso. Si lo dejas hundido, no para.', 'Each click adds a floor. Hold it down and it keeps going.'],
    ayudaTactil: ['Toca la torre y sube un piso. Si dejas el dedo, no para.', 'Tap the tower to add a floor. Keep your finger down and it won’t stop.'],
    videos: [['ciudad', 'h', ['La ciudad se repite', 'The city on repeat'], 7.95]], videosDespues: 'pieza',
    momentos: [['ciudad-4', ['El camión', 'The truck'], 7.95], ['ciudad-1', ['La señal de 30', 'The 30 sign'], 9.99], ['ciudad-3', ['El mural', 'The mural'], 13.96], ['ciudad-2', ['El semáforo', 'The traffic light'], 16]]
  },
  {
    id: 'transeuntes', grupo: 'piezas-creativas', titulo: ['Transeúntes', 'Passersby'], tipo: ['video'],
    linea: ['Una esquina a oscuras y un cuadro de luz para cada persona que pasa.', 'A dark corner and a frame of light for each person who walks by.'],
    texto: ['La cámara mira la calle desde arriba y no se mueve. La esquina se queda a oscuras y cada quien cruza dentro de su propio recuadro: una pareja, un vecino, alguien con prisa y un par de gallinazos. Comparten la calle, pero cada uno va en su mundo.',
      'The camera looks down at the street and never moves. The corner stays dark and everyone crosses inside their own frame: a couple, a neighbor, someone in a hurry and a pair of vultures. They share the street, but each one is in a world of their own.'],
    hice: ['Video y composición', 'Video and compositing'],
    fondo: '#4a4330', tinta: '#fbf6e2',
    rendija: { loop: 'cruce', y: 38 },
    videos: [['cruce', 'v', ['Transeúntes', 'Passersby'], 16]]
  },
  {
    id: 'ventanas', grupo: 'piezas-creativas', titulo: ['Ventanas', 'Windows'], tipo: ['video'],
    linea: ['¿Cómo verán los demás mi ventana?', 'How do other people see my window?'],
    texto: ['Siempre me han parecido curiosas las ventanas. Esta pieza las mira de noche durante un minuto: las que nunca se abren, las que muestran mundos enteros, las que se quedaron a oscuras. Al final la pregunta se devuelve hacia la mía.',
      'I have always been curious about windows. This piece watches them at night for one minute: the ones that never open, the ones that show whole worlds, the ones left in the dark. In the end the question turns back to mine.'],
    hice: ['Guion, video y edición', 'Writing, video and editing'],
    fondo: '#0b0906', tinta: '#e6dd55',
    rendija: { loop: 'ventanas', y: 52 },
    modulo: 'fachada', ventana: ['ventanas', 'h', ['Ventanas', 'Windows'], 40.6],
    ayuda: ['Pasa el cursor por el edificio y enciende las ventanas.', 'Move the cursor over the building and light its windows.'],
    ayudaTactil: ['Toca el edificio y enciende las ventanas.', 'Tap the building and light its windows.']
  },
  {
    id: 'escaner', grupo: 'piezas-creativas', titulo: ['Escáner', 'Scanner'], tipo: ['foto'], fecha: ['Mayo de 2026', 'May 2026'],
    linea: ['Caras contra el vidrio, casi a la una de la mañana.', 'Faces against the glass at almost one in the morning.'],
    texto: ['Retratos hechos sin cámara, con la cara y las manos apoyadas en el vidrio de un escáner. Los cinco salieron entre las 12:52 y las 12:59 de la madrugada del 4 de mayo de 2026. La luz pasa una sola vez, de arriba abajo, y lo que se mueve mientras tanto queda deformado para siempre.',
      'Portraits made without a camera, with the face and hands pressed against the glass of a scanner. All five came out between 12:52 and 12:59 a.m. on 4 May 2026. The light passes only once, from top to bottom, and whatever moves in the meantime stays warped for good.'],
    hice: ['Imagen y color', 'Image and color'],
    fondo: '#000', tinta: '#fff',
    rendija: { foto: 'escaner/0052', y: 44, mas: [['escaner/0057', 24], ['escaner/0059', 55], ['escaner/0055', 60]] },
    modulo: 'escaneo', pieza: 'escaner/0052',
    ayuda: ['Mueve el cursor de lado a lado mientras baja la luz y deforma la cara.', 'Move the cursor from side to side while the light comes down and warp the face.'],
    ayudaTactil: ['Desliza el dedo de lado a lado mientras baja la luz y deforma la cara.', 'Slide your finger from side to side while the light comes down and warp the face.'],
    galeria: [['escaner/0057', 'escaner/0059'], ['escaner/0055', 'escaner/0058']]
  },
  {
    id: 'bloqueo-creativo', grupo: 'piezas-creativas', titulo: ['Bloqueo creativo', 'Creative block'], tipo: ['video'],
    linea: ['Quedarse sin ideas, contado con todos los trucos de edición.', 'Running out of ideas, told with every editing trick there is.'],
    texto: ['Una pieza a cámara sobre quedarse sin ideas, hecha con todas las que salieron de ahí. Las palabras se meten detrás del cuerpo, aparecen manos por los lados y en un solo cuarto caben tres versiones de la misma persona.',
      'A piece to camera about running out of ideas, made with all the ones that came out of it. Words slide behind the body, hands come in from the sides and a single room holds three versions of the same person.'],
    hice: ['Guion, video, edición y texto en movimiento', 'Writing, video, editing and moving type'],
    fondo: '#1a14c9', tinta: '#fff',
    rendija: { loop: 'bloqueo', y: 34 },
    videos: [['bloqueo', 'h', ['Bloqueo creativo', 'Creative block'], 9.4]],
    momentos: [['momento-1', ['Palabras detrás del cuerpo', 'Words behind the body'], 1.2], ['momento-2', ['Tres veces la misma persona', 'The same person three times'], 19.5], ['momento-3', ['Una palabra entre las manos', 'A word between the hands'], 28.2], ['momento-4', ['De un lado a otro del cuarto', 'From one side of the room to the other'], 40.9]]
  },
  {
    id: 'sonrie', grupo: 'piezas-creativas', titulo: ['Sonríe', 'Smile'], tipo: ['video', 'diseno'], fecha: ['Septiembre de 2026', 'September 2026'],
    linea: ['Una cara prestada que insiste en que todo está bien.', 'A borrowed face that insists everything is fine.'],
    texto: ['Nueve segundos sobre la sonrisa obligada. La persona queda a contraluz y la cara le llega por pedazos: dos ojos que no paran de moverse y una boca abierta a la fuerza con los dedos. La frase del final, «Sonríe, todo está bien», dice lo contrario de lo que se ve.',
      'Nine seconds about the smile you are made to wear. The person stays against the light and the face arrives in pieces: two eyes that won’t stop moving and a mouth held open by force with the fingers. The closing line, “Smile, everything is fine”, says the opposite of what you see.'],
    hice: ['Video, collage y animación', 'Video, collage and animation'],
    fondo: '#d3d9d8', tinta: '#000',
    rendija: { loop: 'sonrie', y: 34 },
    videos: [['sonrie', 'h', ['Sonríe', 'Smile'], 0]],
    modulo: 'rompecara',
    ayuda: ['Arrastra los pedazos y arma otra cara.', 'Drag the pieces and build another face.']
  },
  {
    id: 'tipografia-cinetica', grupo: 'piezas-creativas', titulo: ['Tipografía cinética', 'Kinetic typography'], tipo: ['video', 'diseno'], fecha: ['Octubre de 2026', 'October 2026'],
    linea: ['Un minuto de canción contado solo con palabras.', 'One minute of a song told only in words.'],
    texto: ['Animación de texto para Small Change, de Don West. No hay imágenes ni personajes: las palabras giran, caen, se amontonan y se rompen según lo que dicen y cómo suenan.',
      'Type animation for Small Change, by Don West. There are no images and no characters: the words spin, fall, pile up and break according to what they say and how they sound.'],
    hice: ['Diseño y animación de texto', 'Typography and animation'],
    fondo: '#fff', tinta: '#000',
    rendija: { loop: 'tipografia', y: 50 },
    videos: [['tipografia', 'h', ['La animación completa', 'The full animation'], 29]],
    modulo: 'caida', palabra: 'Down',
    ayuda: ['Escribe una palabra y ponla a caer.', 'Type a word and let it fall.']
  }
];

// Caras de la portada: archivo, proyecto que abre y en qué tiras puede salir
// 0 pelo, 1 frente, 2 ojos, 3 nariz, 4 boca, 5 mentón, 6 cuello
const CARAS = [
  ['obra5', 'en-obra', [0, 5]], ['obra3', 'en-obra', [0]], ['ball', 'ballroom', [0, 2, 6]],
  ['esd49', 'la-gran-estrofa', [0, 4]], ['afro', 'raices', [2, 3, 4]], ['nena7', 'espectro', [1, 3, 4]], ['nena6', 'espectro', [1, 3]],
  ['cx95', 'semitono', [1, 4, 5]], ['esd51', 'la-gran-estrofa', [1, 2, 4]], ['escshot', 'escaner', [1, 2, 3]], ['cadenas', 'cadenas', [2]],
  ['vaquera', 'raices', [2, 3, 4, 6]], ['cx59', 'semitono', [2, 5, 6]], ['collage', 'sonrie', [2]], ['nena', 'espectro', [2, 5]],
  ['escaner', 'escaner', [3]], ['cadenas3', 'cadenas', [3, 6]], ['rotto40', 'r0tto', [4]],
  ['collageb', 'sonrie', [4]], ['escaner2', 'escaner', [4]], ['cx3', 'semitono', [3, 5]],
  ['rotto35', 'r0tto', [2, 5, 6]], ['bem1', 'bembe', [0, 4]], ['bem2', 'bembe', [2, 5]], ['bloq', 'bloqueo-creativo', [0, 2, 4]],
  ['man194', 'encaje-y-denim', [2, 4, 6]]
];
const CARA_INICIAL = ['obra5', 'esd51', 'cadenas', 'vaquera', 'rotto40', 'nena', 'cx59'];

// La figura de Sobre mí es un solo video, media/video/cuerpo.mp4, de 960 por 1280. Esto dice de qué proyecto sale cada tira:
// [hasta qué altura llega, [[proyecto, segundos que dura], ...]]
const CUERPO = [
  /* cabeza  */ [176, [['la-gran-estrofa', 2.5], ['bembe', 2.1], ['la-ciudad-se-repite', 3.4], ['ballroom', 1.7], ['burgos', 2.3]]],
  /* ojos    */ [400, [['ballroom', 1.9], ['encaje-y-denim', 2.4], ['la-gran-estrofa', 2.0], ['bloqueo-creativo', 2.2], ['ballroom', 1.8], ['la-gran-estrofa', 1.7]]],
  /* boca    */ [566, [['society-frapp', 1.9], ['la-gran-estrofa', 2.4], ['bembe', 2.2], ['encaje-y-denim', 2.8], ['bembe', 2.7]]],
  /* manos   */ [790, [['la-gran-estrofa', 1.7], ['bembe', 2.2], ['la-gran-estrofa', 2.3], ['burgos', 2.9], ['bembe', 2.9]]],
  /* barriga */ [966, [['bembe', 3.1], ['bembe', 1.9], ['bembe', 4.0], ['society-frapp', 1.5], ['bembe', 1.5]]],
  /* piernas */ [1130, [['los-22', 2.2], ['ballroom', 2.9], ['encaje-y-denim', 1.4], ['los-22', 2.6], ['ballroom', 2.9]]],
  /* piso    */ [1280, [['transeuntes', 4.4], ['la-ciudad-se-repite', 2.6], ['buena-vista', 2.4], ['transeuntes', 2.6]]]
];

const TEXTOS = {
  reel: ['Reel', 'Reel'], verReel: ['Ver el reel con sonido', 'Play the reel with sound'],
  trabajos: ['Trabajos', 'Work'], sobre: ['Sobre mí', 'About'], contacto: ['Contacto', 'Contact'],
  idioma: ['English', 'Español'],
  rol: ['Foto, video y diseño desde Medellín. Cada tira de la cara abre un proyecto.', 'Photo, video and design from Medellín. Every strip of the face opens a project.'],
  barajar: ['Barajar la cara', 'Shuffle the face'],
  todo: ['Todo', 'All'], filtrar: ['Ver por grupo', 'View by group'], foto: ['Foto', 'Photo'], video: ['Video', 'Video'], diseno: ['Diseño', 'Design'],
  revelado: ['Antes y después', 'Before and after'],
  reveladoTexto: ['Arriba, un concierto grabado en log y su corrección de color. Abajo, una foto de obra y su revelado en duotono. Mueve la línea.', 'Above, a concert shot in log and its color grade. Below, a photo from a building site and its duotone. Move the line.'],
  log: ['Log', 'Log'], final: ['Color final', 'Final grade'], original: ['Original', 'Original'], duotono: ['Duotono', 'Duotone'],
  compColor: ['La Gran Estrofa, corrección de color', 'La Gran Estrofa, color grading'], compDuo: ['En obra, duotono', 'On site, duotone'],
  linea: ['Línea entre la versión original y la final', 'Line between the original and the final version'],
  hablemos: ['Hablemos', 'Let’s talk'],
  invita: ['Si tienes una marca, un evento, una canción o una idea a medias, cuéntame.', 'If you have a brand, an event, a song or half an idea, tell me about it.'],
  bio: [[
    'Soy Carlos Andrés Peláez González, comunicador audiovisual del Politécnico Colombiano Jaime Isaza Cadavid. Desde Medellín trabajo la imagen completa: pienso la idea, escribo los textos, grabo, edito, corrijo el color y diseño las piezas.',
    'Llevo más de tres años haciendo foto y video y dirigiendo campañas para marcas de belleza, gastronomía y vivienda. Entre un encargo y otro he grabado conciertos, moda y documental. De cada mundo me traje algo: el orden de una estrategia, el pulso de una tarima, la paciencia de un retrato.',
    'Casi siempre termino en una cara. Me gusta cortarla, encadenarla, pasarla por un escáner o dejarla quieta hasta que diga algo. Soy romántico y curioso, y creo que todo, la ropa, la música, un videojuego, se puede desarmar para entender cómo funciona.',
    'Mis mejores imágenes todavía no existen. Me parece la razón más linda para salir mañana con la cámara.'
  ], [
    'I’m Carlos Andrés Peláez González, an audiovisual communicator from Politécnico Colombiano Jaime Isaza Cadavid. From Medellín I work on the whole image: I think up the idea, write the copy, shoot, edit, grade the color and design the pieces.',
    'I’ve spent more than three years making photos and video and leading campaigns for beauty, food and housing brands. Between one job and the next I’ve filmed concerts, fashion and documentary work. I took something from each world: the order of a strategy, the pulse of a stage, the patience of a portrait.',
    'I almost always end up at a face. I like to cut it, chain it, run it through a scanner or leave it still until it says something. I’m a romantic and I’m curious, and I believe everything, clothes, music, a video game, can be taken apart to understand how it works.',
    'My best images don’t exist yet. I can’t think of a better reason to go out with the camera tomorrow.'
  ]],
  agencia: ['Agencia', 'Agency'],
  datos: [[
    ['Hago', 'Dirección creativa, fotografía, video, edición, color y diseño'],
    ['Uso', 'Sony FX30, toda la suite de Adobe y DaVinci Resolve'],
    ['Hablo', 'Español e inglés, C1']
  ], [
    ['I do', 'Creative direction, photography, video, editing, color and design'],
    ['I use', 'Sony FX30, the full Adobe suite and DaVinci Resolve'],
    ['I speak', 'Spanish and English, C1']
  ]],
  cuerpo: ['Cada tira sale de uno de mis videos', 'Every strip comes from one of my videos'], pausar: ['Pausar', 'Pause'], seguir: ['Seguir', 'Play'],
  altCuerpo: ['Una figura armada con tiras de distintos videos: de arriba abajo, un sombrero, unos ojos, una boca, unas manos, un plato, unas piernas y una calle', 'A figure made of strips from different videos: from top to bottom, a hat, eyes, a mouth, hands, a plate, legs and a street'],
  volver: ['Todos los trabajos', 'All work'], siguiente: ['Siguiente', 'Next'],
  hice: ['Hice', 'Role'], cuando: ['Cuándo', 'When'], grupo: ['Grupo', 'Group'],
  verVideo: ['Ver con sonido', 'Play with sound'], verCompleto: ['Ver completo', 'Watch in full'], otraVez: ['Escanear otra vez', 'Scan again'], limpiar: ['Volver a empezar', 'Start over'],
  otroPiso: ['Un piso más', 'One more floor'], pisos: [['piso más', 'pisos más'], ['more floor', 'more floors']],
  cerrar: ['Cerrar', 'Close'], anterior: ['Anterior', 'Previous'], proxima: ['Siguiente', 'Next'], ampliar: ['Ampliar', 'Enlarge'], momento: ['Momento de la sesión', 'Moment in the session'], punto: ['Tamaño del punto', 'Size of the dot'], palabra: ['Tu palabra', 'Your word'], pedazo: ['Pedazo de la cara, muévelo con el cursor o con las flechas', 'Piece of the face, move it with the cursor or the arrow keys'],
  saltar: ['Saltar a los trabajos', 'Skip to the work']
};
