// Libelles de la boutique ecrits pour le site (absents des textes du jeu). Les libelles du jeu
// (onglets, paliers 1 a 4, composants, ames...) viennent de data/i18n/<langue>/ui.json.
export interface ShopStrings {
  /** Palier sans libelle dans le jeu (item_info_tier_tier5 n'existe dans aucune langue). Calque sur la forme du jeu. */
  tier: string; // {n}
  noResult: string;
  pick: string;
}

export const SHOP: Record<string, ShopStrings> = {
  english: { tier: 'T{n}', noResult: 'No item matches.', pick: 'Select an item to see its details.' },
  french: { tier: 'niv. {n}', noResult: 'Aucun objet ne correspond.', pick: 'Choisissez un objet pour voir son détail.' },
  german: { tier: 'St. {n}', noResult: 'Kein Gegenstand passt.', pick: 'Wähle einen Gegenstand, um die Details zu sehen.' },
  spanish: { tier: 'N{n}', noResult: 'Ningún objeto coincide.', pick: 'Elige un objeto para ver sus detalles.' },
  latam: { tier: 'N{n}', noResult: 'Ningún objeto coincide.', pick: 'Elige un objeto para ver sus detalles.' },
  brazilian: { tier: 'N{n}', noResult: 'Nenhum item corresponde.', pick: 'Selecione um item para ver os detalhes.' },
  italian: { tier: 'L{n}', noResult: 'Nessun oggetto corrisponde.', pick: 'Seleziona un oggetto per vederne i dettagli.' },
  polish: { tier: 'S{n}', noResult: 'Brak pasujących przedmiotów.', pick: 'Wybierz przedmiot, aby zobaczyć szczegóły.' },
  czech: { tier: '{n}. úr.', noResult: 'Žádný předmět neodpovídá.', pick: 'Vyberte předmět a zobrazte jeho podrobnosti.' },
  turkish: { tier: 'K{n}', noResult: 'Eşleşen eşya yok.', pick: 'Ayrıntıları görmek için bir eşya seçin.' },
  indonesian: { tier: 'T{n}', noResult: 'Tidak ada item yang cocok.', pick: 'Pilih item untuk melihat detailnya.' },
  russian: { tier: 'Р{n}', noResult: 'Нет подходящих предметов.', pick: 'Выберите предмет, чтобы увидеть подробности.' },
  ukrainian: { tier: 'С{n}', noResult: 'Немає відповідних предметів.', pick: 'Виберіть предмет, щоб побачити подробиці.' },
  japanese: { tier: 'T{n}', noResult: '該当するアイテムはありません。', pick: 'アイテムを選ぶと詳細が表示されます。' },
  koreana: { tier: '티어 {n}', noResult: '일치하는 아이템이 없습니다.', pick: '아이템을 선택하면 세부 정보가 표시됩니다.' },
  schinese: { tier: '{n} 级', noResult: '没有匹配的物品。', pick: '选择一件物品以查看详情。' },
  thai: { tier: 'ขั้น {n}', noResult: 'ไม่มีไอเท็มที่ตรงกัน', pick: 'เลือกไอเท็มเพื่อดูรายละเอียด' },
};
