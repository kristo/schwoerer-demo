export type KnowledgeEntry = {
  id: string
  question: string
  answer: string
  keywords: string[]
}

export const starterQuestions = [
  'Where is the hotel located?',
  'What room amenities are included?',
  'Is there parking and Wi-Fi?',
  'How can I contact the hotel?',
  'Tell me about the restaurant.',
]

export const knowledgeBase: KnowledgeEntry[] = [
  {
    id: 'location',
    question: 'Where is Hotel Schwoerer located?',
    answer:
      'Hotel Schwoerer in Lenzkirch is in the Black Forest near Feldberg, Schluchsee, Titisee, and the Wutach Gorge. The hotel is on a quiet side street around 400 meters from the spa and town center, making it a practical base for hiking and day trips.',
    keywords: [
      'location',
      'where',
      'lenzkirch',
      'black forest',
      'feldberg',
      'titisee',
      'schluchsee',
      'wutach gorge',
      'center',
    ],
  },
  {
    id: 'rooms',
    question: 'What do the rooms include?',
    answer:
      'The hotel offers modern guest rooms with shower and WC, hairdryer, balcony, TV, desk, LAN, and Wi-Fi. The site also highlights comfort rooms in the new extension, comfort rooms in the main house, and a family apartment.',
    keywords: [
      'room',
      'rooms',
      'amenities',
      'balcony',
      'wifi',
      'tv',
      'hairdryer',
      'family apartment',
      'comfort',
    ],
  },
  {
    id: 'restaurant',
    question: 'What food options are available?',
    answer:
      'The hotel restaurant focuses on regional Baden cuisine and is well known beyond the local area. The website recommends booking a table in advance. It also highlights a fondue carousel that is usually available from December through March.',
    keywords: [
      'restaurant',
      'food',
      'cuisine',
      'baden',
      'table',
      'book table',
      'fondue',
      'carousel',
      'dining',
    ],
  },
  {
    id: 'contact',
    question: 'How can I contact the hotel?',
    answer:
      'You can contact Hotel Schwoerer by phone at +49 7653 219 or by email at hotel.schwoerer@t-online.de.',
    keywords: ['contact', 'phone', 'telephone', 'email', 'call', 'mail'],
  },
  {
    id: 'guest-features',
    question: 'What practical guest services are mentioned?',
    answer:
      'The hotel website mentions parking spaces, Wi-Fi, an electric car charging station, motorcycle-friendly information, e-bike rental, accessibility for guests with disabilities, and arrival and departure information.',
    keywords: [
      'parking',
      'wifi',
      'charging',
      'electric car',
      'motorcycles',
      'e-bike',
      'accessible',
      'arrival',
      'departure',
    ],
  },
  {
    id: 'offers',
    question: 'Are there special offers?',
    answer:
      'The hotel advertises weekly offers focused on accommodation, hiking, dining, and well-being in the Black Forest. Guests are encouraged to ask about current offers directly.',
    keywords: [
      'offers',
      'special offers',
      'weekly',
      'packages',
      'well-being',
      'hiking',
    ],
  },
  {
    id: 'groups-events',
    question: 'Does the hotel support groups or celebrations?',
    answer:
      'Yes. The site says the hotel is happy to welcome bus and group tours, and its dining rooms are popular for family celebrations, anniversaries, and smaller parties of different kinds.',
    keywords: [
      'groups',
      'group tours',
      'bus',
      'celebrations',
      'anniversaries',
      'parties',
      'events',
      'catering',
    ],
  },
]