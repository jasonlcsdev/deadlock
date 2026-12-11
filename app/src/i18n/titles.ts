/** Titres des pages (balise title et apercus de partage) : le nom du jeu et les mots que l'on cherche. {n} = nom. */
export interface Titles {
  home: string; heroes: string; hero: string; compare: string; items: string; item: string;
  stats: string; tiers: string; map: string; news: string;
}

export const TITLES: Record<string, Titles> = {
  english: {
    home: 'Deadlock Companion: wiki, tier list, map and stats', heroes: 'Deadlock heroes: stats and abilities',
    hero: '{n}: Deadlock abilities, stats and win rate', compare: 'Compare Deadlock heroes',
    items: 'Deadlock items: shop, costs and stats', item: '{n}: Deadlock item stats and cost',
    stats: 'Deadlock stats: hero win and pick rates', tiers: 'Deadlock tier list: best heroes by rank',
    map: 'Deadlock map: objectives, camps and ziplines', news: 'Deadlock patch notes and news',
  },
  french: {
    home: 'Deadlock Companion : wiki, tier list, carte et stats', heroes: 'Héros de Deadlock : statistiques et capacités',
    hero: '{n} : capacités, stats et taux de victoire (Deadlock)', compare: 'Comparer les héros de Deadlock',
    items: 'Objets de Deadlock : boutique, prix et stats', item: '{n} : objet de Deadlock, stats et prix',
    stats: 'Stats Deadlock : taux de victoire et de sélection', tiers: 'Tier list Deadlock : meilleurs héros par rang',
    map: 'Carte de Deadlock : objectifs, camps et tyroliennes', news: 'Notes de patch et actus de Deadlock',
  },
  german: {
    home: 'Deadlock Companion: Wiki, Tier-List, Karte und Statistiken', heroes: 'Deadlock-Helden: Werte und Fähigkeiten',
    hero: '{n}: Fähigkeiten, Werte und Siegrate (Deadlock)', compare: 'Deadlock-Helden vergleichen',
    items: 'Deadlock-Items: Shop, Kosten und Werte', item: '{n}: Deadlock-Item, Werte und Kosten',
    stats: 'Deadlock-Statistiken: Sieg- und Pickraten', tiers: 'Deadlock Tier-List: die besten Helden nach Rang',
    map: 'Deadlock-Karte: Ziele, Camps und Seilrutschen', news: 'Deadlock: Patchnotes und Neuigkeiten',
  },
  spanish: {
    home: 'Deadlock Companion: wiki, tier list, mapa y estadísticas', heroes: 'Héroes de Deadlock: estadísticas y habilidades',
    hero: '{n}: habilidades, estadísticas y victorias (Deadlock)', compare: 'Comparar héroes de Deadlock',
    items: 'Objetos de Deadlock: tienda, precios y estadísticas', item: '{n}: objeto de Deadlock, datos y precio',
    stats: 'Estadísticas de Deadlock: victorias y selección', tiers: 'Tier list de Deadlock: mejores héroes por rango',
    map: 'Mapa de Deadlock: objetivos, campamentos y tirolinas', news: 'Notas de parche y noticias de Deadlock',
  },
  latam: {
    home: 'Deadlock Companion: wiki, tier list, mapa y estadísticas', heroes: 'Héroes de Deadlock: estadísticas y habilidades',
    hero: '{n}: habilidades, estadísticas y victorias (Deadlock)', compare: 'Comparar héroes de Deadlock',
    items: 'Objetos de Deadlock: tienda, precios y estadísticas', item: '{n}: objeto de Deadlock, datos y precio',
    stats: 'Estadísticas de Deadlock: victorias y selección', tiers: 'Tier list de Deadlock: mejores héroes por rango',
    map: 'Mapa de Deadlock: objetivos, campamentos y tirolesas', news: 'Notas de parche y noticias de Deadlock',
  },
  brazilian: {
    home: 'Deadlock Companion: wiki, tier list, mapa e estatísticas', heroes: 'Heróis de Deadlock: atributos e habilidades',
    hero: '{n}: habilidades, atributos e vitórias (Deadlock)', compare: 'Comparar heróis de Deadlock',
    items: 'Itens de Deadlock: loja, preços e atributos', item: '{n}: item de Deadlock, atributos e preço',
    stats: 'Estatísticas de Deadlock: vitórias e escolhas', tiers: 'Tier list de Deadlock: melhores heróis por ranque',
    map: 'Mapa de Deadlock: objetivos, acampamentos e tirolesas', news: 'Notas de atualização e novidades de Deadlock',
  },
  italian: {
    home: 'Deadlock Companion: wiki, tier list, mappa e statistiche', heroes: 'Eroi di Deadlock: statistiche e abilità',
    hero: '{n}: abilità, statistiche e vittorie (Deadlock)', compare: 'Confronta gli eroi di Deadlock',
    items: 'Oggetti di Deadlock: negozio, costi e statistiche', item: '{n}: oggetto di Deadlock, statistiche e costo',
    stats: 'Statistiche di Deadlock: vittorie e scelte', tiers: 'Tier list di Deadlock: i migliori eroi per grado',
    map: 'Mappa di Deadlock: obiettivi, accampamenti e zipline', news: 'Note delle patch e notizie di Deadlock',
  },
  polish: {
    home: 'Deadlock Companion: wiki, tier lista, mapa i statystyki', heroes: 'Bohaterowie Deadlock: statystyki i umiejętności',
    hero: '{n}: umiejętności, statystyki i wygrane (Deadlock)', compare: 'Porównaj bohaterów Deadlock',
    items: 'Przedmioty w Deadlock: sklep, ceny i statystyki', item: '{n}: przedmiot z Deadlock, statystyki i cena',
    stats: 'Statystyki Deadlock: wygrane i wybory bohaterów', tiers: 'Tier lista Deadlock: najlepsi bohaterowie wg rangi',
    map: 'Mapa Deadlock: cele, obozy i liny', news: 'Deadlock: opisy aktualizacji i nowości',
  },
  czech: {
    home: 'Deadlock Companion: wiki, tier list, mapa a statistiky', heroes: 'Hrdinové Deadlocku: statistiky a schopnosti',
    hero: '{n}: schopnosti, statistiky a výhry (Deadlock)', compare: 'Porovnání hrdinů Deadlocku',
    items: 'Předměty v Deadlocku: obchod, ceny a statistiky', item: '{n}: předmět z Deadlocku, statistiky a cena',
    stats: 'Statistiky Deadlocku: výhry a výběry hrdinů', tiers: 'Tier list Deadlocku: nejlepší hrdinové podle hodnosti',
    map: 'Mapa Deadlocku: cíle, tábory a lanovky', news: 'Deadlock: poznámky k patchům a novinky',
  },
  turkish: {
    home: 'Deadlock Companion: wiki, tier list, harita ve istatistik', heroes: 'Deadlock kahramanları: değerler ve yetenekler',
    hero: '{n}: Deadlock yetenekleri, değerleri ve kazanma oranı', compare: 'Deadlock kahramanlarını karşılaştır',
    items: 'Deadlock eşyaları: mağaza, fiyatlar ve değerler', item: '{n}: Deadlock eşyası, değerleri ve fiyatı',
    stats: 'Deadlock istatistikleri: kazanma ve seçilme oranları', tiers: 'Deadlock tier list: rütbeye göre en iyi kahramanlar',
    map: 'Deadlock haritası: hedefler, kamplar ve teleferik hatları', news: 'Deadlock yama notları ve haberleri',
  },
  indonesian: {
    home: 'Deadlock Companion: wiki, tier list, peta, dan statistik', heroes: 'Hero Deadlock: statistik dan kemampuan',
    hero: '{n}: kemampuan, statistik, dan rasio menang (Deadlock)', compare: 'Bandingkan hero Deadlock',
    items: 'Item Deadlock: toko, harga, dan statistik', item: '{n}: item Deadlock, statistik dan harga',
    stats: 'Statistik Deadlock: rasio menang dan dipilih', tiers: 'Tier list Deadlock: hero terbaik per peringkat',
    map: 'Peta Deadlock: objektif, camp, dan zipline', news: 'Catatan patch dan berita Deadlock',
  },
  russian: {
    home: 'Deadlock Companion: вики, тир-лист, карта и статистика', heroes: 'Герои Deadlock: характеристики и способности',
    hero: '{n}: способности, характеристики и винрейт (Deadlock)', compare: 'Сравнение героев Deadlock',
    items: 'Предметы Deadlock: магазин, цены и характеристики', item: '{n}: предмет Deadlock, свойства и цена',
    stats: 'Статистика Deadlock: винрейт и пикрейт героев', tiers: 'Тир-лист Deadlock: лучшие герои по рангам',
    map: 'Карта Deadlock: цели, лагеря и тросы', news: 'Патчноуты и новости Deadlock',
  },
  ukrainian: {
    home: 'Deadlock Companion: вікі, тир-лист, мапа й статистика', heroes: 'Герої Deadlock: характеристики та здібності',
    hero: '{n}: здібності, характеристики та вінрейт (Deadlock)', compare: 'Порівняння героїв Deadlock',
    items: 'Предмети Deadlock: крамниця, ціни та характеристики', item: '{n}: предмет Deadlock, властивості та ціна',
    stats: 'Статистика Deadlock: вінрейт і пікрейт героїв', tiers: 'Тир-лист Deadlock: найкращі герої за рангами',
    map: 'Мапа Deadlock: цілі, табори та троси', news: 'Патчноути й новини Deadlock',
  },
  japanese: {
    home: 'Deadlock Companion：Wiki・ティアリスト・マップ・統計', heroes: 'Deadlockのヒーロー一覧：ステータスとアビリティ',
    hero: '{n}：アビリティ・ステータス・勝率（Deadlock）', compare: 'Deadlockのヒーロー比較',
    items: 'Deadlockのアイテム：ショップ・価格・性能', item: '{n}：Deadlockのアイテム性能と価格',
    stats: 'Deadlock統計：ヒーローの勝率と使用率', tiers: 'Deadlockティアリスト：ランク別の最強ヒーロー',
    map: 'Deadlockマップ：目標・キャンプ・ジップライン', news: 'Deadlockのパッチノートとニュース',
  },
  koreana: {
    home: 'Deadlock Companion: 위키, 티어 목록, 지도, 통계', heroes: 'Deadlock 영웅: 능력치와 스킬',
    hero: '{n}: Deadlock 스킬, 능력치, 승률', compare: 'Deadlock 영웅 비교',
    items: 'Deadlock 아이템: 상점, 가격, 효과', item: '{n}: Deadlock 아이템 효과와 가격',
    stats: 'Deadlock 통계: 영웅 승률과 선택률', tiers: 'Deadlock 티어 목록: 랭크별 최고의 영웅',
    map: 'Deadlock 지도: 목표, 캠프, 짚라인', news: 'Deadlock 패치 노트와 소식',
  },
  schinese: {
    home: 'Deadlock Companion：维基、强度榜、地图与数据', heroes: 'Deadlock 英雄：属性与技能',
    hero: '{n}：Deadlock 技能、属性与胜率', compare: 'Deadlock 英雄对比',
    items: 'Deadlock 装备：商店、价格与属性', item: '{n}：Deadlock 装备属性与价格',
    stats: 'Deadlock 数据：英雄胜率与出场率', tiers: 'Deadlock 英雄强度榜：各段位最强英雄',
    map: 'Deadlock 地图：目标、营地与滑索', news: 'Deadlock 更新说明与新闻',
  },
  thai: {
    home: 'Deadlock Companion: วิกิ เทียร์ลิสต์ แผนที่ และสถิติ', heroes: 'ฮีโร่ใน Deadlock: ค่าสถานะและสกิล',
    hero: '{n}: สกิล ค่าสถานะ และอัตราชนะ (Deadlock)', compare: 'เปรียบเทียบฮีโร่ Deadlock',
    items: 'ไอเทมใน Deadlock: ร้านค้า ราคา และค่าสถานะ', item: '{n}: ไอเทม Deadlock ค่าสถานะและราคา',
    stats: 'สถิติ Deadlock: อัตราชนะและอัตราการเลือก', tiers: 'เทียร์ลิสต์ Deadlock: ฮีโร่ที่ดีที่สุดตามแรงก์',
    map: 'แผนที่ Deadlock: เป้าหมาย แคมป์ และซิปไลน์', news: 'บันทึกแพตช์และข่าว Deadlock',
  },
};
