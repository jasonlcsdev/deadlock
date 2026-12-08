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
  hero: string;
}

export const MORE: Record<string, MoreStrings> = {
  english: {
    progression: 'Progression', progressionNote: '{n} Boons from level 1 to the maximum level', perBoon: 'Per Boon',
    atMax: 'Level {n}', level: 'Level', levels: 'Souls and unlocks by level', compare: 'Compare',
    compareTitle: 'Hero comparison', compareLead: 'Stats of every hero at level 1, without items. Select a column to sort.', hero: 'Hero',
  },
  french: {
    progression: 'Progression', progressionNote: '{n} Oboles du niveau 1 au niveau maximal', perBoon: 'Par Obole',
    atMax: 'Niveau {n}', level: 'Niveau', levels: 'Âmes et déblocages par niveau', compare: 'Comparer',
    compareTitle: 'Comparatif des héros', compareLead: 'Les statistiques de chaque héros au niveau 1, sans objets. Choisissez une colonne pour trier.', hero: 'Héros',
  },
  german: {
    progression: 'Fortschritt', progressionNote: '{n} Gaben von Stufe 1 bis zur Höchststufe', perBoon: 'Pro Gabe',
    atMax: 'Stufe {n}', level: 'Stufe', levels: 'Seelen und Freischaltungen nach Stufe', compare: 'Vergleichen',
    compareTitle: 'Heldenvergleich', compareLead: 'Die Werte aller Helden auf Stufe 1, ohne Gegenstände. Wähle eine Spalte zum Sortieren.', hero: 'Held',
  },
  spanish: {
    progression: 'Progresión', progressionNote: '{n} obsequios del nivel 1 al nivel máximo', perBoon: 'Por obsequio',
    atMax: 'Nivel {n}', level: 'Nivel', levels: 'Almas y desbloqueos por nivel', compare: 'Comparar',
    compareTitle: 'Comparativa de héroes', compareLead: 'Estadísticas de cada héroe en el nivel 1, sin objetos. Elige una columna para ordenar.', hero: 'Héroe',
  },
  latam: {
    progression: 'Progresión', progressionNote: '{n} obsequios del nivel 1 al nivel máximo', perBoon: 'Por obsequio',
    atMax: 'Nivel {n}', level: 'Nivel', levels: 'Almas y desbloqueos por nivel', compare: 'Comparar',
    compareTitle: 'Comparación de héroes', compareLead: 'Estadísticas de cada héroe en el nivel 1, sin objetos. Elige una columna para ordenar.', hero: 'Héroe',
  },
  brazilian: {
    progression: 'Progressão', progressionNote: '{n} bênçãos do nível 1 ao nível máximo', perBoon: 'Por bênção',
    atMax: 'Nível {n}', level: 'Nível', levels: 'Almas e desbloqueios por nível', compare: 'Comparar',
    compareTitle: 'Comparação de heróis', compareLead: 'Atributos de cada herói no nível 1, sem itens. Escolha uma coluna para ordenar.', hero: 'Herói',
  },
  italian: {
    progression: 'Progressione', progressionNote: '{n} doni dal livello 1 al livello massimo', perBoon: 'Per dono',
    atMax: 'Livello {n}', level: 'Livello', levels: 'Anime e sblocchi per livello', compare: 'Confronta',
    compareTitle: 'Confronto degli eroi', compareLead: 'Le statistiche di ogni eroe al livello 1, senza oggetti. Scegli una colonna per ordinare.', hero: 'Eroe',
  },
  polish: {
    progression: 'Rozwój', progressionNote: 'Dary od poziomu 1 do maksymalnego: {n}', perBoon: 'Za dar',
    atMax: 'Poziom {n}', level: 'Poziom', levels: 'Dusze i odblokowania według poziomu', compare: 'Porównaj',
    compareTitle: 'Porównanie bohaterów', compareLead: 'Statystyki każdego bohatera na poziomie 1, bez przedmiotów. Wybierz kolumnę, aby posortować.', hero: 'Bohater',
  },
  czech: {
    progression: 'Postup', progressionNote: 'Dary od úrovně 1 po maximální úroveň: {n}', perBoon: 'Za dar',
    atMax: 'Úroveň {n}', level: 'Úroveň', levels: 'Duše a odemčení podle úrovně', compare: 'Porovnat',
    compareTitle: 'Porovnání hrdinů', compareLead: 'Statistiky všech hrdinů na úrovni 1, bez předmětů. Vyberte sloupec pro řazení.', hero: 'Hrdina',
  },
  turkish: {
    progression: 'İlerleme', progressionNote: 'Seviye 1’den en yüksek seviyeye {n} lütuf', perBoon: 'Lütuf başına',
    atMax: 'Seviye {n}', level: 'Seviye', levels: 'Seviyeye göre ruhlar ve kilit açmalar', compare: 'Karşılaştır',
    compareTitle: 'Kahraman karşılaştırması', compareLead: 'Her kahramanın seviye 1’deki, eşyasız istatistikleri. Sıralamak için bir sütun seçin.', hero: 'Kahraman',
  },
  indonesian: {
    progression: 'Progres', progressionNote: '{n} hadiah dari level 1 hingga level maksimum', perBoon: 'Per hadiah',
    atMax: 'Level {n}', level: 'Level', levels: 'Jiwa dan buka kunci per level', compare: 'Bandingkan',
    compareTitle: 'Perbandingan hero', compareLead: 'Statistik setiap hero di level 1, tanpa item. Pilih kolom untuk mengurutkan.', hero: 'Hero',
  },
  russian: {
    progression: 'Развитие', progressionNote: 'Даров с 1-го до максимального уровня: {n}', perBoon: 'За дар',
    atMax: 'Уровень {n}', level: 'Уровень', levels: 'Души и открытия по уровням', compare: 'Сравнить',
    compareTitle: 'Сравнение героев', compareLead: 'Характеристики всех героев на 1-м уровне, без предметов. Выберите столбец для сортировки.', hero: 'Герой',
  },
  ukrainian: {
    progression: 'Розвиток', progressionNote: 'Переваг від 1-го до максимального рівня: {n}', perBoon: 'За перевагу',
    atMax: 'Рівень {n}', level: 'Рівень', levels: 'Душі та відкриття за рівнями', compare: 'Порівняти',
    compareTitle: 'Порівняння героїв', compareLead: 'Характеристики всіх героїв на 1-му рівні, без предметів. Виберіть стовпець для сортування.', hero: 'Герой',
  },
  japanese: {
    progression: '成長', progressionNote: 'レベル1から最大レベルまでの恩恵：{n}', perBoon: '恩恵ごと',
    atMax: 'レベル{n}', level: 'レベル', levels: 'レベル別のソウルと解放', compare: '比較',
    compareTitle: 'ヒーロー比較', compareLead: 'レベル1・アイテムなしの全ヒーローのステータス。列を選ぶと並べ替えます。', hero: 'ヒーロー',
  },
  koreana: {
    progression: '성장', progressionNote: '레벨 1부터 최대 레벨까지 은총 {n}개', perBoon: '은총당',
    atMax: '레벨 {n}', level: '레벨', levels: '레벨별 영혼과 해금', compare: '비교',
    compareTitle: '영웅 비교', compareLead: '아이템 없이 레벨 1일 때 모든 영웅의 능력치입니다. 열을 선택하면 정렬됩니다.', hero: '영웅',
  },
  schinese: {
    progression: '成长', progressionNote: '从 1 级到最高等级共 {n} 个恩赐', perBoon: '每个恩赐',
    atMax: '{n} 级', level: '等级', levels: '各等级的魂与解锁', compare: '对比',
    compareTitle: '英雄对比', compareLead: '所有英雄在 1 级、无物品时的属性。选择一列即可排序。', hero: '英雄',
  },
  thai: {
    progression: 'การเติบโต', progressionNote: 'พร {n} ครั้งจากเลเวล 1 ถึงเลเวลสูงสุด', perBoon: 'ต่อพร',
    atMax: 'เลเวล {n}', level: 'เลเวล', levels: 'วิญญาณและการปลดล็อกตามเลเวล', compare: 'เปรียบเทียบ',
    compareTitle: 'เปรียบเทียบฮีโร่', compareLead: 'ค่าสถานะของฮีโร่ทุกตัวที่เลเวล 1 โดยไม่มีไอเท็ม เลือกคอลัมน์เพื่อจัดเรียง', hero: 'ฮีโร่',
  },
};
