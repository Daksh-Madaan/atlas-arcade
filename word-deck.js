// The third field of each phrase identifies its Tatoeba recording.
const wordLanguages=[
  {
    "name": "Spanish",
    "hint": "You’ll hear it on both sides of the Atlantic, from the Pyrenees to the Andes.",
    "voice": "es",
    "aliases": [
      "Español"
    ],
    "pin": "Madrid, Spain",
    "lat": 40.42,
    "lon": -3.7,
    "places": "Spain, Mexico, Colombia and many other countries",
    "fact": "A written question gets two markers. The opening ¿ tells you to switch to a questioning voice before you reach the end.",
    "phrases": [
      [
        "Son madre e hija.",
        "They're mother and daughter.",
        "1253712"
      ],
      [
        "¿Al final, cómo hiciste?",
        "In the end, how did you do it?",
        "1253711"
      ],
      [
        "¿Por qué has dibujado una cara en la pared?",
        "Why have you drawn a face on the wall?",
        "1253705"
      ]
    ]
  },
  {
    "name": "French",
    "hint": "It’s spoken in parts of Europe, West Africa and eastern Canada.",
    "voice": "fr",
    "aliases": [
      "Français"
    ],
    "pin": "Lyon, France",
    "lat": 45.76,
    "lon": 4.84,
    "places": "France, Belgium, Canada, Senegal and many other countries",
    "fact": "In les amis, the usually silent final s of les links to the next vowel with a z sound. This link is called liaison.",
    "phrases": [
      [
        "Il ne fait pas trop chaud aujourd'hui.",
        "It's not too hot today.",
        "1092376"
      ],
      [
        "Vous devriez attendre ici.",
        "You should wait here.",
        "1092445"
      ],
      [
        "Tom a gagné le marathon.",
        "Tom won the marathon.",
        "1092385"
      ]
    ]
  },
  {
    "name": "German",
    "hint": "Listen for a language you’d hear along the Rhine and high in the Alps.",
    "voice": "de",
    "aliases": [
      "Deutsch"
    ],
    "pin": "Berlin, Germany",
    "lat": 52.52,
    "lon": 13.4,
    "places": "Germany, Austria, Switzerland and elsewhere",
    "fact": "Bahnhof starts with a capital B even in the middle of a sentence. German capitalizes common nouns.",
    "phrases": [
      [
        "Der Kaffee war sehr heiß.",
        "The coffee was very hot.",
        "1024702"
      ],
      [
        "Kommen Sie auch?",
        "Are you coming, too?",
        "1003381"
      ],
      [
        "Ich möchte das lieber nicht heute machen.",
        "I'd prefer not to do that today.",
        "821131"
      ]
    ]
  },
  {
    "name": "Italian",
    "hint": "It’s spoken on a Mediterranean peninsula and in parts of southern Switzerland.",
    "voice": "it",
    "aliases": [
      "Italiano"
    ],
    "pin": "Bologna, Italy",
    "lat": 44.49,
    "lon": 11.34,
    "places": "Italy, Switzerland, San Marino and elsewhere",
    "fact": "A longer consonant can change the word. Pala means shovel, while palla, with a longer l, means ball.",
    "phrases": [
      [
        "Mi piace la pioggia.",
        "I like rain.",
        "1029962"
      ],
      [
        "Dov'è l'ingresso?",
        "Where is the entrance?",
        "1010170"
      ],
      [
        "Ho scordato le regole.",
        "I forgot the rules.",
        "1004075"
      ]
    ]
  },
  {
    "name": "Portuguese",
    "hint": "It connects the Atlantic coasts of Europe, Africa and South America.",
    "voice": "pt-br",
    "aliases": [
      "Português"
    ],
    "pin": "Salvador, Brazil",
    "lat": -12.97,
    "lon": -38.5,
    "places": "Brazil, Portugal, Angola, Mozambique and elsewhere",
    "fact": "The little wave over the a in pão marks nasal sound. Pão means bread.",
    "phrases": [
      [
        "Não há perguntas tolas.",
        "There are no stupid questions.",
        "1268491"
      ],
      [
        "Você quer jogar tênis conosco?",
        "Do you want to play tennis with us?",
        "1264366"
      ],
      [
        "O ônibus parou.",
        "The bus stopped.",
        "1264361"
      ]
    ]
  },
  {
    "name": "Polish",
    "hint": "Its speakers live between the Baltic Sea and the Carpathian Mountains.",
    "voice": "pl",
    "aliases": [
      "Polski"
    ],
    "pin": "Kraków, Poland",
    "lat": 50.06,
    "lon": 19.94,
    "places": "Poland and Polish-speaking communities worldwide",
    "fact": "The stroke changes the sound. In modern standard Polish, ł sounds much like the English w in water.",
    "phrases": [
      [
        "Tam możesz naładować telefon.",
        "You can charge your phone there.",
        "1005682"
      ],
      [
        "Jak długo musimy tu czekać?",
        "How long do we have to wait here?",
        "1005714"
      ],
      [
        "Mogę pożyczyć na chwilę twój telefon?",
        "Can I borrow your phone for a moment?",
        "1005721"
      ]
    ]
  },
  {
    "name": "Ukrainian",
    "hint": "Follow the Dnipro River south toward the Black Sea.",
    "voice": "uk",
    "aliases": [
      "Українська"
    ],
    "pin": "Kyiv, Ukraine",
    "lat": 50.45,
    "lon": 30.52,
    "places": "Ukraine and diaspora communities worldwide",
    "fact": "Ukrainian has a special form for calling someone by name. When you greet Olena, you say “Олено!”",
    "phrases": [
      [
        "Я доїв.",
        "I'm finished eating.",
        "1109913"
      ],
      [
        "Мені 30.",
        "I'm thirty.",
        "1109919"
      ],
      [
        "Хтозна.",
        "I have no idea.",
        "1109914"
      ]
    ]
  },
  {
    "name": "Russian",
    "hint": "You can hear it on a train journey from the Baltic Sea to the Pacific.",
    "voice": "ru",
    "aliases": [
      "Русский"
    ],
    "pin": "Moscow, Russia",
    "lat": 55.75,
    "lon": 37.62,
    "places": "Russia, Kazakhstan, Kyrgyzstan and beyond",
    "fact": "Russian uses two everyday words for blue. Голубой is light blue and синий is a deeper blue.",
    "phrases": [
      [
        "Что ты ещё узнал про Тома?",
        "What else did you find out about Tom?",
        "1283982"
      ]
    ]
  },
  {
    "name": "Japanese",
    "hint": "Think of an island chain off the eastern coast of Asia.",
    "voice": "ja",
    "aliases": [
      "日本語",
      "Nihongo"
    ],
    "pin": "Tokyo, Japan",
    "lat": 35.68,
    "lon": 139.69,
    "places": "Japan and Japanese communities abroad",
    "fact": "Japanese uses different counting words for different shapes. Flat things like tickets take 枚 (mai), while long things like pencils take 本 (hon).",
    "phrases": [
      [
        "何を食べた？",
        "What did you eat?",
        "1283526"
      ],
      [
        "電話して。",
        "Call me.",
        "1283528"
      ],
      [
        "お金はどこ？",
        "Where's the money?",
        "1283547"
      ]
    ]
  },
  {
    "name": "Czech",
    "hint": "Look inland in Central Europe, where the Vltava River winds through the capital.",
    "voice": "cs",
    "aliases": [
      "Čeština"
    ],
    "pin": "Prague, Czechia",
    "lat": 50.08,
    "lon": 14.44,
    "places": "Czechia and communities in Slovakia",
    "fact": "Czech can use an r or an l as the heart of a syllable. The word krk means neck and has no written vowel.",
    "phrases": [
      [
        "Vážně?",
        "Really?",
        "807324"
      ],
      [
        "Zajímavé.",
        "Interesting.",
        "807330"
      ],
      [
        "Opatrně!",
        "Look out!",
        "807333"
      ]
    ]
  }
];
