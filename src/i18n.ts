export type Lang = 'de' | 'en'

export const detectLang = (): Lang =>
  navigator.language?.startsWith('de') ? 'de' : 'en'

export const translations = {
  en: {
    eyebrow: 'Hotel Schwoerer assistant',
    heroTitle: 'Simple hotel Q&A chat for your guests.',
    heroCopy:
      'This demo answers questions from the public hotel website and lets an admin add custom answers for the most common requests.',
    knowsTitle: 'Knows details about:',
    knowsItems: [
      'Location and nearby Black Forest attractions',
      'Room amenities and stay details',
      'Restaurant, regional cuisine, and fondue season',
      'Parking, Wi-Fi, e-bikes, accessibility, and contact info',
    ],
    chatLabel: 'Guest chat',
    chatTitle: 'Ask the bot',
    roleBot: 'Bot',
    roleGuest: 'Guest',
    questionLabel: 'Question',
    questionPlaceholder: 'For example: Is there parking and Wi-Fi?',
    askButton: 'Ask bot',
    askingButton: 'Searching...',
    adminLabel: 'Admin overrides',
    adminTitle: 'Add custom answers',
    faqQuestionLabel: 'Common question',
    faqQuestionPlaceholder: 'Do you allow late check-in?',
    faqAnswerLabel: 'Answer',
    faqAnswerPlaceholder:
      'Yes, late check-in is possible if guests contact reception in advance.',
    saveButton: 'Save answer',
    deleteButton: 'Delete',
    noFaqs: 'No custom answers yet.',
    faqSaveError: 'Could not save FAQ. Please try again.',
    faqDeleteError: 'Could not delete FAQ. Please try again.',
    retrieverLoading: 'Loading semantic search model for better answers...',
    retrieverError: 'Semantic API is unreachable. Start the backend server to enable retrieval.',
    retrieverFailed: 'Semantic retrieval failed. A fallback answer is being used.',
    greeting:
      'Hello! I can answer common questions about Hotel Schwoerer in Lenzkirch. Ask about rooms, the restaurant, location, parking, Wi-Fi, or contact details.',
    fallback:
      'I do not have a precise answer for that yet. Please contact Hotel Schwoerer directly at +49 7653 219 or hotel.schwoerer@t-online.de, or add a custom answer in the admin panel.',
    langToggle: 'Deutsch',
    suggestedLabel: 'Suggested questions',
  },
  de: {
    eyebrow: 'Hotel Schwörer Assistent',
    heroTitle: 'Einfacher Hotel-Chat für Ihre Gäste.',
    heroCopy:
      'Dieser Assistent beantwortet Fragen von der Hotelwebsite und ermöglicht dem Admin, eigene Antworten auf häufige Anfragen zu ergänzen.',
    knowsTitle: 'Kennt Details zu:',
    knowsItems: [
      'Lage und Ausflugsziele im Schwarzwald',
      'Zimmerausstattung und Aufenthalt',
      'Restaurant, regionale Küche und Fondue-Saison',
      'Parkplatz, WLAN, E-Bikes, Barrierefreiheit und Kontakt',
    ],
    chatLabel: 'Gäste-Chat',
    chatTitle: 'Bot fragen',
    roleBot: 'Bot',
    roleGuest: 'Gast',
    questionLabel: 'Frage',
    questionPlaceholder: 'Zum Beispiel: Gibt es Parkplätze und WLAN?',
    askButton: 'Fragen',
    askingButton: 'Suche läuft…',
    adminLabel: 'Admin-Verwaltung',
    adminTitle: 'Eigene Antworten hinzufügen',
    faqQuestionLabel: 'Häufige Frage',
    faqQuestionPlaceholder: 'Ist ein später Check-in möglich?',
    faqAnswerLabel: 'Antwort',
    faqAnswerPlaceholder:
      'Ja, ein später Check-in ist möglich, wenn sich die Gäste vorab bei der Rezeption melden.',
    saveButton: 'Antwort speichern',
    deleteButton: 'Löschen',
    noFaqs: 'Noch keine eigenen Antworten.',
    faqSaveError: 'FAQ konnte nicht gespeichert werden. Bitte erneut versuchen.',
    faqDeleteError: 'FAQ konnte nicht gelöscht werden. Bitte erneut versuchen.',
    retrieverLoading: 'Semantisches Suchmodell wird geladen…',
    retrieverError: 'Semantische API nicht erreichbar. Bitte Backend-Server starten.',
    retrieverFailed: 'Semantische Suche fehlgeschlagen. Es wird eine Ersatzantwort verwendet.',
    greeting:
      'Hallo! Ich beantworte häufige Fragen über das Hotel Schwörer in Lenzkirch. Fragen Sie nach Zimmern, dem Restaurant, der Lage, Parkplätzen, WLAN oder Kontaktdaten.',
    fallback:
      'Dazu habe ich leider keine genaue Antwort. Bitte kontaktieren Sie das Hotel Schwörer direkt: Tel. +49 7653 219 oder hotel.schwoerer@t-online.de.',
    langToggle: 'English',
    suggestedLabel: 'Vorschläge',
  },
} // end translations
