import type { Messages } from "./en";

const uz: Messages = {
  meta: {
    title: "Seasonal: O‘zbekistonda chang‘i va snoubord",
    description: "Amirsoy bugun ishlayaptimi, kim o‘rgatadi va boshqa rayderlarning jihozlari. Bepul, hamjamiyat kuchi bilan.",
  },
  nav: { trips: "Safarlar", meNew: "Sahifam, {n} ta yangi bildirishnoma", sendShort: "Xabar", news: "Yangiliklar", articles: "Maqolalar", learn: "O‘rganish", sale: "Savdo", send: "Xabar berish", join: "Qo‘shilish", me: "Sahifam", ask: "So‘rash", pages: "Sahifalar", language: "Til", skip: "Asosiy qismga o‘tish" },
  common: {
    som: "so‘m", back: "Orqaga", save: "Saqlash", saving: "Saqlanmoqda", cancel: "Bekor qilish", delete: "O‘chirish", close: "Yopish", loading: "Yuklanmoqda", retry: "Qayta urinish",
    share: "Ulashish", copied: "Havola nusxalandi", showPhone: "Telefonni ko‘rsatish", call: "Qo‘ng‘iroq qilish", telegram: "Telegram", complain: "Shikoyat qilish", optional: "ixtiyoriy", all: "Hammasi",
    loginToVote: "Ovoz berish uchun hisob kerak: ism va parol.", error: "Yuklab bo‘lmadi.", sure: "Aniqmi?", min: "{n} daqiqa oldin", edit: "O‘zgartirish",
  },
  news: {
    allArticles: "Barcha maqolalar", title: "Amirsoy hozir", quiet: "Rayderlardan ogohlantirish yo‘q.", quietText: "Bu hammasi ochiq degani emas. Yo‘lga chiqishdan oldin kurortga qo‘ng‘iroq qiling va ko‘rganingizni boshqalarga ayting.",
    news: "Yangiliklar", noNews: "Hozircha tasdiqlangan yangilik yo‘q. Birinchisini yuboring.", cams: "Veb-kameralar", hours: "Ko‘targichlar {riders}", noLogin: "Ogohlantirish uchun hisob shart emas.",
  },
  alert: {
    unconfirmed: "Tasdiqlanmagan, {needed} tadan {n}", confirmed: "{n} kishi tasdiqladi", confirm: "Bu rost", mine: "Siz tasdiqladingiz", until: "{time} gacha",
    severity: { info: "Ma’lumot", warning: "Ehtiyot bo‘ling", danger: "Yopiq yoki xavfli" }, rider: "rayder",
  },
  ask5: {
    title: "Shikoyat to‘g‘rimi?", text: "“{title}” ustidan shikoyat: {reason}", yes: "Ha, olib tashlansin", no: "Yo‘q, qolsin", count: "Olib tashlashga {needed} tadan {n} ovoz",
    reason: "Nimasi noto‘g‘ri?", placeholder: "Yolg‘on: ko‘targich ishlayapti", send: "Boshqalardan so‘rash", sent: "Endi boshqalardan so‘raymiz. Besh ovoz bo‘lsa, egasi ko‘rguncha yashiriladi.", thanks: "Ovozingiz hisobga olindi.",
  },
  trip: {
    title: "Amirsoyga birga", lead: "Safar oching yoki boshqasiga qo‘shiling. Kim borishini safarni ochgan odam hal qiladi.", open: "Safar ochish", mine: "Safarlarim", others: "Ochiq safarlar", next: "Yaqin safarlar", all: "Barcha safarlar",
    empty: "Hozircha ochiq safar yo‘q. Birinchisini oching, boshqalar sizni topadi.", onlySeats: "Mashinada joy bor", noSeats: "Hozir bo‘sh joyi bor safar yo‘q.",
    people: "{n}/{size} kishi", cars: "{n, plural, =0 {hali mashina yo‘q} other {# ta mashina}}", seats: "{n, plural, =0 {bo‘sh joy yo‘q} other {# ta bo‘sh joy}}", need: "{n} kishiga joy kerak",
    full: "Guruh to‘lgan", fullOwner: "Guruh to‘lgan. Yana odam olish uchun uni kattalashtiring.", requestsN: "{n} ta so‘rov", status: { owner: "Sizning safaringiz", member: "Siz guruhdasiz", asked: "Javob kutilmoqda", declined: "Qabul qilinmadi" },
    sat: "Shanba", sun: "Yakshanba", where: "Qayerda uchrashasiz?", whereHint: "Chilonzor metrosi, chiqish yonida", size: "Guruhda necha kishi, siz bilan birga", carLabel: "Mashina", car: "Mashinam bor", noCar: "Menga joy kerak", freeSeats: "Necha kishini olib ketaman", note: "Izoh", noteHint: "17:00 da qaytamiz, benzinni bo‘lishamiz", publish: "Safarni ochish",
    needAccount: "Guruh kim borishini bilishi uchun hisob kerak.", guest: "Kim borishini ko‘rish va so‘rov yuborish uchun Seasonalga qo‘shiling.",
    ask: "Qo‘shilishni so‘rash", askText: "Safar egasi sahifangiz, telefon va Telegramingizni ko‘radi va hal qiladi. Qabul qilsa, ularni guruh ham ko‘radi.", message: "O‘zingiz haqingizda bir-ikki so‘z", messageHint: "Ko‘k trassalarda uchaman, Chilonzordan chiqaman", send: "So‘rov yuborish", notNow: "Hozir emas", sent: "So‘rov yuborildi. Javob sahifangizda ko‘rinadi.", takeBack: "So‘rovni qaytarib olish", declinedText: "Safar egasi bu so‘rovni qabul qilmadi.",
    noContact: "Guruh siz bilan bog‘lana olishi uchun sahifangizga telefon yoki Telegram qo‘shing.", toProfile: "Sahifamni ochish", requests: "Qo‘shilmoqchi", accept: "Qabul qilish", decline: "Rad etish", group: "Guruh", owner: "Egasi", you: "Siz", inText: "Telefon va Telegramlarni faqat shu guruh ko‘radi.",
    remove: "Guruhdan chiqarish", leave: "Guruhdan chiqish", cancel: "Safarni bekor qilish", edit: "Safarni o‘zgartirish", withCar: "Mashinasi bor, {n, plural, =0 {boshqaga joy yo‘q} other {# kishini oladi}}", withoutCar: "Mashinada joy kerak", myCar: "Mashinam",
    ski: "{n, plural, =0 {Chang‘ida birinchi yil} other {Chang‘ida # yil}}", snowboard: "{n, plural, =0 {Snoubordda birinchi yil} other {Snoubordda # yil}}",
  },
  when: { when: "Qachon", date: "Sana", time: "Vaqt", hour: "Soat", minute: "Daqiqa", today: "Bugun", tomorrow: "Ertaga", done: "Tayyor" },
  notice: { yes: "Ha", no: "Yo‘q", more2: "yana {n} ta", nowIn: "{actor} guruhda.", title: "Bildirishnomalar", more: "Yana ko‘rsatish", asked: "{actor} safaringizga qo‘shilmoqchi", accepted: "{actor} sizni guruhga qabul qildi", declined: "{actor} so‘rovingizni qabul qilmadi", removed: "{actor} sizni guruhdan chiqardi", left: "{actor} safaringizdan chiqdi", changed: "{actor} vaqt yoki joyni o‘zgartirdi", cancelled: "{actor} safarni bekor qildi" },
  telegram: { title: "Telegramda bildirishnomalar", text: "Safaringizga kim qo‘shilmoqchi va sizni guruhga olishdimi, darhol bilasiz. Ha yoki Yo‘q deb o‘sha yerning o‘zida javob berasiz.", connect: "Telegramni ulash", press: "Telegramda Start tugmasini bosing. Bu sahifa o‘zi yangilanadi.", on: "Ulandi. Bildirishnomalar @{bot} dan keladi.", off: "Uzish", answer: "Javobni Telegramda olish", requests: "So‘rovlarni Telegramda olish" },
  card: { kind: "Nima", text: "Matn", source: "Manba", mode: "Sotuv yoki ijara", title: "Nomi", price: "Narx", condition: "Holati", contact: "Aloqa", starts_at: "Qachon", meeting_point: "Qayerda", people: "Necha kishi", free_seats: "Bo‘sh joylar", note: "Izoh", alert: "Tezkor xabar", article: "Maqola" },
  articles: {
    title: "Qaysi yo‘ldan?", lead: "Nima maqola bo‘lishini rayderlar hal qiladi: bir kunda {needed} ta ma’qullash va ular rad etishlardan ko‘p bo‘lishi kerak.", noDebates: "Hozir muhokama yo‘q. Bilganingizni yuboring, rayderlar ovoz beradi.",
    approved: "Ma’qullangan", noArticles: "Hozircha maqola yo‘q. Birinchi ma’qullangani shu yerda bo‘ladi.", search: "Maqolalardan qidirish", approve: "Ma’qul", reject: "Rad", left: "{time} qoldi", ended: "Hisoblanmoqda", agentNoted: "Agent izohi: {notes}", empty: "Hech narsa topilmadi.",
    category: { news: "Yangiliklar", event: "Tadbirlar", resort: "Kurortlar", gear: "Jihozlar", technique: "Texnika", safety: "Xavfsizlik", history: "Tarix", other: "Boshqa" },
  },
  article: { by: "muallif {name}", guest: "mehmon", source: "Manba", comments: "Muhokama", comment: "Sizning dalilingiz", send: "Aytish", noComments: "Hali hech kim fikr bildirmadi.", debate: "Matn muhokamada, unda xato bo‘lishi mumkin.", rejected: "Rayderlar bu matnni rad etdi.", voted: "Ovozingiz hisobga olindi. Muhokama tugaguncha o‘zgartirsa bo‘ladi." },
  learn: {
    title: "Toqqa birinchi marta", lead: "Amirsoyda birinchi kun ish kunida taxminan {weekday} so‘m, dam olish kunida {weekend} so‘m turadi: o‘quv skipassi, to‘liq ijara va ikki soatlik guruh darsi.", season: "{season} mavsumi narxlari. Borishdan oldin qo‘ng‘iroq qiling.",
    steps: "Birinchi kuningiz", instructors: "Instruktorlar", noInstructors: "Hozircha instruktor yo‘q.", noInstructorsText: "Siz instruktormisiz? Sahifa bepul, komissiya yo‘q.", beInstructor: "Seasonalda o‘rgatish", trails: "Amirsoy trassalari", gear: "Nima olish kerak", places: "Qayerda ijaraga olish va sotib olish mumkin", ski: "Chang‘i", snowboard: "Snoubord",
    how: { rent: "ijara", buy: "sotib olish", own: "olib kelish" }, kinds: { rent: "Ijara", buy: "Do‘kon", repair: "Ta’mir" }, filterFree: "O‘quvchi oladi", sort: { rating: "Bahosi yuqori", cheap: "Arzon", experience: "Tajribali" },
    step: {
      evening: { t: "Bir kun oldin kechqurun", d: "Seasonal va kurort kanalini oching: shamol ko‘targichlarni to‘xtatadi. Pasport, qo‘lqop, yupqa paypoq, krem va suv oling." },
      rent: { t: "Ijarani erta oling", d: "Ochilishiga keling. Bo‘yingiz, vazningiz, oyoq o‘lchamingizni va birinchi kuningiz ekanini ayting. Botinka tovonni mahkam tutsin, lekin og‘ritmasin." },
      lesson: { t: "Ko‘targichdan oldin dars", d: "Instruktor bilan ikki soat butun mavsumlik xatolardan saqlaydi. Narx va vaqtni telefonda kelishing." },
      stop: { t: "Avval to‘xtashni o‘rganing", d: "Chang‘ida: uchlari birga, tovonlar keng. Bordda: orqa qirrada turib, yonboshlab sirpaning. Tekis qorda mashq qiling." },
      turn: { t: "Keyin yashilda buriling", d: "Xohlagan joyda to‘xtay olguningizcha Oscar va uning yo‘laklarida, 1 dan 5 gacha uching. Oyog‘ingizga emas, boradigan tomonga qarang." },
      up: { t: "Cho‘qqidan birinchi yo‘l — Papa", d: "U ko‘k, lekin 3,5 km. Oyoqlaringiz charchamaganda chiqing va shamolni tekshiring." },
      rules: { t: "Qiyalik qoidalari", d: "Pastdagi rayder haqli. Chetda to‘xtang, do‘nglik ortida emas. Boshlashdan oldin tepaga qarang. To‘qnashuvdan keyin qoling va yordam bering." },
    },
  },
  trail: {
    level: { green: "eng oson", blue: "o‘rtacha", red: "qiyin" }, drop: "Balandlik farqi {drop} m, o‘rtacha {gradient}%.",
    note: { n1: "Kurort saytida ko‘k, bosma xaritada yashil deb belgilangan.", n4: "Xaritada C 227 m, D 279 m; saytda aksincha.", n9: "Saytda ko‘k, xaritada qizil. Uzunligi va farqiga ko‘ra eng tik trassa, taxminan 40%." },
  },
  tip: {
    "board-or-skis": "Yangi boshlovchiga: chang‘i iyakkacha, bord iyak va burun orasida. Avval ijaraga oling, 4–5 kundan keyin sotib oling.",
    boots: "Kuningiz shunga bog‘liq. Tovon qimirlamasin, barmoqlar sal tegsin; bitta yupqa paypoq.",
    bindings: "Mahkamlagich vazningizga sozlanadi. Ijarachidan oldingizda sozlashni so‘rang.",
    poles: "Tayoqni teskari ushlang, halqa ostidan: tirsak to‘g‘ri burchak bo‘lsin.",
    helmet: "Doim. Boshingizni silkitganda qimirlamasin.",
    goggles: "Qor yorug‘, bulutli kunda esa relyef ko‘rinmaydi. Quyosh ko‘zoynagi tushib ketadi.",
    jacket: "Membrana 10 000 mm dan. Shahar pufagi ho‘l bo‘ladi va sovqotasiz.",
    pants: "Boshlovchilar qorda ko‘p o‘tiradi. Jinsi emas.",
    base: "Sintetika yoki jun. Paxta terni ushlab, sovuq qiladi.",
    mid: "O‘rta qatlam. Isib ketsangiz yeching.",
    gloves: "Ijarada kam bo‘ladi. Snoubordchiga: bilak himoyali qo‘lqop.",
    socks: "Bitta uzun yupqa juft. Ikki juft oyoqni qisadi.",
    protection: "Snoubordda birinchi kuni ko‘pincha bilak va dumg‘aza shikastlanadi.",
    sunscreen: "2290 metrda qor ustida bir soatda kuyasiz.",
    id: "Kurort ijarasi faqat hujjat bilan beradi.",
  },
  place: {
    "amirsoy-rental": "Taxminan 650 to‘plam, Head va Rossignol, kattalar va bolalar uchun. Shlem va kiyim ham bor. Hujjat kerak. Ustaxona joyida.",
    "rider-galvasay": "Yo‘l ustida ijara va ta’mir. Rayderlar aytishicha, G‘alvasoyda kurortdan ikki barobar arzon, lekin jihoz eskiroq.",
    "rider-shop": "Chang‘i, snoubord, kiyim va ustaxona.",
    slab: "Kattalar va bolalar uchun snoubord, chang‘i, kiyim.",
    "oleni-rent": "Snoubord, botinka, kiyim va himoya; onlayn band qilish.",
    shipownik: "Frirayd hamjamiyati: ustaxona, maktab va turlar.",
    olx: "Xususiy sotuvchilardan ishlatilgan jihoz. To‘lashdan oldin qirra, taglik va vint joylarini tekshiring.",
  },
  instructor: {
    years: "{n} yil tajriba", hour: "so‘m, bir soat", verified: "Seasonal tekshirgan", reviews: "{n, plural, =0 {sharh yo‘q} other {# ta sharh}}", new: "Yangi",
    status: { available: "O‘quvchi oladi", busy: "Band", off_season: "Mavsum emas" }, languages: { uz: "O‘zbek", ru: "Rus", en: "Ingliz" }, disciplines: { ski: "Chang‘i", snowboard: "Snoubord" },
    prices: "Narxlar", people: "{n, plural, one {bir kishi} other {# kishigacha}}", hours: "{n} soat", reviewsTitle: "Sharhlar", noReviews: "Hali sharh yo‘q.", rate: "Instruktorni baholang", text: "Qanday o‘tdi?", sendReview: "Sharhni e’lon qilish", thanks: "Sharhingiz e’lon qilindi.", say: "Seasonalda topganingizni ayting.", stars: "5 dan {n}", verify: "Tekshirilgan deb belgilash", unverify: "Belgini olib tashlash",
  },
  teach: {
    title: "Seasonalda o‘rgatish", lead: "O‘quvchilar narx, tajriba va telefoningizni ko‘radi va o‘zingizga qo‘ng‘iroq qiladi. Bepul, komissiyasiz.", needAccount: "Sahifangizni faqat siz o‘zgartira olishingiz uchun hisob kerak.", name: "O‘quvchilar ko‘radigan ism", years: "Necha yillik tajriba", phone: "Telefon", hourly: "Bir soat narxi", bio: "Siz haqingizda", bioHint: "Kimga yaxshi o‘rgatasiz, sertifikatlar, qayerda uchasiz", teaches: "Nimani o‘rgatasiz", speaks: "Tillar",
    status: "Holat", list: "Narxlar ro‘yxati", addRow: "Narx qo‘shish", rowTitle: "Dars", rowHours: "Soat", rowPeople: "Kishi", rowPrice: "Narx", photo: "Rasm", photoHint: "Niqobsiz yuzingiz, o‘quvchilar tanishi uchun.", saved: "Sahifangiz ochiq.", remove: "Sahifamni o‘chirish", view: "Sahifamni ko‘rish",
  },
  sale: {
    title: "Jihozlar", lead: "Rayderdan rayderga. Do‘konsiz, komissiyasiz.", toBuy: "Sotib olish", toRent: "Ijaraga olish", add: "Sotish yoki ijaraga berish", search: "Bord, botinka, brend", empty: "Hozircha jihoz yo‘q.", emptyText: "Birinchi bo‘ling: e’lon bir daqiqa oladi.", day: "kun", sort: { new: "Yangi", cheap: "Arzon", expensive: "Qimmat" },
    category: { all: "Hammasi", ski: "Chang‘i", snowboard: "Snoubord", boots: "Botinka", bindings: "Mahkamlagich", poles: "Tayoq", helmet: "Shlem", goggles: "Niqob", jacket: "Kurtka", pants: "Shim", gloves: "Qo‘lqop", protection: "Himoya", bag: "Sumka", other: "Boshqa" },
    condition: { new: "Yangi", like_new: "Yangidek", good: "Yaxshi", used: "Ishlatilgan" }, status: { active: "Sotuvda", reserved: "Band qilingan", closed: "Ketdi" }, found: "{n, plural, =0 {hech narsa} other {# ta}}",
  },
  listing: { meet: "Odam ko‘p joyda uchrashing, qirra va taglikni tekshiring, keyin to‘lang. Hech qachon oldindan to‘lamang.", owner: "Egasi {name}", photos: "Rasmlar", addPhoto: "Rasm qo‘shish", status: "Holat", remove: "E’lonni o‘chirish", mine: "Bu sizning e’loningiz." },
  sell: {
    title: "Sotish yoki ijaraga berish", lead: "Bir gap bilan ayting, agent shaklni to‘ldiradi. Boshqalar ko‘rishidan oldin tekshirasiz.", needAccount: "Jihoz qo‘yish uchun hisob kerak.", words: "Jihozingiz bir gapda", wordsHint: "Burton 158 bord mahkamlagichi bilan, bir mavsum, 3 900 000, Chilonzor", fill: "Shaklni to‘ldirish", filling: "O‘qiyapman", agentOff: "Agent hozir ishlamayapti. Shaklni o‘zingiz to‘ldiring.", mode: "Nima qilasiz?", sale: "Sotaman", rent: "Ijaraga beraman", category: "Turi", name: "Nomi", size: "O‘lcham", brand: "Brend", condition: "Holati", price: "Narx", priceDay: "Bir kun narxi", description: "Tavsif", city: "Shahar yoki tuman", phone: "Telefon", telegram: "Telegram", contact: "Telefon yoki Telegram nomini yozing.", publish: "E’lon qilish", missing: "Tekshiring: {fields}", photosNext: "Endi rasm qo‘shing. Rasmli jihoz tezroq sotiladi.", done: "Tayyor",
  },
  send: {
    title: "Nima ko‘rdingiz?", lead: "Hisob shart emas. Agent bu chang‘i yoki snoubord haqidami, tekshiradi; rostligini odamlar tekshiradi.", urgent: "Shoshilinch, bugun", urgentText: "Darrov ochiq, tasdiqlanmagan deb", article: "Maqola uchun", articleText: "Rayderlar bir kun muhokama qiladi", text: "Xabaringiz", urgentHint: "Amirsoy bugun shamol sababli yopiq", articleHint: "G‘alvasoydagi to‘rtta ijara, narxlari va nimani tekshirish kerak", source: "Manba havolasi", send: "Yuborish", checking: "Agent o‘qiyapti", waiting: "Agent band. Matn saqlandi va tekshiriladi; sahifa o‘zi yangilanadi.",
    off_topic: "Agent bunda chang‘i yoki snoubord topmadi, shuning uchun e’lon qilinmadi.", unconfirmed: "Hozir ochiq, tasdiqlanmagan deb. Besh rayder tasdiqlashi mumkin.", confirmed: "Tasdiqlandi.", debate: "Rayderlar muhokama qilmoqda. Ovoz berish bir kundan keyin tugaydi.", published: "E’lon qilindi.", another: "Yana yuborish", see: "Ko‘rish", similar: "Bu haqda maqola bo‘lishi mumkin", already: "Shu haqda ogohlantirish bormi? Uni tasdiqlang, yangisi kerak emas", short: "Kamida o‘nta belgi yozing.",
  },
  auth: {
    join: "Qo‘shilish", joinLead: "Ism va parol. Boshqa hech narsa.", username: "Foydalanuvchi nomi", password: "Parol", passwordHint: "Kamida 8 belgi", login: "Kirish", haveAccount: "Hisobim bor", noAccount: "Hisobim yo‘q", forgot: "Parolni unutdim", logout: "Chiqish",
    codeTitle: "Bu kodni saqlang", codeText: "Pochtasiz parolni qaytarishning yagona yo‘li. Faqat bir marta ko‘rsatiladi.", copy: "Kodni nusxalash", copied: "Nusxalandi", kept: "Saqladim", recover: "Parolni qaytarish", recoverLead: "Qo‘shilganda olgan kodingizni va yangi parolni kiriting.", code: "Tiklash kodi", newPassword: "Yangi parol", setPassword: "Yangi parolni o‘rnatish", byEmail: "Pochtamga havola yuborish", emailSent: "Hisobda tasdiqlangan pochta bo‘lsa, havola yuborildi.", identifier: "Foydalanuvchi nomi yoki pochta", resetLead: "Yangi parol tanlang.", verified: "Pochtangiz tasdiqlandi.",
  },
  me: { experience: "Tajriba", ski: "Chang‘ida, yil", snowboard: "Snoubordda, yil", hobbies: "Qiziqishlar", hobbiesHint: "Alpinizm, fotografiya, shaxmat", photoAdd: "Rasm qo‘shish", photoChange: "Almashtirish", photoRemove: "Rasmni o‘chirish", photoAlt: "Rasmim", saved: "Saqlandi.", contactNote: "Safarlarda hisobi bor odamlar rasmingiz, tajribangiz va qiziqishlaringizni ko‘radi. Telefon va Telegramingizni faqat guruhingiz va siz so‘rov yuborgan safarning egasi ko‘radi. Ular sotish va o‘rgatish shakllariga ham o‘zi yoziladi.", title: "Sahifam", listings: "Jihozlarim", noListings: "E’loningiz yo‘q.", teach: "O‘rgatish", teachNone: "Instruktor sahifangiz yo‘q.", account: "Hisob", email: "Pochta", emailText: "Ixtiyoriy. Faqat parolni qaytarish uchun.", emailAdd: "Pochta qo‘shish", emailSent: "Pochtangizni ochib, havolani bosing.", hasEmail: "Pochtangiz tasdiqlangan.", pendingEmail: "Pochtangiz tasdiqlanishini kutmoqda.", newCode: "Yangi tiklash kodi", newCodeText: "Eskisi ishlamay qoladi.", owner: "Egasi stoli", signIn: "Sahifangizni ko‘rish uchun kiring." },
  owner: { title: "Egasi stoli", blocked: "Rayderlar bloklagan", none: "Bloklangan narsa yo‘q.", restore: "Qaytarish", delete: "Butunlay o‘chirish", waiting: "Agentni kutmoqda", noWaiting: "Kutayotgan yo‘q.", only: "Bu sahifa egasi uchun.", supporters: "shikoyatni {n} kishi qo‘lladi, {m} kishi qo‘llamadi", attempts: "{n} ta urinish" },
  ask: { title: "Agentdan so‘rash", lead: "Trassalar, narxlar, nima kiyish, kim o‘rgatadi. Seasonal ma’lumotlaridan javob beradi va bilmasa, shuni aytadi.", placeholder: "Birinchi kuni qayerda uchay?", send: "So‘rash", thinking: "Qidiryapman", confirm: "Bajarish", decline: "Kerak emas", didTrip: "Safaringiz ochildi. [Safarni ko‘rish]({path}). So‘rovlar [sahifangizga](/me) keladi.", didListing: "E’loningiz joylandi. [Rasm qo‘shish]({path}).", didInfo: "Yuborildi. Avval agent tekshiradi, keyin [yangiliklarda]({path}) chiqadi.", s1: "Amirsoy bugun ishlayaptimi?", s2: "Boshlovchi qaysi trassadan boshlaydi?", s3: "Birinchi kun qancha turadi?", s4: "Instruktor topib ber", off: "Agent hozir ishlamayapti. Bir daqiqadan keyin urining.", limit: "Bugunga savollar yetarli. Ko‘proq so‘rash uchun qo‘shiling.", notes: "Javoblar xato bo‘lishi mumkin. Yo‘lga chiqishdan oldin kurortga qo‘ng‘iroq qiling." },
  error: {
    starts_in_the_past: "Hali o‘tmagan vaqtni tanlang.", too_far_ahead: "Yaqin olti oydagi sanani tanlang.", trip_full: "Guruh to‘lgan.", declined: "Safar egasi bu so‘rovni qabul qilmadi.", size_too_small: "Guruhda bundan ko‘p odam bor.", not_in_group: "Faqat guruhdagilar uchun.", owner_cancels: "Egasi safarni faqat bekor qila oladi.", invalid_meeting_point: "Qayerda uchrashishingizni yozing.", invalid_ski_years: "0 dan 80 yilgacha.", invalid_snowboard_years: "0 dan 80 yilgacha.", invalid_hobbies: "200 belgigacha.", generic: "Xatolik yuz berdi. Qayta urinib ko‘ring.", network_error: "Aloqa yo‘q. Internet paydo bo‘lganda urining.", not_authenticated: "Avval kiring.", invalid_credentials: "Ism yoki parol noto‘g‘ri.", username_taken: "Bu nom band.", invalid_username: "3–24 ta lotin harfi, raqam, nuqta yoki _; boshida va oxirida harf yoki raqam.", invalid_password: "Kamida 8 belgi.", invalid_new_password: "Kamida 8 belgi.", invalid_recovery: "Ism yoki kod noto‘g‘ri.", try_again_later: "Juda ko‘p urinish. Biroz kuting.", too_many_attempts: "Juda ko‘p urinish. Biroz kuting.", service_unavailable: "Bu qism dam olmoqda. Bir daqiqadan keyin urining.", contact_required: "Telefon yoki Telegram nomini yozing.", photo_type: "Faqat JPEG, PNG yoki WebP rasm.", photo_too_large: "Rasm juda katta.", photo_unreadable: "Bu rasmni o‘qib bo‘lmadi.", too_many_photos: "Boshqa rasm qo‘shib bo‘lmaydi.", too_large: "Fayl juda katta.", account_blocked: "Hisob bloklangan.", email_taken: "Bu pochta boshqa hisobda.", invalid_or_expired_token: "Havola eskirgan. Yangisini so‘rang.", agent_unavailable: "Agent hozir ishlamayapti.", not_yours: "Bu sizniki emas.", not_found: "Bu yerda endi yo‘q.", invalid_phone: "Telefonni +998 90 123 45 67 ko‘rinishida yozing.", invalid_telegram: "Telegram nomini bo‘sh joysiz yozing.", invalid_price_uzs: "Narxni so‘mda, faqat raqam bilan yozing.", invalid_hourly_uzs: "Narxni so‘mda, faqat raqam bilan yozing.", invalid_starts_at: "Kelajakdagi vaqtni tanlang.", invalid_title: "Nomi 3 dan 100 belgigacha.", invalid_name: "Ism 2 dan 60 belgigacha.", invalid_source_url: "Havola https:// bilan boshlansin.", invalid_email: "Bu pochtaga o‘xshamaydi.", debate_closed: "Muhokama tugagan.", alert_over: "Ogohlantirish muddati o‘tgan.", own_content: "O‘zingiznikiga ovoz bera olmaysiz.", complaint_closed: "Savol yopilgan.", reviewed_by_admin: "Egasi bu haqda qaror qilgan.", already_started: "Allaqachon boshlangan.", no_seats: "Joy qolmagan.", blocked: "Egasi ko‘rguncha bloklangan.", invalid_text: "Kamida o‘nta belgi.", invalid_reason: "Kamida beshta belgi.", invalid_body: "Kamida ikkita belgi.", invalid_experience_years: "0 dan 60 yilgacha.", invalid_disciplines: "Nimani o‘rgatishingizni tanlang.", invalid_languages: "Kamida bitta til tanlang.", invalid_seats: "1 dan 60 gacha joy.", invalid_share_uzs: "Narxni so‘mda, faqat raqam bilan yozing.",
  },
  notFound: { title: "Trassadan tashqarida", text: "Bunday sahifa yo‘q.", home: "Yangiliklarga" },
};

export default uz;
