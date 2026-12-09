// Libelles ecrits pour le site : progression par niveau et comparaison des heros. Le mot du jeu pour
// « Boon » (Citadel_ShopStats_Boons) est repris tel quel dans chaque langue.
export interface MoreStrings {
  progression: string;
  progressionNote: string; // {n} : nombre de Boons jusqu'au niveau max
  perBoon: string;
  atMax: string; // {n} : niveau
  level: string;
  levels: string;
  compare: string;
  compareTitle: string;
  compareLead: string;
  newsLead: string;
  newsSource: string;
  readOnSteam: string;
  allNews: string;
  hero: string;
  darkMode: string;
  lightMode: string;
}

export const MORE: Record<string, MoreStrings> = {
  english: {
    progression: 'Progression', progressionNote: '{n} Boons from level 1 to the maximum level', perBoon: 'Per Boon',
    atMax: 'Level {n}', level: 'Level', levels: 'Souls and unlocks by level', compare: 'Compare',
    compareTitle: 'Hero comparison', compareLead: 'Stats of every hero at level 1, without items. Select a column to sort.', newsLead: 'Official announcements and patch notes from Valve, taken from Steam. Valve publishes them in English only.', newsSource: 'Text by Valve, published on Steam in English.', readOnSteam: 'Read on Steam', allNews: 'All announcements',
    hero: 'Hero',
    darkMode: 'Dark mode', lightMode: 'Light mode',
  },
  french: {
    progression: 'Progression', progressionNote: '{n} Oboles du niveau 1 au niveau maximal', perBoon: 'Par Obole',
    atMax: 'Niveau {n}', level: 'Niveau', levels: 'Âmes et déblocages par niveau', compare: 'Comparer',
    compareTitle: 'Comparatif des héros', compareLead: 'Les statistiques de chaque héros au niveau 1, sans objets. Choisissez une colonne pour trier.', newsLead: 'Annonces officielles et notes de patch de Valve, reprises de Steam. Valve les publie en anglais seulement.', newsSource: 'Texte de Valve, publié sur Steam en anglais.', readOnSteam: 'Lire sur Steam', allNews: 'Toutes les annonces',
    hero: 'Héros',
    darkMode: 'Mode sombre', lightMode: 'Mode clair',
  },
  german: {
    progression: 'Fortschritt', progressionNote: '{n} Gaben von Stufe 1 bis zur Höchststufe', perBoon: 'Pro Gabe',
    atMax: 'Stufe {n}', level: 'Stufe', levels: 'Seelen und Freischaltungen nach Stufe', compare: 'Vergleichen',
    compareTitle: 'Heldenvergleich', compareLead: 'Die Werte aller Helden auf Stufe 1, ohne Gegenstände. Wähle eine Spalte zum Sortieren.', newsLead: 'Offizielle Ankündigungen und Patchnotizen von Valve, von Steam übernommen. Valve veröffentlicht sie nur auf Englisch.', newsSource: 'Text von Valve, auf Steam auf Englisch veröffentlicht.', readOnSteam: 'Auf Steam lesen', allNews: 'Alle Ankündigungen',
    hero: 'Held',
    darkMode: 'Dunkler Modus', lightMode: 'Heller Modus',
  },
  spanish: {
    progression: 'Progresión', progressionNote: '{n} obsequios del nivel 1 al nivel máximo', perBoon: 'Por obsequio',
    atMax: 'Nivel {n}', level: 'Nivel', levels: 'Almas y desbloqueos por nivel', compare: 'Comparar',
    compareTitle: 'Comparativa de héroes', compareLead: 'Estadísticas de cada héroe en el nivel 1, sin objetos. Elige una columna para ordenar.', newsLead: 'Anuncios oficiales y notas de parche de Valve, tomados de Steam. Valve solo los publica en inglés.', newsSource: 'Texto de Valve, publicado en Steam en inglés.', readOnSteam: 'Leer en Steam', allNews: 'Todos los anuncios',
    hero: 'Héroe',
    darkMode: 'Modo oscuro', lightMode: 'Modo claro',
  },
  latam: {
    progression: 'Progresión', progressionNote: '{n} obsequios del nivel 1 al nivel máximo', perBoon: 'Por obsequio',
    atMax: 'Nivel {n}', level: 'Nivel', levels: 'Almas y desbloqueos por nivel', compare: 'Comparar',
    compareTitle: 'Comparación de héroes', compareLead: 'Estadísticas de cada héroe en el nivel 1, sin objetos. Elige una columna para ordenar.', newsLead: 'Anuncios oficiales y notas de parche de Valve, tomados de Steam. Valve solo los publica en inglés.', newsSource: 'Texto de Valve, publicado en Steam en inglés.', readOnSteam: 'Leer en Steam', allNews: 'Todos los anuncios',
    hero: 'Héroe',
    darkMode: 'Modo oscuro', lightMode: 'Modo claro',
  },
  brazilian: {
    progression: 'Progressão', progressionNote: '{n} bênçãos do nível 1 ao nível máximo', perBoon: 'Por bênção',
    atMax: 'Nível {n}', level: 'Nível', levels: 'Almas e desbloqueios por nível', compare: 'Comparar',
    compareTitle: 'Comparação de heróis', compareLead: 'Atributos de cada herói no nível 1, sem itens. Escolha uma coluna para ordenar.', newsLead: 'Anúncios oficiais e notas de atualização da Valve, retirados do Steam. A Valve os publica apenas em inglês.', newsSource: 'Texto da Valve, publicado no Steam em inglês.', readOnSteam: 'Ler no Steam', allNews: 'Todos os anúncios',
    hero: 'Herói',
    darkMode: 'Modo escuro', lightMode: 'Modo claro',
  },
  italian: {
    progression: 'Progressione', progressionNote: '{n} doni dal livello 1 al livello massimo', perBoon: 'Per dono',
    atMax: 'Livello {n}', level: 'Livello', levels: 'Anime e sblocchi per livello', compare: 'Confronta',
    compareTitle: 'Confronto degli eroi', compareLead: 'Le statistiche di ogni eroe al livello 1, senza oggetti. Scegli una colonna per ordinare.', newsLead: 'Annunci ufficiali e note di aggiornamento di Valve, presi da Steam. Valve li pubblica solo in inglese.', newsSource: 'Testo di Valve, pubblicato su Steam in inglese.', readOnSteam: 'Leggi su Steam', allNews: 'Tutti gli annunci',
    hero: 'Eroe',
    darkMode: 'Modalità scura', lightMode: 'Modalità chiara',
  },
  polish: {
    progression: 'Rozwój', progressionNote: 'Dary od poziomu 1 do maksymalnego: {n}', perBoon: 'Za dar',
    atMax: 'Poziom {n}', level: 'Poziom', levels: 'Dusze i odblokowania według poziomu', compare: 'Porównaj',
    compareTitle: 'Porównanie bohaterów', compareLead: 'Statystyki każdego bohatera na poziomie 1, bez przedmiotów. Wybierz kolumnę, aby posortować.', newsLead: 'Oficjalne ogłoszenia i notatki do aktualizacji od Valve, pobrane ze Steam. Valve publikuje je tylko po angielsku.', newsSource: 'Tekst Valve, opublikowany na Steam po angielsku.', readOnSteam: 'Czytaj na Steam', allNews: 'Wszystkie ogłoszenia',
    hero: 'Bohater',
    darkMode: 'Tryb ciemny', lightMode: 'Tryb jasny',
  },
  czech: {
    progression: 'Postup', progressionNote: 'Dary od úrovně 1 po maximální úroveň: {n}', perBoon: 'Za dar',
    atMax: 'Úroveň {n}', level: 'Úroveň', levels: 'Duše a odemčení podle úrovně', compare: 'Porovnat',
    compareTitle: 'Porovnání hrdinů', compareLead: 'Statistiky všech hrdinů na úrovni 1, bez předmětů. Vyberte sloupec pro řazení.', newsLead: 'Oficiální oznámení a poznámky k aktualizacím od Valve, převzaté ze Steamu. Valve je zveřejňuje pouze anglicky.', newsSource: 'Text od Valve, zveřejněný na Steamu anglicky.', readOnSteam: 'Číst na Steamu', allNews: 'Všechna oznámení',
    hero: 'Hrdina',
    darkMode: 'Tmavý režim', lightMode: 'Světlý režim',
  },
  turkish: {
    progression: 'İlerleme', progressionNote: 'Seviye 1’den en yüksek seviyeye {n} lütuf', perBoon: 'Lütuf başına',
    atMax: 'Seviye {n}', level: 'Seviye', levels: 'Seviyeye göre ruhlar ve kilit açmalar', compare: 'Karşılaştır',
    compareTitle: 'Kahraman karşılaştırması', compareLead: 'Her kahramanın seviye 1’deki, eşyasız istatistikleri. Sıralamak için bir sütun seçin.', newsLead: 'Valve’ın Steam’de yayımladığı resmî duyurular ve yama notları. Valve bunları yalnızca İngilizce yayımlar.', newsSource: 'Valve’a ait metin, Steam’de İngilizce yayımlandı.', readOnSteam: 'Steam’de oku', allNews: 'Tüm duyurular',
    hero: 'Kahraman',
    darkMode: 'Koyu mod', lightMode: 'Açık mod',
  },
  indonesian: {
    progression: 'Progres', progressionNote: '{n} hadiah dari level 1 hingga level maksimum', perBoon: 'Per hadiah',
    atMax: 'Level {n}', level: 'Level', levels: 'Jiwa dan buka kunci per level', compare: 'Bandingkan',
    compareTitle: 'Perbandingan hero', compareLead: 'Statistik setiap hero di level 1, tanpa item. Pilih kolom untuk mengurutkan.', newsLead: 'Pengumuman resmi dan catatan patch dari Valve, diambil dari Steam. Valve hanya menerbitkannya dalam bahasa Inggris.', newsSource: 'Teks dari Valve, diterbitkan di Steam dalam bahasa Inggris.', readOnSteam: 'Baca di Steam', allNews: 'Semua pengumuman',
    hero: 'Hero',
    darkMode: 'Mode gelap', lightMode: 'Mode terang',
  },
  russian: {
    progression: 'Развитие', progressionNote: 'Даров с 1-го до максимального уровня: {n}', perBoon: 'За дар',
    atMax: 'Уровень {n}', level: 'Уровень', levels: 'Души и открытия по уровням', compare: 'Сравнить',
    compareTitle: 'Сравнение героев', compareLead: 'Характеристики всех героев на 1-м уровне, без предметов. Выберите столбец для сортировки.', newsLead: 'Официальные объявления и примечания к обновлениям от Valve, взятые из Steam. Valve публикует их только на английском.', newsSource: 'Текст Valve, опубликованный в Steam на английском.', readOnSteam: 'Читать в Steam', allNews: 'Все объявления',
    hero: 'Герой',
    darkMode: 'Тёмная тема', lightMode: 'Светлая тема',
  },
  ukrainian: {
    progression: 'Розвиток', progressionNote: 'Переваг від 1-го до максимального рівня: {n}', perBoon: 'За перевагу',
    atMax: 'Рівень {n}', level: 'Рівень', levels: 'Душі та відкриття за рівнями', compare: 'Порівняти',
    compareTitle: 'Порівняння героїв', compareLead: 'Характеристики всіх героїв на 1-му рівні, без предметів. Виберіть стовпець для сортування.', newsLead: 'Офіційні оголошення та примітки до оновлень від Valve, взяті зі Steam. Valve публікує їх лише англійською.', newsSource: 'Текст Valve, опублікований у Steam англійською.', readOnSteam: 'Читати в Steam', allNews: 'Усі оголошення',
    hero: 'Герой',
    darkMode: 'Темна тема', lightMode: 'Світла тема',
  },
  japanese: {
    progression: '成長', progressionNote: 'レベル1から最大レベルまでの恩恵：{n}', perBoon: '恩恵ごと',
    atMax: 'レベル{n}', level: 'レベル', levels: 'レベル別のソウルと解放', compare: '比較',
    compareTitle: 'ヒーロー比較', compareLead: 'レベル1・アイテムなしの全ヒーローのステータス。列を選ぶと並べ替えます。', newsLead: 'Valveの公式お知らせとパッチノートをSteamから掲載しています。Valveは英語でのみ公開しています。', newsSource: 'Valveによる文章。Steamで英語のまま公開されています。', readOnSteam: 'Steamで読む', allNews: 'すべてのお知らせ',
    hero: 'ヒーロー',
    darkMode: 'ダークモード', lightMode: 'ライトモード',
  },
  koreana: {
    progression: '성장', progressionNote: '레벨 1부터 최대 레벨까지 은총 {n}개', perBoon: '은총당',
    atMax: '레벨 {n}', level: '레벨', levels: '레벨별 영혼과 해금', compare: '비교',
    compareTitle: '영웅 비교', compareLead: '아이템 없이 레벨 1일 때 모든 영웅의 능력치입니다. 열을 선택하면 정렬됩니다.', newsLead: 'Steam에서 가져온 Valve의 공식 공지와 패치 노트입니다. Valve는 영어로만 게시합니다.', newsSource: 'Valve가 Steam에 영어로 게시한 글입니다.', readOnSteam: 'Steam에서 읽기', allNews: '모든 공지',
    hero: '영웅',
    darkMode: '다크 모드', lightMode: '라이트 모드',
  },
  schinese: {
    progression: '成长', progressionNote: '从 1 级到最高等级共 {n} 个恩赐', perBoon: '每个恩赐',
    atMax: '{n} 级', level: '等级', levels: '各等级的魂与解锁', compare: '对比',
    compareTitle: '英雄对比', compareLead: '所有英雄在 1 级、无物品时的属性。选择一列即可排序。', newsLead: '来自 Steam 的 Valve 官方公告与更新说明。Valve 仅以英文发布。', newsSource: 'Valve 撰写，在 Steam 上以英文发布。', readOnSteam: '在 Steam 上阅读', allNews: '全部公告',
    hero: '英雄',
    darkMode: '深色模式', lightMode: '浅色模式',
  },
  thai: {
    progression: 'การเติบโต', progressionNote: 'พร {n} ครั้งจากเลเวล 1 ถึงเลเวลสูงสุด', perBoon: 'ต่อพร',
    atMax: 'เลเวล {n}', level: 'เลเวล', levels: 'วิญญาณและการปลดล็อกตามเลเวล', compare: 'เปรียบเทียบ',
    compareTitle: 'เปรียบเทียบฮีโร่', compareLead: 'ค่าสถานะของฮีโร่ทุกตัวที่เลเวล 1 โดยไม่มีไอเท็ม เลือกคอลัมน์เพื่อจัดเรียง', newsLead: 'ประกาศอย่างเป็นทางการและบันทึกแพตช์จาก Valve ที่นำมาจาก Steam Valve เผยแพร่เป็นภาษาอังกฤษเท่านั้น', newsSource: 'ข้อความโดย Valve เผยแพร่บน Steam เป็นภาษาอังกฤษ', readOnSteam: 'อ่านบน Steam', allNews: 'ประกาศทั้งหมด',
    hero: 'ฮีโร่',
    darkMode: 'โหมดมืด', lightMode: 'โหมดสว่าง',
  },
};
