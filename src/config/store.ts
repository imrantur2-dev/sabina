/** Все данные магазина в одном месте. */
export const store = {
  name: 'Sabina Beauty Shop',
  city: 'Актобе',
  /** Google Таблица с каталогом: часть ссылки между /d/ и /edit. Пусто: каталог из src/data/catalog.ts. */
  sheetId: '1a0aHn-boo3cGRy-OeYng0n7hCy7-d6_SQ_SYlJkOPPA',
  /** Номера листов «Каталог» и «Акции»: часть адреса после gid=. */
  catalogGid: '432124078',
  promoGid: '777001',
  phone: '+7 777 329 20 20',
  /** Сюда приходят заказы. Только цифры. */
  orderWhatsapp: '77474895895',
  hours: 'Ежедневно с 10:00, без перерывов и выходных',
  shops: ['пр. Абилкайыр хана 67', 'ТРЦ Keruen City, 1 этаж', 'Алия Center, 2 этаж'],
  links: [
    { label: 'Instagram', url: 'https://www.instagram.com/sabina_beautyshop/' },
    { label: 'Бонусная карта в Telegram', url: 'https://t.me/sabinabeautyshop_bot' },
    { label: 'Магазин на Kaspi', url: 'https://l.kaspi.kz/shp/Y0Km-5lv933' },
  ],
  delivery: [
    { id: 'pickup', label: 'Самовывоз в Актобе', hint: 'Выберите магазин', ask: '' },
    { id: 'city', label: 'Доставка курьером по городу', hint: 'Стоимость уточнит менеджер', ask: 'Адрес в Актобе' },
    { id: 'kz', label: 'Доставка по РК', hint: 'Стоимость уточнит менеджер', ask: 'Город и адрес' },
  ],
}
