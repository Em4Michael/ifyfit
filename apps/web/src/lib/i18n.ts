import type { EnquiryTopic, OrderStatus, PaymentMethod, PaymentStatus } from '@ifyfit/shared';

export const LOCALES = ['en', 'it'] as const;
export type Locale = (typeof LOCALES)[number];

const en = {
  nav: { shop: 'Shop', offers: 'Offers', gallery: 'Gallery', blog: 'Blog', about: 'About', contact: 'Contact', track: 'Track order', prices: 'Prices', sizeGuide: 'Size guide', faq: 'FAQ', account: 'Your account', signIn: 'Sign in', menu: 'Menu', openMenu: 'Open menu' },
  common: { skip: 'Skip to content', theme: 'Switch colour theme', region: 'Region and currency', language: 'Language', uk: 'UK & worldwide (£)', ng: 'Nigeria (₦)', viewAll: 'View all', tryAgain: 'Try again', loadError: 'This page could not load. Please try again.', notFound: 'We can’t find that page', goShop: 'Go to the shop', previous: 'Previous', next: 'Next', page: 'Page' },
  home: {
    eyebrow: 'Workwear and activewear by Nurse Ify Amanda', title: 'Made for the shift.', titleAccent: 'Ready for the gym.',
    intro: 'Comfortable, stylish and affordable work T-shirts and gym wear for people who stay on the move.',
    shopNow: 'Shop now', ebay: 'Visit our eBay store', categories: 'Shop by category', newIn: 'New arrivals', offers: 'On offer',
    empty: 'Our collection is on the way', emptyHint: 'Product photos are being prepared. Message us on WhatsApp to ask what is available.',
    follow: 'Follow Nurse Ify Amanda', followHint: 'New pieces, offers and everyday wear on TikTok and Instagram.',
  },
  shop: {
    title: 'All products', offersTitle: 'Offers', one: 'product', many: 'products', search: 'Search T-shirts, leggings…', searchLabel: 'Search products', filters: 'Filters', sort: 'Sort by',
    newest: 'Newest', priceAsc: 'Price: low to high', priceDesc: 'Price: high to low', popular: 'Most popular', rating: 'Top rated',
    all: 'All', size: 'Size', colour: 'Colour', any: 'Any', inStock: 'In stock only', onSale: 'Offers only', min: 'Min price', max: 'Max price', apply: 'Apply price', clear: 'Clear all filters',
    none: 'Nothing matches yet', noneHint: 'Try a different search or remove a filter.',
  },
  product: {
    soldOut: 'Sold out', sale: 'Sale', was: 'Was', add: 'Add to bag', outOfStock: 'Out of stock', inStock: 'In stock', only: 'left', quantity: 'Quantity', ebay: 'Buy on eBay', ask: 'Ask on WhatsApp',
    details: 'Details', material: 'Material', care: 'Care', related: 'You may also like', picture: 'Picture', outOf: 'out of 5',
  },
  reviews: { title: 'Reviews', none: 'No reviews yet.', verified: 'verified buyer', leave: 'Bought this? Leave a review', rating: 'Rating', stars: 'stars', choose: 'Choose a rating', orderNumber: 'Order number', phone: 'Phone used on the order', body: 'Your review', send: 'Send review', thanks: 'Thank you. Your review will appear once approved.' },
  cart: { title: 'Your bag', open: 'Open bag', empty: 'Your bag is empty', browse: 'Browse the shop', subtotal: 'Subtotal', delivery: 'Delivery', total: 'Total', atCheckout: 'Delivery is added at checkout.', checkout: 'Checkout', view: 'View bag', noAccount: 'No account needed.', remove: 'Remove', fewer: 'One fewer', more: 'One more' },
  checkout: {
    title: 'Checkout', guest: 'Checking out as a guest.', signInHint: 'to keep your order history.', contact: 'Contact', name: 'Full name', email: 'Email', phone: 'Phone', deliveryTitle: 'Delivery', area: 'Delivery area', address: 'Street address', city: 'Town or city', postcode: 'Postcode', country: 'Country', note: 'Note (optional)', payment: 'Payment',
    soon: 'Online card payments are coming soon. For now, choose one of these.', place: 'Place order', inBag: 'In your bag', failed: 'Something went wrong. Please try again.', reserveHint: 'Unpaid reservations are released after', hours: 'hours',
  },
  payment: {
    bank_transfer: ['Bank transfer', 'Transfer to our account, then tell us it has been sent.'],
    whatsapp: ['Arrange on WhatsApp', 'Send us your order and we agree payment in chat.'],
    email_invoice: ['Email invoice', 'We email you the payment details.'],
    cash_on_delivery: ['Pay on delivery', 'Pay in cash or in person when you receive your order.'],
    reserve: ['Reserve now, pay later', 'We hold your items while you arrange payment.'],
  } as Record<PaymentMethod, [string, string]>,
  status: { pending: 'Pending', confirmed: 'Confirmed', processing: 'Processing', shipped: 'Shipped', delivered: 'Delivered', cancelled: 'Cancelled' } as Record<OrderStatus, string>,
  paymentStatus: { unpaid: 'Not yet paid', reported: 'Sent, awaiting confirmation', paid: 'Paid', refunded: 'Refunded' } as Record<PaymentStatus, string>,
  order: {
    number: 'Order', thanks: 'Thank you', yours: 'Your order', keep: 'Keep your order number. You can track it any time with your phone number.', complete: 'Complete your payment', onArrival: 'Pay when it arrives',
    bank: 'Bank', accountName: 'Account name', accountNumber: 'Account number / IBAN', extra: 'Other details', amount: 'Amount', reference: 'Payment reference', askBank: 'Message us on WhatsApp and we will send our account details.',
    checking: 'Thank you. We are checking your payment and will confirm your order.', paidQuestion: 'Already paid? Sender name or reference', paid: 'I have paid', sendWhatsapp: 'Send order on WhatsApp', sendEmail: 'Send by email',
    cancelled: 'This order was cancelled.', deliverTo: 'Deliver to', quantity: 'quantity', locked: 'Use your order number and phone to open this order.',
  },
  track: { title: 'Track your order', hint: 'Enter the order number and the phone number you used.', find: 'Find order' },
  account: { hello: 'Hello', orders: 'Your orders', signOut: 'Sign out', none: 'No orders yet', start: 'Start shopping' },
  auth: { welcome: 'Welcome back', create: 'Create an account', password: 'Password', passwordHint: 'At least 10 characters', signIn: 'Sign in', createButton: 'Create account', already: 'Already registered?', newHere: 'New here?', or: 'You can also', guest: 'shop as a guest' },
  contact: {
    title: 'Enquiries', intro: 'Ask about sizes, colours, availability, delivery or returns.', topic: 'What is it about?', message: 'Message', phoneOptional: 'Phone (optional)', send: 'Send enquiry', sent: 'Thank you. We have your message and will reply soon.', emailUs: 'Email us', call: 'Call', map: 'Map to our address', online: 'Online shopping is open 24/7.',
    topics: { sizes: 'Sizes', colours: 'Colours', availability: 'Availability', delivery: 'Delivery', returns: 'Returns', other: 'Something else' } as Record<EnquiryTopic, string>,
  },
  gallery: { title: 'Gallery', intro: 'Work T-shirts and gym wear, up close.', empty: 'Photos are on the way' },
  blog: { title: 'News and tips', empty: 'No articles yet', emptyHint: 'Product news and workwear tips will appear here.', back: 'All articles' },
  prices: { title: 'Prices and offers', intro: 'One-off purchases only: there are no subscriptions.', product: 'Product', sizes: 'Sizes', price: 'Price', empty: 'Prices will appear with the collection' },
  sizeGuide: { title: 'Size guide', intro: 'Measurements are in centimetres.', size: 'Size', chest: 'Chest', waist: 'Waist', hips: 'Hips', empty: 'Our size chart is being prepared', emptyHint: 'Send us your usual size and measurements on WhatsApp and we will help you choose.' },
  about: {
    title: 'About IfyFit Wear',
    body: [
      'IfyFit Wear is a clothing brand created by Nurse Ify Amanda, offering comfortable, stylish and affordable work T-shirts and gym wear.',
      'Our clothes are designed for people who want to look good, feel comfortable and stay active, whether at work, in the gym or on the go.',
      'We aim to provide quality clothing that combines style, comfort and practicality for healthcare and other working professionals, fitness enthusiasts and anyone who enjoys comfortable activewear.',
      'IfyFit Wear is based in the United Kingdom and Nigeria and serves customers worldwide.',
    ],
    explore: 'Explore the collection',
  },
  faq: {
    title: 'Frequently asked questions', more: 'Still unsure?', contact: 'Contact us',
    items: [
      ['What products do you sell?', 'Stylish and comfortable work T-shirts and gym/activewear.'],
      ['What sizes are available?', 'Available sizes are shown on each product page. Please check our Size Guide before ordering.'],
      ['How can I place an order?', 'Directly on this website or, for selected products, through our eBay store.'],
      ['Do you deliver?', 'Yes. Delivery options and costs are shown at checkout or on the eBay listing.'],
      ['Can I return or exchange an item?', 'Yes, subject to our returns and exchange policy. See Returns & Refunds.'],
      ['How can I contact you?', 'Use our Contact page for questions about products, orders or delivery.'],
      ['Are you on social media?', 'Yes. Follow Nurse Ify Amanda on TikTok and Instagram.'],
    ] as [string, string][],
  },
  footer: { policies: 'Policies', englishOnly: '' },
};

export type Dictionary = typeof en;

const it: Dictionary = {
  nav: { shop: 'Negozio', offers: 'Offerte', gallery: 'Galleria', blog: 'Blog', about: 'Chi siamo', contact: 'Contatti', track: 'Segui ordine', prices: 'Prezzi', sizeGuide: 'Guida taglie', faq: 'Domande', account: 'Il tuo account', signIn: 'Accedi', menu: 'Menu', openMenu: 'Apri il menu' },
  common: { skip: 'Vai al contenuto', theme: 'Cambia tema', region: 'Paese e valuta', language: 'Lingua', uk: 'Regno Unito e mondo (£)', ng: 'Nigeria (₦)', viewAll: 'Vedi tutto', tryAgain: 'Riprova', loadError: 'Impossibile caricare la pagina. Riprova.', notFound: 'Pagina non trovata', goShop: 'Vai al negozio', previous: 'Precedente', next: 'Successiva', page: 'Pagina' },
  home: {
    eyebrow: 'Abbigliamento da lavoro e sportivo di Nurse Ify Amanda', title: 'Fatti per il turno.', titleAccent: 'Pronti per la palestra.',
    intro: 'T-shirt da lavoro e abbigliamento sportivo comodi, eleganti e accessibili per chi è sempre in movimento.',
    shopNow: 'Acquista', ebay: 'Visita il negozio eBay', categories: 'Categorie', newIn: 'Novità', offers: 'In offerta',
    empty: 'La collezione sta arrivando', emptyHint: 'Stiamo preparando le foto. Scrivici su WhatsApp per sapere cosa è disponibile.',
    follow: 'Segui Nurse Ify Amanda', followHint: 'Novità, offerte e look quotidiani su TikTok e Instagram.',
  },
  shop: {
    title: 'Tutti i prodotti', offersTitle: 'Offerte', one: 'prodotto', many: 'prodotti', search: 'Cerca t-shirt, leggings…', searchLabel: 'Cerca prodotti', filters: 'Filtri', sort: 'Ordina per',
    newest: 'Più recenti', priceAsc: 'Prezzo crescente', priceDesc: 'Prezzo decrescente', popular: 'Più popolari', rating: 'Più votati',
    all: 'Tutti', size: 'Taglia', colour: 'Colore', any: 'Qualsiasi', inStock: 'Solo disponibili', onSale: 'Solo offerte', min: 'Prezzo minimo', max: 'Prezzo massimo', apply: 'Applica prezzo', clear: 'Azzera i filtri',
    none: 'Nessun risultato', noneHint: 'Prova un’altra ricerca o togli un filtro.',
  },
  product: {
    soldOut: 'Esaurito', sale: 'Offerta', was: 'Prima', add: 'Aggiungi al carrello', outOfStock: 'Non disponibile', inStock: 'Disponibile', only: 'rimasti', quantity: 'Quantità', ebay: 'Acquista su eBay', ask: 'Chiedi su WhatsApp',
    details: 'Dettagli', material: 'Materiale', care: 'Cura', related: 'Potrebbe piacerti anche', picture: 'Foto', outOf: 'su 5',
  },
  reviews: { title: 'Recensioni', none: 'Ancora nessuna recensione.', verified: 'acquisto verificato', leave: 'L’hai comprato? Lascia una recensione', rating: 'Voto', stars: 'stelle', choose: 'Scegli un voto', orderNumber: 'Numero d’ordine', phone: 'Telefono usato per l’ordine', body: 'La tua recensione', send: 'Invia recensione', thanks: 'Grazie. La recensione apparirà dopo l’approvazione.' },
  cart: { title: 'Carrello', open: 'Apri il carrello', empty: 'Il carrello è vuoto', browse: 'Vai al negozio', subtotal: 'Subtotale', delivery: 'Spedizione', total: 'Totale', atCheckout: 'La spedizione si aggiunge alla cassa.', checkout: 'Cassa', view: 'Vedi carrello', noAccount: 'Non serve un account.', remove: 'Rimuovi', fewer: 'Uno in meno', more: 'Uno in più' },
  checkout: {
    title: 'Cassa', guest: 'Stai ordinando come ospite.', signInHint: 'per conservare lo storico ordini.', contact: 'Contatti', name: 'Nome e cognome', email: 'Email', phone: 'Telefono', deliveryTitle: 'Spedizione', area: 'Zona di consegna', address: 'Indirizzo', city: 'Città', postcode: 'CAP', country: 'Paese', note: 'Nota (facoltativa)', payment: 'Pagamento',
    soon: 'I pagamenti con carta saranno presto disponibili. Per ora scegli una di queste opzioni.', place: 'Conferma ordine', inBag: 'Nel carrello', failed: 'Qualcosa è andato storto. Riprova.', reserveHint: 'Le prenotazioni non pagate scadono dopo', hours: 'ore',
  },
  payment: {
    bank_transfer: ['Bonifico bancario', 'Fai il bonifico e poi avvisaci.'],
    whatsapp: ['Accordo su WhatsApp', 'Inviaci l’ordine e concordiamo il pagamento in chat.'],
    email_invoice: ['Fattura via email', 'Ti inviamo i dati di pagamento via email.'],
    cash_on_delivery: ['Pagamento alla consegna', 'Paghi quando ricevi l’ordine.'],
    reserve: ['Prenota e paga dopo', 'Teniamo da parte gli articoli mentre organizzi il pagamento.'],
  },
  status: { pending: 'In attesa', confirmed: 'Confermato', processing: 'In lavorazione', shipped: 'Spedito', delivered: 'Consegnato', cancelled: 'Annullato' },
  paymentStatus: { unpaid: 'Non ancora pagato', reported: 'Inviato, in attesa di conferma', paid: 'Pagato', refunded: 'Rimborsato' },
  order: {
    number: 'Ordine', thanks: 'Grazie', yours: 'Il tuo ordine', keep: 'Conserva il numero d’ordine: potrai seguirlo con il tuo numero di telefono.', complete: 'Completa il pagamento', onArrival: 'Paghi alla consegna',
    bank: 'Banca', accountName: 'Intestatario', accountNumber: 'Numero di conto / IBAN', extra: 'Altri dati', amount: 'Importo', reference: 'Causale', askBank: 'Scrivici su WhatsApp e ti invieremo i dati del conto.',
    checking: 'Grazie. Stiamo verificando il pagamento e confermeremo l’ordine.', paidQuestion: 'Hai già pagato? Nome di chi paga o riferimento', paid: 'Ho pagato', sendWhatsapp: 'Invia l’ordine su WhatsApp', sendEmail: 'Invia via email',
    cancelled: 'Questo ordine è stato annullato.', deliverTo: 'Consegna a', quantity: 'quantità', locked: 'Apri l’ordine con il numero d’ordine e il telefono.',
  },
  track: { title: 'Segui il tuo ordine', hint: 'Inserisci il numero d’ordine e il telefono usato.', find: 'Trova ordine' },
  account: { hello: 'Ciao', orders: 'I tuoi ordini', signOut: 'Esci', none: 'Nessun ordine', start: 'Inizia a comprare' },
  auth: { welcome: 'Bentornato', create: 'Crea un account', password: 'Password', passwordHint: 'Almeno 10 caratteri', signIn: 'Accedi', createButton: 'Crea account', already: 'Hai già un account?', newHere: 'Nuovo qui?', or: 'Puoi anche', guest: 'comprare come ospite' },
  contact: {
    title: 'Richieste', intro: 'Chiedici di taglie, colori, disponibilità, spedizioni o resi.', topic: 'Di cosa si tratta?', message: 'Messaggio', phoneOptional: 'Telefono (facoltativo)', send: 'Invia richiesta', sent: 'Grazie. Abbiamo ricevuto il messaggio e risponderemo presto.', emailUs: 'Scrivici', call: 'Chiama', map: 'Mappa', online: 'Il negozio online è aperto 24 ore su 24.',
    topics: { sizes: 'Taglie', colours: 'Colori', availability: 'Disponibilità', delivery: 'Spedizione', returns: 'Resi', other: 'Altro' },
  },
  gallery: { title: 'Galleria', intro: 'T-shirt da lavoro e abbigliamento sportivo, da vicino.', empty: 'Le foto stanno arrivando' },
  blog: { title: 'Notizie e consigli', empty: 'Nessun articolo', emptyHint: 'Qui troverai novità e consigli.', back: 'Tutti gli articoli' },
  prices: { title: 'Prezzi e offerte', intro: 'Solo acquisti singoli: nessun abbonamento.', product: 'Prodotto', sizes: 'Taglie', price: 'Prezzo', empty: 'I prezzi appariranno con la collezione' },
  sizeGuide: { title: 'Guida alle taglie', intro: 'Misure in centimetri.', size: 'Taglia', chest: 'Torace', waist: 'Vita', hips: 'Fianchi', empty: 'La tabella taglie è in preparazione', emptyHint: 'Inviaci su WhatsApp la tua taglia abituale e le misure: ti aiutiamo a scegliere.' },
  about: {
    title: 'Chi è IfyFit Wear',
    body: [
      'IfyFit Wear è un marchio di abbigliamento creato da Nurse Ify Amanda, con t-shirt da lavoro e abbigliamento sportivo comodi, eleganti e accessibili.',
      'I nostri capi sono pensati per chi vuole stare bene, sentirsi comodo e restare attivo, al lavoro, in palestra o in giro.',
      'Offriamo capi di qualità che uniscono stile, comfort e praticità per operatori sanitari e altri professionisti, appassionati di fitness e chiunque ami l’abbigliamento sportivo.',
      'IfyFit Wear ha sede nel Regno Unito e in Nigeria e serve clienti in tutto il mondo.',
    ],
    explore: 'Scopri la collezione',
  },
  faq: {
    title: 'Domande frequenti', more: 'Hai ancora dubbi?', contact: 'Contattaci',
    items: [
      ['Cosa vendete?', 'T-shirt da lavoro e abbigliamento sportivo comodi ed eleganti.'],
      ['Quali taglie ci sono?', 'Le taglie disponibili sono indicate su ogni prodotto. Consulta la guida alle taglie prima di ordinare.'],
      ['Come si ordina?', 'Direttamente sul sito o, per alcuni prodotti, nel nostro negozio eBay.'],
      ['Spedite?', 'Sì. Opzioni e costi sono indicati alla cassa o nell’inserzione eBay.'],
      ['Posso rendere o cambiare un articolo?', 'Sì, secondo la nostra politica di resi. Vedi Returns & Refunds.'],
      ['Come vi contatto?', 'Usa la pagina Contatti per domande su prodotti, ordini o spedizioni.'],
      ['Siete sui social?', 'Sì. Segui Nurse Ify Amanda su TikTok e Instagram.'],
    ],
  },
  footer: { policies: 'Condizioni', englishOnly: 'Le condizioni sono in inglese.' },
};

export const dictionaries: Record<Locale, Dictionary> = { en, it };
