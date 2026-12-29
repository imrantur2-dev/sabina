/**
 * Каталог, акции и категории. Цены и скидки здесь примерные.
 * Те же поля читаются из Google Таблицы: см. sheet.ts и data/catalog.csv.
 */
export const categories = [
  { id: 'face', label: 'Уход за лицом', photo: 'relief-cream' },
  { id: 'makeup', label: 'Макияж', photo: 'rosy-glow' },
  { id: 'hair', label: 'Волосы', photo: 'honey-oil' },
  { id: 'body', label: 'Тело и ванна', photo: 'bum-bum-cream' },
  { id: 'korea', label: 'Корейская косметика', photo: 'birch-sunscreen' },
  { id: 'perfume', label: 'Парфюмерия', photo: 'vanilla-28' },
  { id: 'gift', label: 'Подарочные наборы', photo: 'bum-jet-set' },
] as const
export type CategoryId = (typeof categories)[number]['id']

export const skins = ['Жирная', 'Сухая', 'Комбинированная', 'Чувствительная']
export const purposes = ['Увлажнение', 'Очищение', 'Анти-акне', 'Сияние']

/** Слайд карусели. В таблице это одна строка листа «Акции». */
export interface Promo {
  id: string
  title: string
  text: string
  cta: string
  /** Какие товары открыть по клику: название из showcases, категория или слово для поиска, например бренд. */
  show: string
  /** Название из promoColors. */
  color: string
  /** Готовая композиция («слайд-скидки»), имя файла с сайта или ссылка на фото. */
  photo: string
}
export const promos: Promo[] = [
  { id: 'promo-1', title: 'Праздничный Sale до -40% на уход', text: 'Кремы, сыворотки и SPF по сниженным ценам', cta: 'Смотреть скидки', show: 'Скидки на уход', color: 'Розовый', photo: 'слайд-скидки' },
  { id: 'promo-2', title: 'Подарочные бьюти-боксы к праздникам', text: 'Для подруги, мамы и себя', cta: 'Выбрать подарок', show: 'Подарочные наборы', color: 'Светло-розовый', photo: 'слайд-подарки' },
  { id: 'promo-3', title: '3 по цене 2 на тканевые маски', text: 'Скидка посчитается в корзине сама', cta: 'Собрать три маски', show: '3 по цене 2', color: 'Чёрный', photo: 'слайд-маски' },
  { id: 'promo-4', title: 'Новинки корейского ухода уже в Актобе', text: 'Round Lab, Medicube, Dr. Althea', cta: 'Смотреть новинки', show: 'Корейские новинки', color: 'Голубой', photo: 'слайд-корея' },
]
export const promoColors: Record<string, { bg: string; dark?: boolean }> = {
  Розовый: { bg: '#ff4d8d' },
  'Светло-розовый': { bg: '#fe92c6' },
  Чёрный: { bg: '#111111', dark: true },
  Голубой: { bg: '#a9cde4' },
  Серый: { bg: '#ececf0' },
  Красный: { bg: '#c4122f', dark: true },
  Бежевый: { bg: '#ecdccb' },
  Зелёный: { bg: '#bcd9b4' },
}
/** Готовые подборки для клика по акции. Кроме них подходят названия категорий. */
export const showcases: Record<string, (p: Product) => boolean> = {
  'Все скидки': (p) => discount(p) > 0,
  'Скидки на уход': (p) => discount(p) > 0 && !p.gift && p.categories.includes('face'),
  '3 по цене 2': (p) => !!p.threeForTwo,
  Новинки: (p) => p.badge === 'НОВИНКА',
  'Корейские новинки': (p) => p.badge === 'НОВИНКА' && p.categories.includes('korea'),
  'Сейчас в тренде': (p) => !!p.trend,
}

export type Badge = 'ХИТ' | 'ТРЕНД' | 'НОВИНКА' | 'GIFT SET'
export interface Option { name: string; price: number; old?: number; color?: string; photo?: string }
export interface Product {
  id: string
  brand: string
  name: string
  categories: CategoryId[]
  badge?: Badge
  /** Полка «Сейчас в тренде». */
  trend?: boolean
  threeForTwo?: boolean
  /** Слова, по которым товар тоже находится в поиске. */
  alias: string
  skin: string[]
  purpose: string[]
  /** Объём, если он один на все варианты. */
  volume?: string
  kind: 'Оттенок' | 'Объём' | 'Вид' | 'Аромат'
  options: Option[]
  photos: string[]
  about: string
  how: string
  gift?: { who: string; items: string[] }
  soldOut?: boolean
}

export const discount = (p: Pick<Product, 'options'>, o = p.options[0]) => (o.old && o.old > o.price ? Math.round((1 - o.price / o.old) * 100) : 0)

const all = skins
const shades = (list: [string, string, string][], price: number, old?: number): Option[] => list.map(([name, color, photo]) => ({ name, color, photo, price, old }))
const one = (name: string, price: number, old?: number): Option[] => [{ name, price, old }]

export const catalog: Product[] = [
  {
    id: 'peptide-lip-tint', brand: 'Rhode', name: 'Тинт для губ Peptide Lip Tint', categories: ['makeup'], badge: 'ХИТ', trend: true,
    alias: 'тинт блеск бальзам губы хейли бибер род', skin: all, purpose: ['Увлажнение', 'Сияние'], volume: '10 мл', kind: 'Оттенок',
    options: shades([['Ribbon', '#E58AA0', 'lip-tint-ribbon'], ['Raspberry Jelly', '#8E2150', 'lip-tint-raspberry'], ['Toast', '#B98379', 'lip-tint-toast'], ['Espresso', '#4A2A2A', 'lip-tint-espresso'], ['PB&J', '#6B2B31', 'lip-tint-pbj']], 15900),
    photos: ['lip-tint-2'], about: 'Глянцевый тинт с пептидами: даёт губам прозрачный цвет и смягчает их, как бальзам. Не липнет и легко обновляется без зеркала.', how: 'Нанесите один слой для лёгкого тона или два для насыщенного. Обновляйте в течение дня.',
  },
  {
    id: 'birch-sun-stick', brand: 'Round Lab', name: 'SPF-стик Birch Juice Sun Stick', categories: ['face', 'korea'], badge: 'ХИТ', trend: true,
    alias: 'spf 50 спф санскрин солнцезащитный стик береза раунд лаб', skin: all, purpose: ['Увлажнение'], volume: '19 г', kind: 'Объём',
    options: one('19 г', 9900), photos: ['sun-stick', 'sun-stick-2', 'sun-stick-3'], about: 'Солнцезащитный стик SPF 50+ с берёзовым соком. Помещается в сумочку, наносится без рук и удобен, чтобы обновить защиту днём.', how: 'Проведите стиком по коже 3–4 раза. Обновляйте каждые два часа на солнце.',
  },
  {
    id: 'pdrn-serum', brand: 'Medicube', name: 'Ампула PDRN Pink Peptide Serum', categories: ['face', 'korea'], badge: 'НОВИНКА', trend: true,
    alias: 'ампула сыворотка пдрн пептиды медикьюб лосось', skin: ['Сухая', 'Комбинированная', 'Чувствительная'], purpose: ['Сияние', 'Увлажнение'], volume: '30 мл', kind: 'Объём',
    options: one('30 мл', 11900, 19900), photos: ['pdrn-serum', 'pdrn-serum-2'], about: 'Розовая сыворотка с PDRN, пептидами и ниацинамидом. Выравнивает тон и делает кожу гладкой, с влажным сиянием.', how: 'Нанесите 2–3 капли на чистую кожу после тонера, утром и вечером. Сверху нанесите крем.',
  },
  {
    id: 'soft-pinch-blush', brand: 'Rare Beauty', name: 'Жидкие румяна Soft Pinch', categories: ['makeup'], badge: 'ТРЕНД', trend: true,
    alias: 'румяна блаш селена гомес рэр бьюти', skin: all, purpose: ['Сияние'], volume: '7,5 мл', kind: 'Оттенок',
    options: shades([['Hope', '#C97F7B', 'liquid-blush-hope'], ['Happy', '#E0606F', 'liquid-blush-happy'], ['Bliss', '#D98C82', 'liquid-blush-bliss'], ['Joy', '#D96A48', 'liquid-blush-joy'], ['Grateful', '#D93A3A', 'liquid-blush-grateful'], ['Worth', '#A8604F', 'liquid-blush-worth']], 16900),
    photos: ['liquid-blush-2'], about: 'Невесомые румяна с очень насыщенным пигментом: хватает одной точки на щёку. Растушёвываются пальцами и держатся весь день.', how: 'Поставьте одну-две точки на щёки и растушуйте пальцами или спонжем вверх, к вискам.',
  },
  {
    id: 'birch-sunscreen', brand: 'Round Lab', name: 'Солнцезащитный крем Birch Juice SPF 50+', categories: ['face', 'korea'], badge: 'ХИТ', trend: true,
    alias: 'spf 50 спф санскрин солнцезащитный береза раунд лаб', skin: ['Сухая', 'Комбинированная', 'Чувствительная'], purpose: ['Увлажнение'], volume: '50 мл', kind: 'Объём',
    options: one('50 мл', 7700, 10900), photos: ['birch-sunscreen', 'birch-sunscreen-2', 'birch-sunscreen-3'], about: 'Увлажняющий SPF 50+ PA++++ с берёзовым соком и гиалуроновой кислотой. Ложится как лёгкий крем, без белого следа, хорош под макияж.', how: 'Нанесите последним шагом утреннего ухода, примерно две полоски крема на лицо и шею.',
  },
  {
    id: 'relief-cream', brand: 'Dr. Althea', name: 'Крем 345 Relief Cream', categories: ['face', 'korea'], badge: 'НОВИНКА', trend: true,
    alias: 'крем успокаивающий доктор алтея 345 прыщи покраснение', skin: ['Жирная', 'Комбинированная', 'Чувствительная'], purpose: ['Анти-акне', 'Увлажнение'], volume: '50 мл', kind: 'Объём',
    options: one('50 мл', 11900), photos: ['relief-cream', 'relief-cream-2'], about: 'Лёгкий восстанавливающий крем, который успокаивает кожу после высыпаний и покраснений. Увлажняет и не оставляет жирной плёнки.', how: 'Нанесите на лицо последним шагом ухода, утром и вечером. Утром завершите SPF.',
  },
  {
    id: 'lip-sleeping-mask', brand: 'Laneige', name: 'Ночная маска для губ Lip Sleeping Mask', categories: ['face', 'korea'], badge: 'ХИТ', trend: true,
    alias: 'маска губы ланейдж ланеж бальзам', skin: all, purpose: ['Увлажнение'], volume: '20 г', kind: 'Аромат',
    options: shades([['Berry', '#D9536B', 'lip-mask-berry'], ['Peach Iced Tea', '#F0743C', 'lip-mask-peach'], ['Strawberry Shortcake', '#E8506A', 'lip-mask-strawberry'], ['Matcha Bubble Tea', '#A9C08C', 'lip-mask-matcha'], ['Taro Bubble Tea', '#B79BC4', 'lip-mask-taro']], 11900),
    photos: [], about: 'Плотный бальзам, который работает, пока вы спите: утром губы мягкие, без сухих корочек.', how: 'Нанесите щедрый слой перед сном. Утром уберите остатки салфеткой.',
  },
  {
    id: 'rosy-glow', brand: 'Dior Backstage', name: 'Румяна Rosy Glow', categories: ['makeup'], badge: 'ТРЕНД', trend: true,
    alias: 'румяна диор блаш', skin: all, purpose: ['Сияние'], volume: '4,4 г', kind: 'Оттенок',
    options: [{ name: '001 Pink', color: '#F58CC6', photo: 'rosy-glow', price: 25900 }, ...shades([['015 Cherry', '#EE4866', 'rosy-glow-cherry'], ['012 Rosewood', '#B9566B', 'rosy-glow-rosewood'], ['006 Berry', '#C64AA0', 'rosy-glow-berry'], ['063 Pink Lilac', '#E6A3DE', 'rosy-glow-lilac']], 25900)],
    photos: [], about: 'Румяна, которые подстраиваются под pH кожи и дают свой, естественный оттенок румянца. Финиш свежий, с лёгким сиянием.', how: 'Наберите немного на кисть и нанесите на яблочки щёк. Для яркости добавьте второй слой.',
  },
  {
    id: 'smore-kisses-set', brand: 'Laneige', name: "Набор для губ S'more Kisses", categories: ['gift', 'korea'], badge: 'GIFT SET',
    alias: 'подарок подруге бокс губы ланейдж новый год 8 марта', skin: all, purpose: ['Увлажнение'], volume: '2 средства', kind: 'Объём',
    options: one('2 средства', 15900, 21200), photos: ['smore-set', 'smore-set-2'], about: 'Лимитированный дуэт со вкусом десерта: ночная маска «Шоколад» и дневной бальзам «Ваниль» в праздничной коробке.', how: 'Бальзам носите днём, маску наносите на ночь.',
    gift: { who: 'Подруге', items: ['Ночная маска для губ, шоколад', 'Бальзам Lip Glowy Balm, ваниль'] },
  },
  {
    id: 'honey-wash-set', brand: 'Gisou', name: 'Набор для волос Honey Gloss Wash Day', categories: ['gift', 'hair'], badge: 'GIFT SET',
    alias: 'подарок маме бокс волосы шампунь кондиционер маска гизу', skin: [], purpose: ['Увлажнение', 'Очищение'], volume: '4 предмета', kind: 'Объём',
    options: one('4 предмета', 55900, 74500), photos: ['honey-wash-set'], about: 'Полный медовый уход: шампунь, кондиционер и маска в полных размерах, а ещё мягкое полотенце для волос. Волосы гладкие и блестящие.', how: 'Вымойте волосы шампунем, нанесите маску на 5–10 минут, затем кондиционер. Промокните полотенцем.',
    gift: { who: 'Маме', items: ['Шампунь 250 мл', 'Маска 230 мл', 'Кондиционер 200 мл', 'Полотенце для волос'] },
  },
  {
    id: 'bum-bum-jet-set', brand: 'Sol de Janeiro', name: 'Дорожный набор Bum Bum Jet Set', categories: ['gift', 'body'], badge: 'GIFT SET',
    alias: 'подарок себе бокс тело крем гель мист сол де жанейро', skin: all, purpose: ['Увлажнение'], volume: '3 мини', kind: 'Объём',
    options: one('3 мини', 18900, 27000), photos: ['bum-jet-set', 'bum-jet-set-2'], about: 'Три мини-версии с ароматом фисташки, ванили и солёной карамели в яркой косметичке. Можно взять в ручную кладь.', how: 'Гель для душа, затем крем на влажную кожу и мист как последний штрих.',
    gift: { who: 'Себе', items: ['Крем Bum Bum', 'Гель для душа', 'Мист Cheirosa 62'] },
  },
  {
    id: 'zero-pore-pad', brand: 'Medicube', name: 'Пэды для пор Zero Pore Pad 2.0', categories: ['face', 'korea'], badge: 'НОВИНКА',
    alias: 'пэды диски кислоты поры aha bha медикьюб черные точки', skin: ['Жирная', 'Комбинированная'], purpose: ['Очищение', 'Анти-акне'], volume: '70 шт', kind: 'Объём',
    options: one('70 шт', 11200, 14900), photos: ['zero-pore-pad', 'zero-pore-pad-2'], about: 'Пропитанные диски с AHA и BHA: рельефной стороной отшелушивают, гладкой успокаивают. Поры выглядят чище и меньше.', how: 'Протрите лицо рельефной стороной, затем гладкой. Начните с 2–3 раз в неделю, днём обязателен SPF.',
  },
  {
    id: 'dokdo-toner', brand: 'Round Lab', name: 'Тонер 1025 Dokdo Toner', categories: ['face', 'korea'],
    alias: 'тоник раунд лаб докдо', skin: all, purpose: ['Очищение', 'Увлажнение'], kind: 'Объём',
    options: [{ name: '200 мл', price: 8900, photo: 'dokdo-toner' }, { name: '500 мл', price: 15900, photo: 'dokdo-toner-500' }],
    photos: ['dokdo-toner-2'], about: 'Мягкий тонер на морской воде с минералами. Убирает остатки умывания, освежает и готовит кожу к сыворотке.', how: 'После умывания протрите лицо ватным диском или нанесите ладонями.',
  },
  {
    id: 'effaclar-gel', brand: 'La Roche-Posay', name: 'Очищающий гель Effaclar', categories: ['face'],
    alias: 'умывалка пенка гель ля рош позе эфаклар прыщи', skin: ['Жирная', 'Комбинированная', 'Чувствительная'], purpose: ['Очищение', 'Анти-акне'], kind: 'Объём',
    options: [{ name: '200 мл', price: 7500, old: 9900, photo: 'effaclar-gel' }, { name: '400 мл', price: 11900, old: 14900, photo: 'effaclar-gel-400' }],
    photos: [], about: 'Гель для умывания жирной и склонной к высыпаниям кожи. Снимает лишний блеск без мыла и не стягивает.', how: 'Вспеньте с водой, помассируйте лицо и смойте. Утром и вечером.',
  },
  {
    id: 'collagen-mask', brand: 'Biodance', name: 'Гидрогелевая маска Bio-Collagen Real Deep', categories: ['face', 'korea'], badge: 'ХИТ', threeForTwo: true,
    alias: 'тканевая маска коллаген биоданс ночная', skin: ['Сухая', 'Комбинированная', 'Чувствительная'], purpose: ['Увлажнение', 'Сияние'], volume: '1 шт', kind: 'Объём',
    options: one('1 шт', 3500), photos: ['collagen-mask', 'collagen-mask-2'], about: 'Маска, которая становится прозрачной, когда отдаёт сыворотку коже. Утром лицо выглядит отдохнувшим и плотным.', how: 'Держите на чистом лице 3–4 часа или всю ночь. Снимите, когда маска станет прозрачной.',
  },
  {
    id: 'mediheal-mask', brand: 'Mediheal', name: 'Тканевая маска Essential Mask', categories: ['face', 'korea'], threeForTwo: true,
    alias: 'тканевая маска чайное дерево коллаген медихил', skin: all, purpose: ['Увлажнение', 'Анти-акне'], volume: '1 шт', kind: 'Вид',
    options: [{ name: 'Чайное дерево', price: 990, photo: 'teatree-mask' }, { name: 'Коллаген', price: 990, photo: 'collagen-essential' }],
    photos: ['teatree-mask-2'], about: 'Маска на каждый день. С чайным деревом успокаивает высыпания, с коллагеном увлажняет и разглаживает.', how: 'Наложите на чистую кожу на 15–20 минут, остатки сыворотки вбейте пальцами.',
  },
  {
    id: 'honey-oil', brand: 'Gisou', name: 'Масло для волос Honey Infused Hair Oil', categories: ['hair'], badge: 'ТРЕНД',
    alias: 'масло мед гизу кончики блеск', skin: [], purpose: ['Сияние', 'Увлажнение'], kind: 'Объём',
    options: [{ name: '50 мл', price: 29900, photo: 'honey-oil' }, { name: '20 мл', price: 15900, photo: 'honey-oil-20' }],
    photos: ['honey-oil-2'], about: 'Масло с мёдом для блеска и гладкости. Смягчает сухие кончики и не утяжеляет.', how: 'Распределите 2–3 капли по влажным или сухим волосам от середины к кончикам.',
  },
  {
    id: 'bum-bum-cream', brand: 'Sol de Janeiro', name: 'Крем для тела Brazilian Bum Bum', categories: ['body'], badge: 'ХИТ',
    alias: 'крем тело упругость сол де жанейро бум бум', skin: all, purpose: ['Увлажнение', 'Сияние'], kind: 'Объём',
    options: [{ name: '240 мл', price: 27900, photo: 'bum-bum-cream' }, { name: '75 мл', price: 13900, photo: 'bum-bum-cream-75' }],
    photos: ['bum-bum-cream-2'], about: 'Быстро впитывается, делает кожу гладкой и слегка мерцающей. Пахнет фисташкой, ванилью и солёной карамелью.', how: 'Нанесите круговыми движениями на бёдра, живот и руки после душа.',
  },
  {
    id: 'cheirosa-68', brand: 'Sol de Janeiro', name: 'Мист для тела и волос Cheirosa 68', categories: ['perfume', 'body'], badge: 'ТРЕНД',
    alias: 'мист спрей духи сол де жанейро питахайя жасмин', skin: [], purpose: [], kind: 'Объём',
    options: [{ name: '240 мл', price: 19900, photo: 'cheirosa-mist' }, { name: '90 мл', price: 13900, photo: 'cheirosa-mist-90' }],
    photos: ['cheirosa-mist-2'], about: 'Лёгкий цветочно-фруктовый аромат: питахайя, жасмин и морской воздух. Можно наносить на тело, волосы и одежду.', how: 'Распылите с расстояния 15–20 см. Обновляйте, когда захочется.',
  },
  {
    id: 'vanilla-28', brand: 'Kayali', name: 'Парфюмерная вода Vanilla 28', categories: ['perfume'],
    alias: 'духи ваниль каяли худа', skin: [], purpose: [], kind: 'Объём',
    options: [{ name: '50 мл', price: 49900, photo: 'vanilla-28-50' }, { name: '100 мл', price: 69900, photo: 'vanilla-28' }],
    photos: ['vanilla-28-2'], about: 'Тёплая ваниль с тростниковым сахаром, жасмином и амброй. Хороша и сама по себе, и в сочетании с другими ароматами.', how: 'Нанесите на запястья, шею и за уши. Не растирайте.',
  },
]
