// Libelles ecrits pour le site (absents des textes du jeu). Tout ce que le jeu fournit vient de
// data/i18n/<langue>/ui.json et n'est pas repete ici.
export interface SiteStrings {
  unofficial: string;
  flipTo3d: string;
  flipToCard: string;
  loading3d: string;
  error3d: string;
  dragHint: string;
  overview: string;
  level1: string;
  rank: string; // {r} {n}
  tie: string; // {k} heros a la meme valeur
  missing: string;
  experimental: string;
  copyValues: string;
  copied: string;
  upgrades: string;
  falloff: string;
  passive: string;
  perShot: string; // {n}
  noResult: string;
  notFound: string;
  allTypes: string;
  sort: string;
  sortNumber: string;
  sortName: string;
  close: string;
}

export const SITE: Record<string, SiteStrings> = {
  english: {
    tie: '{k} tied',
    unofficial: 'unofficial fan wiki', flipTo3d: 'Flip · 3D', flipToCard: 'Flip · card', loading3d: 'Loading model…',
    error3d: 'The model could not be loaded.', dragHint: 'Drag to turn', overview: 'Overview', level1: 'level 1, no items',
    rank: 'rank {r} of {n}', missing: 'Text missing from the game', experimental: 'Experimental', copyValues: 'Copy values',
    copied: 'Copied', upgrades: 'Upgrades', falloff: 'Damage falloff', passive: 'Passive', perShot: '{n} bullets per shot',
    noResult: 'No hero matches.', notFound: 'Hero not found.', allTypes: 'All', sort: 'Sort', sortNumber: 'Number',
    sortName: 'Name', close: 'Close',
  },
  french: {
    tie: '{k} ex æquo',
    unofficial: 'wiki de fans non officiel', flipTo3d: 'Retourner · 3D', flipToCard: 'Retourner · carte',
    loading3d: 'Chargement du modèle…', error3d: 'Le modèle n’a pas pu être chargé.', dragHint: 'Glisser pour tourner',
    overview: 'Aperçu', level1: 'niveau 1, sans objets', rank: 'rang {r} sur {n}', missing: 'Texte absent du jeu',
    experimental: 'Expérimental', copyValues: 'Copier les valeurs', copied: 'Copié', upgrades: 'Améliorations',
    falloff: 'Chute des dégâts', passive: 'Passive', perShot: '{n} balles par tir', noResult: 'Aucun héros ne correspond.',
    notFound: 'Héros introuvable.', allTypes: 'Tous', sort: 'Trier', sortNumber: 'Numéro', sortName: 'Nom', close: 'Fermer',
  },
  german: {
    tie: '{k} gleichauf',
    unofficial: 'inoffizielles Fan-Wiki', flipTo3d: 'Umdrehen · 3D', flipToCard: 'Umdrehen · Karte',
    loading3d: 'Modell wird geladen…', error3d: 'Das Modell konnte nicht geladen werden.', dragHint: 'Ziehen zum Drehen',
    overview: 'Übersicht', level1: 'Stufe 1, ohne Gegenstände', rank: 'Rang {r} von {n}', missing: 'Text fehlt im Spiel',
    experimental: 'Experimentell', copyValues: 'Werte kopieren', copied: 'Kopiert', upgrades: 'Verbesserungen',
    falloff: 'Schadensabfall', passive: 'Passiv', perShot: '{n} Kugeln pro Schuss', noResult: 'Kein Held passt.',
    notFound: 'Held nicht gefunden.', allTypes: 'Alle', sort: 'Sortieren', sortNumber: 'Nummer', sortName: 'Name',
    close: 'Schließen',
  },
  spanish: {
    tie: '{k} empatados',
    unofficial: 'wiki de fans no oficial', flipTo3d: 'Girar · 3D', flipToCard: 'Girar · carta', loading3d: 'Cargando modelo…',
    error3d: 'No se pudo cargar el modelo.', dragHint: 'Arrastra para girar', overview: 'Resumen', level1: 'nivel 1, sin objetos',
    rank: 'puesto {r} de {n}', missing: 'Texto ausente en el juego', experimental: 'Experimental', copyValues: 'Copiar valores',
    copied: 'Copiado', upgrades: 'Mejoras', falloff: 'Caída de daño', passive: 'Pasiva', perShot: '{n} balas por disparo',
    noResult: 'Ningún héroe coincide.', notFound: 'Héroe no encontrado.', allTypes: 'Todos', sort: 'Ordenar',
    sortNumber: 'Número', sortName: 'Nombre', close: 'Cerrar',
  },
  latam: {
    tie: '{k} empatados',
    unofficial: 'wiki de fans no oficial', flipTo3d: 'Voltear · 3D', flipToCard: 'Voltear · carta', loading3d: 'Cargando modelo…',
    error3d: 'No se pudo cargar el modelo.', dragHint: 'Arrastra para girar', overview: 'Resumen', level1: 'nivel 1, sin objetos',
    rank: 'puesto {r} de {n}', missing: 'Texto ausente en el juego', experimental: 'Experimental', copyValues: 'Copiar valores',
    copied: 'Copiado', upgrades: 'Mejoras', falloff: 'Caída de daño', passive: 'Pasiva', perShot: '{n} balas por disparo',
    noResult: 'Ningún héroe coincide.', notFound: 'Héroe no encontrado.', allTypes: 'Todos', sort: 'Ordenar',
    sortNumber: 'Número', sortName: 'Nombre', close: 'Cerrar',
  },
  brazilian: {
    tie: '{k} empatados',
    unofficial: 'wiki de fãs não oficial', flipTo3d: 'Virar · 3D', flipToCard: 'Virar · carta', loading3d: 'Carregando modelo…',
    error3d: 'Não foi possível carregar o modelo.', dragHint: 'Arraste para girar', overview: 'Visão geral',
    level1: 'nível 1, sem itens', rank: '{r}º de {n}', missing: 'Texto ausente no jogo', experimental: 'Experimental',
    copyValues: 'Copiar valores', copied: 'Copiado', upgrades: 'Melhorias', falloff: 'Queda de dano', passive: 'Passiva',
    perShot: '{n} projéteis por tiro', noResult: 'Nenhum herói corresponde.', notFound: 'Herói não encontrado.',
    allTypes: 'Todos', sort: 'Ordenar', sortNumber: 'Número', sortName: 'Nome', close: 'Fechar',
  },
  italian: {
    tie: '{k} a pari merito',
    unofficial: 'wiki non ufficiale dei fan', flipTo3d: 'Gira · 3D', flipToCard: 'Gira · carta', loading3d: 'Caricamento del modello…',
    error3d: 'Impossibile caricare il modello.', dragHint: 'Trascina per ruotare', overview: 'Panoramica',
    level1: 'livello 1, senza oggetti', rank: '{r}° su {n}', missing: 'Testo assente nel gioco', experimental: 'Sperimentale',
    copyValues: 'Copia i valori', copied: 'Copiato', upgrades: 'Potenziamenti', falloff: 'Calo dei danni', passive: 'Passiva',
    perShot: '{n} proiettili per colpo', noResult: 'Nessun eroe corrisponde.', notFound: 'Eroe non trovato.',
    allTypes: 'Tutti', sort: 'Ordina', sortNumber: 'Numero', sortName: 'Nome', close: 'Chiudi',
  },
  polish: {
    tie: '{k} ex aequo',
    unofficial: 'nieoficjalna wiki fanów', flipTo3d: 'Odwróć · 3D', flipToCard: 'Odwróć · karta', loading3d: 'Wczytywanie modelu…',
    error3d: 'Nie udało się wczytać modelu.', dragHint: 'Przeciągnij, aby obrócić', overview: 'Przegląd',
    level1: 'poziom 1, bez przedmiotów', rank: 'miejsce {r} z {n}', missing: 'Brak tekstu w grze', experimental: 'Eksperymentalny',
    copyValues: 'Kopiuj wartości', copied: 'Skopiowano', upgrades: 'Ulepszenia', falloff: 'Spadek obrażeń', passive: 'Pasywna',
    perShot: '{n} pocisków na strzał', noResult: 'Żaden bohater nie pasuje.', notFound: 'Nie znaleziono bohatera.',
    allTypes: 'Wszyscy', sort: 'Sortuj', sortNumber: 'Numer', sortName: 'Nazwa', close: 'Zamknij',
  },
  czech: {
    tie: '{k} shodně',
    unofficial: 'neoficiální fanouškovská wiki', flipTo3d: 'Otočit · 3D', flipToCard: 'Otočit · karta', loading3d: 'Načítání modelu…',
    error3d: 'Model se nepodařilo načíst.', dragHint: 'Tažením otočíte', overview: 'Přehled', level1: 'úroveň 1, bez předmětů',
    rank: '{r}. z {n}', missing: 'Text ve hře chybí', experimental: 'Experimentální', copyValues: 'Kopírovat hodnoty',
    copied: 'Zkopírováno', upgrades: 'Vylepšení', falloff: 'Pokles poškození', passive: 'Pasivní', perShot: '{n} střel na výstřel',
    noResult: 'Žádný hrdina neodpovídá.', notFound: 'Hrdina nenalezen.', allTypes: 'Vše', sort: 'Řadit', sortNumber: 'Číslo',
    sortName: 'Jméno', close: 'Zavřít',
  },
  turkish: {
    tie: '{k} eşit',
    unofficial: 'resmî olmayan hayran wikisi', flipTo3d: 'Çevir · 3B', flipToCard: 'Çevir · kart', loading3d: 'Model yükleniyor…',
    error3d: 'Model yüklenemedi.', dragHint: 'Döndürmek için sürükle', overview: 'Genel bakış', level1: 'seviye 1, eşyasız',
    rank: '{n} içinde {r}.', missing: 'Oyunda metin yok', experimental: 'Deneysel', copyValues: 'Değerleri kopyala',
    copied: 'Kopyalandı', upgrades: 'Geliştirmeler', falloff: 'Hasar düşüşü', passive: 'Pasif', perShot: 'atış başına {n} mermi',
    noResult: 'Eşleşen kahraman yok.', notFound: 'Kahraman bulunamadı.', allTypes: 'Tümü', sort: 'Sırala', sortNumber: 'Numara',
    sortName: 'Ad', close: 'Kapat',
  },
  indonesian: {
    tie: '{k} seri',
    unofficial: 'wiki penggemar tidak resmi', flipTo3d: 'Balik · 3D', flipToCard: 'Balik · kartu', loading3d: 'Memuat model…',
    error3d: 'Model tidak dapat dimuat.', dragHint: 'Seret untuk memutar', overview: 'Ringkasan', level1: 'level 1, tanpa item',
    rank: 'peringkat {r} dari {n}', missing: 'Teks tidak ada di game', experimental: 'Eksperimental', copyValues: 'Salin nilai',
    copied: 'Disalin', upgrades: 'Peningkatan', falloff: 'Penurunan damage', passive: 'Pasif', perShot: '{n} peluru per tembakan',
    noResult: 'Tidak ada hero yang cocok.', notFound: 'Hero tidak ditemukan.', allTypes: 'Semua', sort: 'Urutkan',
    sortNumber: 'Nomor', sortName: 'Nama', close: 'Tutup',
  },
  russian: {
    tie: '{k} наравне',
    unofficial: 'неофициальная фанатская вики', flipTo3d: 'Перевернуть · 3D', flipToCard: 'Перевернуть · карта',
    loading3d: 'Загрузка модели…', error3d: 'Не удалось загрузить модель.', dragHint: 'Перетащите, чтобы повернуть',
    overview: 'Обзор', level1: 'уровень 1, без предметов', rank: '{r}-е место из {n}', missing: 'Текста нет в игре',
    experimental: 'Экспериментальный', copyValues: 'Копировать значения', copied: 'Скопировано', upgrades: 'Улучшения',
    falloff: 'Снижение урона', passive: 'Пассивная', perShot: '{n} пуль за выстрел', noResult: 'Нет подходящих героев.',
    notFound: 'Герой не найден.', allTypes: 'Все', sort: 'Сортировка', sortNumber: 'Номер', sortName: 'Имя', close: 'Закрыть',
  },
  ukrainian: {
    tie: '{k} нарівні',
    unofficial: 'неофіційна фанатська вікі', flipTo3d: 'Перевернути · 3D', flipToCard: 'Перевернути · карта',
    loading3d: 'Завантаження моделі…', error3d: 'Не вдалося завантажити модель.', dragHint: 'Перетягніть, щоб повернути',
    overview: 'Огляд', level1: 'рівень 1, без предметів', rank: '{r}-е місце з {n}', missing: 'Тексту немає у грі',
    experimental: 'Експериментальний', copyValues: 'Копіювати значення', copied: 'Скопійовано', upgrades: 'Покращення',
    falloff: 'Зниження шкоди', passive: 'Пасивна', perShot: '{n} куль за постріл', noResult: 'Немає відповідних героїв.',
    notFound: 'Героя не знайдено.', allTypes: 'Усі', sort: 'Сортування', sortNumber: 'Номер', sortName: 'Ім’я', close: 'Закрити',
  },
  japanese: {
    tie: '同率{k}',
    unofficial: '非公式ファンWiki', flipTo3d: '裏返す · 3D', flipToCard: '裏返す · カード', loading3d: 'モデルを読み込み中…',
    error3d: 'モデルを読み込めませんでした。', dragHint: 'ドラッグで回転', overview: '概要', level1: 'レベル1・アイテムなし',
    rank: '{n}中{r}位', missing: 'ゲーム内にテキストがありません', experimental: '試験中', copyValues: '数値をコピー',
    copied: 'コピーしました', upgrades: 'アップグレード', falloff: 'ダメージ減衰', passive: 'パッシブ', perShot: '1発あたり{n}弾',
    noResult: '該当するヒーローはいません。', notFound: 'ヒーローが見つかりません。', allTypes: 'すべて', sort: '並べ替え',
    sortNumber: '番号', sortName: '名前', close: '閉じる',
  },
  koreana: {
    tie: '공동 {k}명',
    unofficial: '비공식 팬 위키', flipTo3d: '뒤집기 · 3D', flipToCard: '뒤집기 · 카드', loading3d: '모델 불러오는 중…',
    error3d: '모델을 불러올 수 없습니다.', dragHint: '드래그하여 회전', overview: '개요', level1: '레벨 1, 아이템 없음',
    rank: '{n}명 중 {r}위', missing: '게임에 텍스트 없음', experimental: '실험적', copyValues: '수치 복사', copied: '복사됨',
    upgrades: '업그레이드', falloff: '피해 감소', passive: '패시브', perShot: '발당 탄환 {n}개', noResult: '일치하는 영웅이 없습니다.',
    notFound: '영웅을 찾을 수 없습니다.', allTypes: '전체', sort: '정렬', sortNumber: '번호', sortName: '이름', close: '닫기',
  },
  schinese: {
    tie: '并列 {k}',
    unofficial: '非官方粉丝百科', flipTo3d: '翻转 · 3D', flipToCard: '翻转 · 卡牌', loading3d: '正在加载模型…',
    error3d: '无法加载模型。', dragHint: '拖动以旋转', overview: '概览', level1: '1 级，无物品', rank: '{n} 名中第 {r} 名',
    missing: '游戏中缺少此文本', experimental: '实验性', copyValues: '复制数值', copied: '已复制', upgrades: '升级',
    falloff: '伤害衰减', passive: '被动', perShot: '每次射击 {n} 发', noResult: '没有匹配的英雄。', notFound: '未找到英雄。',
    allTypes: '全部', sort: '排序', sortNumber: '编号', sortName: '名称', close: '关闭',
  },
  thai: {
    tie: 'เสมอ {k}',
    unofficial: 'วิกิแฟนคลับที่ไม่เป็นทางการ', flipTo3d: 'พลิก · 3D', flipToCard: 'พลิก · การ์ด', loading3d: 'กำลังโหลดโมเดล…',
    error3d: 'ไม่สามารถโหลดโมเดลได้', dragHint: 'ลากเพื่อหมุน', overview: 'ภาพรวม', level1: 'เลเวล 1 ไม่มีไอเทม',
    rank: 'อันดับ {r} จาก {n}', missing: 'ไม่มีข้อความนี้ในเกม', experimental: 'ทดลอง', copyValues: 'คัดลอกค่า', copied: 'คัดลอกแล้ว',
    upgrades: 'อัปเกรด', falloff: 'ดาเมจลดตามระยะ', passive: 'ติดตัว', perShot: '{n} นัดต่อการยิง', noResult: 'ไม่มีฮีโร่ที่ตรงกัน',
    notFound: 'ไม่พบฮีโร่', allTypes: 'ทั้งหมด', sort: 'เรียง', sortNumber: 'หมายเลข', sortName: 'ชื่อ', close: 'ปิด',
  },
};

export function fill(s: string, vars: Record<string, string | number>): string {
  return s.replace(/\{(\w+)\}/g, (w, k) => (k in vars ? String(vars[k]) : w));
}
