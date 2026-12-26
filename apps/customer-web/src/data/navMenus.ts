export interface MegaMenuGroup {
  title: string;
  items: string[];
  twoColumn?: boolean;
}

export const EVENT_INVITATIONS_COLUMNS: MegaMenuGroup[][] = [
  [
    {
      title: 'Wedding',
      items: [
        'Save the Date',
        'Roka',
        'Engagement',
        'Haldi',
        'Mehendi',
        'Sangeet',
        'Wedding Ceremony',
        'Reception',
        'Bachelor/Bachelorette',
      ],
    },
  ],
  [
    {
      title: 'Birthday',
      items: [
        '1st Birthday',
        'Kids',
        'Sweet 16',
        'Adult Milestones',
        '50th & 60th',
        'Surprise Party',
      ],
    },
    {
      title: 'Memorial',
      items: ['Prayer Meet', 'Shraddha/Death Anniversary'],
    },
  ],
  [
    {
      title: 'New Baby',
      items: [
        'Pregnancy Announcement',
        'Baby Shower/Godh Bharai',
        'Birth Announcement',
        'Namkaran',
        'Cradle Ceremony',
        'Annaprashan',
        'Mundan',
        'Aqiqah',
        'Baptism/Christening',
      ],
    },
  ],
  [
    {
      title: 'Anniversary',
      items: ['1st', 'Silver Jubilee', 'Golden Jubilee'],
    },
    {
      title: 'School & Career',
      items: ['Graduation', 'Farewell', 'Retirement', 'Reunion'],
    },
    {
      title: 'Business',
      items: [
        'Grand Opening',
        'Product Launch',
        'Office Party',
        'Seminar/Conference',
      ],
    },
  ],
  [
    {
      title: 'Religious & Family',
      items: [
        'Griha Pravesh',
        'Satyanarayan Puja',
        'Ganpati Darshan',
        'Mata Ki Chowki',
        'Janeu',
        'Iftar Party',
      ],
    },
    {
      title: 'Festival Parties',
      items: ['Diwali', 'Holi', 'Navratri Garba', 'Christmas', 'New Year'],
    },
  ],
];

export const FESTIVAL_GREETINGS_COLUMNS: MegaMenuGroup[][] = [
  [
    {
      title: 'National',
      items: ['Republic Day', 'Independence Day', 'Gandhi Jayanti'],
    },
    {
      title: 'Jain & Buddhist',
      items: ['Mahavir Jayanti', 'Buddha Purnima'],
    },
    {
      title: 'Parsi & Sindhi',
      items: ['Parsi New Year', 'Cheti Chand'],
    },
  ],
  [
    {
      title: 'Hindu',
      twoColumn: true,
      items: [
        'Makar Sankranti',
        'Pongal',
        'Basant Panchami',
        'Maha Shivratri',
        'Holika Dahan',
        'Holi',
        'Gudi Padwa/Ugadi',
        'Ram Navami',
        'Rath Yatra',
        'Raksha Bandhan',
        'Janmashtami',
        'Ganesh Chaturthi',
        'Onam',
        'Dussehra',
        'Karwa Chauth',
        'Naraka Chaturdashi',
        'Diwali',
        'Govardhan Puja',
        'Bhai Dooj',
        'Chhath Puja',
      ],
    },
  ],
  [
    {
      title: 'Muslim',
      items: [
        'Jamat-ul-Vida',
        'Eid-ul-Fitr',
        'Bakrid',
        'Muharram',
        'Eid-e-Milad',
        "Hazrat Ali's Birthday",
      ],
    },
    {
      title: 'New Year',
      items: [
        "New Year's Day",
        'Tamil New Year',
        'Bengali New Year',
        'Bahag Bihu',
      ],
    },
  ],
  [
    {
      title: 'Christian',
      items: ['Good Friday', 'Easter', 'Christmas Eve', 'Christmas'],
    },
    {
      title: 'Sikh',
      items: [
        'Guru Gobind Singh Jayanti',
        'Vaisakhi',
        'Guru Nanak Jayanti',
        'Guru Teg Bahadur Martyrdom Day',
      ],
    },
    {
      title: 'Jayanti',
      items: [
        'Shivaji',
        'Guru Ravi Das',
        'Swami Dayananda Saraswati',
        'Rabindranath Tagore',
        'Valmiki',
      ],
    },
  ],
];
