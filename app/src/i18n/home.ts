// Libelles de l'accueil ecrits pour le site (17 langues).
export interface HomeStrings {
  lead: string;
  facts: string; // {h} heros, {i} objets, {a} capacites, {l} langues
  source: string; // {b} build Steam, {d} date
  allHeroes: string;
  shop: string;
}

export const HOME: Record<string, HomeStrings> = {
  english: {
    lead: 'Every value comes straight from the game files, in all of its languages, with every hero in 3D.',
    facts: '{h} heroes, {i} items, {a} abilities, {l} languages.', source: 'Steam build {b}, data from {d}.',
    allHeroes: 'All heroes, with filters and sorting', shop: 'Open the shop',
  },
  french: {
    lead: 'Chaque valeur vient directement des fichiers du jeu, dans toutes ses langues, avec chaque héros en 3D.',
    facts: '{h} héros, {i} objets, {a} capacités, {l} langues.', source: 'Build Steam {b}, données du {d}.',
    allHeroes: 'Tous les héros, avec filtres et tri', shop: 'Ouvrir la boutique',
  },
  german: {
    lead: 'Jeder Wert stammt direkt aus den Spieldateien, in allen Sprachen des Spiels, mit jedem Helden in 3D.',
    facts: '{h} Helden, {i} Gegenstände, {a} Fähigkeiten, {l} Sprachen.', source: 'Steam-Build {b}, Daten vom {d}.',
    allHeroes: 'Alle Helden, mit Filtern und Sortierung', shop: 'Zum Shop',
  },
  spanish: {
    lead: 'Cada valor procede directamente de los archivos del juego, en todos sus idiomas, con cada héroe en 3D.',
    facts: '{h} héroes, {i} objetos, {a} habilidades, {l} idiomas.', source: 'Build de Steam {b}, datos del {d}.',
    allHeroes: 'Todos los héroes, con filtros y orden', shop: 'Abrir la tienda',
  },
  latam: {
    lead: 'Cada valor viene directamente de los archivos del juego, en todos sus idiomas, con cada héroe en 3D.',
    facts: '{h} héroes, {i} objetos, {a} habilidades, {l} idiomas.', source: 'Build de Steam {b}, datos del {d}.',
    allHeroes: 'Todos los héroes, con filtros y orden', shop: 'Abrir la tienda',
  },
  brazilian: {
    lead: 'Cada valor vem diretamente dos arquivos do jogo, em todos os seus idiomas, com cada herói em 3D.',
    facts: '{h} heróis, {i} itens, {a} habilidades, {l} idiomas.', source: 'Build da Steam {b}, dados de {d}.',
    allHeroes: 'Todos os heróis, com filtros e ordenação', shop: 'Abrir a loja',
  },
  italian: {
    lead: 'Ogni valore proviene direttamente dai file del gioco, in tutte le sue lingue, con ogni eroe in 3D.',
    facts: '{h} eroi, {i} oggetti, {a} abilità, {l} lingue.', source: 'Build Steam {b}, dati del {d}.',
    allHeroes: 'Tutti gli eroi, con filtri e ordinamento', shop: 'Apri il negozio',
  },
  polish: {
    lead: 'Każda wartość pochodzi wprost z plików gry, we wszystkich jej językach, a każdy bohater jest w 3D.',
    facts: 'Bohaterowie: {h}, przedmioty: {i}, umiejętności: {a}, języki: {l}.', source: 'Kompilacja Steam {b}, dane z {d}.',
    allHeroes: 'Wszyscy bohaterowie, z filtrami i sortowaniem', shop: 'Otwórz sklep',
  },
  czech: {
    lead: 'Každá hodnota pochází přímo ze souborů hry, ve všech jejích jazycích, a každý hrdina je ve 3D.',
    facts: 'Hrdinové: {h}, předměty: {i}, schopnosti: {a}, jazyky: {l}.', source: 'Sestavení Steam {b}, data z {d}.',
    allHeroes: 'Všichni hrdinové, s filtry a řazením', shop: 'Otevřít obchod',
  },
  turkish: {
    lead: 'Her değer doğrudan oyun dosyalarından gelir; oyunun tüm dillerinde, her kahraman 3B olarak.',
    facts: '{h} kahraman, {i} eşya, {a} yetenek, {l} dil.', source: 'Steam derlemesi {b}, {d} tarihli veriler.',
    allHeroes: 'Tüm kahramanlar, filtre ve sıralama ile', shop: 'Mağazayı aç',
  },
  indonesian: {
    lead: 'Setiap nilai diambil langsung dari file game, dalam semua bahasanya, dengan setiap hero dalam 3D.',
    facts: '{h} hero, {i} item, {a} kemampuan, {l} bahasa.', source: 'Build Steam {b}, data per {d}.',
    allHeroes: 'Semua hero, dengan filter dan urutan', shop: 'Buka toko',
  },
  russian: {
    lead: 'Все значения взяты прямо из файлов игры, на всех её языках, а каждый герой — в 3D.',
    facts: 'Героев: {h}, предметов: {i}, способностей: {a}, языков: {l}.', source: 'Сборка Steam {b}, данные от {d}.',
    allHeroes: 'Все герои, с фильтрами и сортировкой', shop: 'Открыть магазин',
  },
  ukrainian: {
    lead: 'Усі значення взято безпосередньо з файлів гри, усіма її мовами, а кожен герой — у 3D.',
    facts: 'Героїв: {h}, предметів: {i}, здібностей: {a}, мов: {l}.', source: 'Збірка Steam {b}, дані від {d}.',
    allHeroes: 'Усі герої, з фільтрами та сортуванням', shop: 'Відкрити крамницю',
  },
  japanese: {
    lead: 'すべての数値はゲームファイルから直接取得。ゲームの全言語に対応し、全ヒーローを3Dで表示します。',
    facts: 'ヒーロー{h}人、アイテム{i}個、アビリティ{a}個、{l}言語。', source: 'Steamビルド{b}、{d}時点のデータ。',
    allHeroes: 'すべてのヒーロー(絞り込み・並べ替え)', shop: 'ショップを開く',
  },
  koreana: {
    lead: '모든 수치는 게임 파일에서 직접 가져오며, 게임의 모든 언어로 제공되고 모든 영웅을 3D로 볼 수 있습니다.',
    facts: '영웅 {h}명, 아이템 {i}개, 능력 {a}개, {l}개 언어.', source: 'Steam 빌드 {b}, {d} 기준 데이터.',
    allHeroes: '모든 영웅 (필터 및 정렬)', shop: '상점 열기',
  },
  schinese: {
    lead: '所有数值均直接取自游戏文件，涵盖游戏的全部语言，每位英雄均可 3D 查看。',
    facts: '{h} 位英雄、{i} 件物品、{a} 个技能、{l} 种语言。', source: 'Steam 版本 {b}，数据日期 {d}。',
    allHeroes: '全部英雄（可筛选和排序）', shop: '打开商店',
  },
  thai: {
    lead: 'ทุกค่ามาจากไฟล์ของเกมโดยตรง ครบทุกภาษาของเกม และดูฮีโร่ทุกตัวได้แบบ 3D',
    facts: 'ฮีโร่ {h} ตัว ไอเทม {i} ชิ้น ความสามารถ {a} อย่าง {l} ภาษา', source: 'บิลด์ Steam {b} ข้อมูล ณ {d}',
    allHeroes: 'ฮีโร่ทั้งหมด พร้อมตัวกรองและการเรียง', shop: 'เปิดร้านค้า',
  },
};
