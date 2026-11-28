// Dane stref czasowych IANA (z współrzędnymi), miasta, stacje pływowe oraz geometria mapy świata (Equirectangular 360x180)

export const DEFAULT_CITIES = [
  { id: 'warsaw', name: 'Warszawa', country: 'Polska', timeZone: 'Europe/Warsaw', lat: 52.23, lon: 21.01 },
  { id: 'london', name: 'Londyn', country: 'Wielka Brytania', timeZone: 'Europe/London', lat: 51.51, lon: -0.13 },
  { id: 'new_york', name: 'Nowy Jork', country: 'USA', timeZone: 'America/New_York', lat: 40.71, lon: -74.01 },
  { id: 'tokyo', name: 'Tokio', country: 'Japonia', timeZone: 'Asia/Tokyo', lat: 35.68, lon: 139.69 },
  { id: 'sydney', name: 'Sydney', country: 'Australia', timeZone: 'Australia/Sydney', lat: -33.87, lon: 151.21 },
  { id: 'los_angeles', name: 'Los Angeles', country: 'USA', timeZone: 'America/Los_Angeles', lat: 34.05, lon: -118.24 },
];

export const FEATURED_CITIES = [
  { name: 'Warszawa', country: 'Polska', timeZone: 'Europe/Warsaw', lat: 52.23, lon: 21.01 },
  { name: 'Gdańsk', country: 'Polska', timeZone: 'Europe/Warsaw', lat: 54.35, lon: 18.65 },
  { name: 'Kraków', country: 'Polska', timeZone: 'Europe/Warsaw', lat: 50.06, lon: 19.94 },
  { name: 'Wrocław', country: 'Polska', timeZone: 'Europe/Warsaw', lat: 51.11, lon: 17.04 },
  { name: 'Szczecin', country: 'Polska', timeZone: 'Europe/Warsaw', lat: 53.43, lon: 14.55 },
  { name: 'Zakopane', country: 'Polska', timeZone: 'Europe/Warsaw', lat: 49.30, lon: 19.95 },
  { name: 'Hel', country: 'Polska', timeZone: 'Europe/Warsaw', lat: 54.61, lon: 18.80 },
  { name: 'Londyn', country: 'Wielka Brytania', timeZone: 'Europe/London', lat: 51.51, lon: -0.13 },
  { name: 'Paryż', country: 'Francja', timeZone: 'Europe/Paris', lat: 48.86, lon: 2.35 },
  { name: 'Berlin', country: 'Niemcy', timeZone: 'Europe/Berlin', lat: 52.52, lon: 13.40 },
  { name: 'Madryt', country: 'Hiszpania', timeZone: 'Europe/Madrid', lat: 40.42, lon: -3.70 },
  { name: 'Lizbona', country: 'Portugalia', timeZone: 'Europe/Lisbon', lat: 38.72, lon: -9.14 },
  { name: 'Rzym', country: 'Włochy', timeZone: 'Europe/Rome', lat: 41.90, lon: 12.50 },
  { name: 'Ateny', country: 'Grecja', timeZone: 'Europe/Athens', lat: 37.98, lon: 23.73 },
  { name: 'Helsinki', country: 'Finlandia', timeZone: 'Europe/Helsinki', lat: 60.17, lon: 24.94 },
  { name: 'Sztokholm', country: 'Szwecja', timeZone: 'Europe/Stockholm', lat: 59.33, lon: 18.07 },
  { name: 'Oslo', country: 'Norwegia', timeZone: 'Europe/Oslo', lat: 59.91, lon: 10.75 },
  { name: 'Tromsø', country: 'Norwegia', timeZone: 'Europe/Oslo', lat: 69.65, lon: 18.96 },
  { name: 'Reykjavik', country: 'Islandia', timeZone: 'Atlantic/Reykjavik', lat: 64.15, lon: -21.94 },
  { name: 'Kijów', country: 'Ukraina', timeZone: 'Europe/Kyiv', lat: 50.45, lon: 30.52 },
  { name: 'Stambuł', country: 'Turcja', timeZone: 'Europe/Istanbul', lat: 41.01, lon: 28.98 },
  { name: 'Kair', country: 'Egipt', timeZone: 'Africa/Cairo', lat: 30.04, lon: 31.24 },
  { name: 'Casablanca', country: 'Maroko', timeZone: 'Africa/Casablanca', lat: 33.57, lon: -7.59 },
  { name: 'Nairobi', country: 'Kenia', timeZone: 'Africa/Nairobi', lat: -1.29, lon: 36.82 },
  { name: 'Johannesburg', country: 'RPA', timeZone: 'Africa/Johannesburg', lat: -26.20, lon: 28.05 },
  { name: 'Dubaj', country: 'ZEA', timeZone: 'Asia/Dubai', lat: 25.20, lon: 55.27 },
  { name: 'Nowe Delhi', country: 'Indie', timeZone: 'Asia/Kolkata', lat: 28.61, lon: 77.21 },
  { name: 'Bangkok', country: 'Tajlandia', timeZone: 'Asia/Bangkok', lat: 13.76, lon: 100.50 },
  { name: 'Singapur', country: 'Singapur', timeZone: 'Asia/Singapore', lat: 1.35, lon: 103.82 },
  { name: 'Hongkong', country: 'Chiny', timeZone: 'Asia/Hong_Kong', lat: 22.32, lon: 114.17 },
  { name: 'Pekin', country: 'Chiny', timeZone: 'Asia/Shanghai', lat: 39.90, lon: 116.41 },
  { name: 'Seul', country: 'Korea Płd.', timeZone: 'Asia/Seoul', lat: 37.57, lon: 126.98 },
  { name: 'Tokio', country: 'Japonia', timeZone: 'Asia/Tokyo', lat: 35.68, lon: 139.69 },
  { name: 'Sydney', country: 'Australia', timeZone: 'Australia/Sydney', lat: -33.87, lon: 151.21 },
  { name: 'Melbourne', country: 'Australia', timeZone: 'Australia/Melbourne', lat: -37.81, lon: 144.96 },
  { name: 'Perth', country: 'Australia', timeZone: 'Australia/Perth', lat: -31.95, lon: 115.86 },
  { name: 'Auckland', country: 'Nowa Zelandia', timeZone: 'Pacific/Auckland', lat: -36.85, lon: 174.76 },
  { name: 'Nowy Jork', country: 'USA', timeZone: 'America/New_York', lat: 40.71, lon: -74.01 },
  { name: 'Chicago', country: 'USA', timeZone: 'America/Chicago', lat: 41.88, lon: -87.63 },
  { name: 'Denver', country: 'USA', timeZone: 'America/Denver', lat: 39.74, lon: -104.99 },
  { name: 'Los Angeles', country: 'USA', timeZone: 'America/Los_Angeles', lat: 34.05, lon: -118.24 },
  { name: 'San Francisco', country: 'USA', timeZone: 'America/Los_Angeles', lat: 37.77, lon: -122.42 },
  { name: 'Anchorage', country: 'USA', timeZone: 'America/Anchorage', lat: 61.22, lon: -149.90 },
  { name: 'Honolulu', country: 'Hawaje, USA', timeZone: 'Pacific/Honolulu', lat: 21.31, lon: -157.86 },
  { name: 'Toronto', country: 'Kanada', timeZone: 'America/Toronto', lat: 43.65, lon: -79.38 },
  { name: 'Vancouver', country: 'Kanada', timeZone: 'America/Vancouver', lat: 49.28, lon: -123.12 },
  { name: 'Meksyk', country: 'Meksyk', timeZone: 'America/Mexico_City', lat: 19.43, lon: -99.13 },
  { name: 'Bogota', country: 'Kolumbia', timeZone: 'America/Bogota', lat: 4.71, lon: -74.07 },
  { name: 'Lima', country: 'Peru', timeZone: 'America/Lima', lat: -12.05, lon: -77.04 },
  { name: 'Santiago', country: 'Chile', timeZone: 'America/Santiago', lat: -33.45, lon: -70.67 },
  { name: 'Rio de Janeiro', country: 'Brazylia', timeZone: 'America/Sao_Paulo', lat: -22.91, lon: -43.17 },
  { name: 'Buenos Aires', country: 'Argentyna', timeZone: 'America/Argentina/Buenos_Aires', lat: -34.60, lon: -58.38 },
  { name: 'Ushuaia', country: 'Argentyna', timeZone: 'America/Argentina/Ushuaia', lat: -54.80, lon: -68.30 },
];

export const TIDE_STATIONS = [
  { id: 'auto', name: 'Punkt obserwacji (model pływowy)', sea: 'Lokalny / Oceaniczny', lat: 54.35, lon: 18.65, rangeMeters: 2.2, phaseLagHours: 0.4, isAuto: true },
  { id: 'gdansk', name: 'Gdańsk / Zatoka Gdańska', sea: 'Morze Bałtyckie (mikropływ)', lat: 54.41, lon: 18.67, timeZone: 'Europe/Warsaw', rangeMeters: 0.14, phaseLagHours: 2.1 },
  { id: 'swinoujscie', name: 'Świnoujście', sea: 'Morze Bałtyckie (mikropływ)', lat: 53.91, lon: 14.25, timeZone: 'Europe/Warsaw', rangeMeters: 0.18, phaseLagHours: 1.6 },
  { id: 'dover', name: 'Dover (Kanał La Manche)', sea: 'Morze Północne', lat: 51.12, lon: 1.32, timeZone: 'Europe/London', rangeMeters: 5.9, phaseLagHours: 5.4 },
  { id: 'brest', name: 'Brest (Bretania)', sea: 'Ocean Atlantycki', lat: 48.38, lon: -4.49, timeZone: 'Europe/Paris', rangeMeters: 6.1, phaseLagHours: 3.8 },
  { id: 'lisbon', name: 'Lizbona', sea: 'Ocean Atlantycki', lat: 38.71, lon: -9.14, timeZone: 'Europe/Lisbon', rangeMeters: 3.3, phaseLagHours: 2.4 },
  { id: 'new_york', name: 'Nowy Jork (The Battery)', sea: 'Ocean Atlantycki', lat: 40.70, lon: -74.02, timeZone: 'America/New_York', rangeMeters: 1.7, phaseLagHours: 4.1 },
  { id: 'sf', name: 'San Francisco (Golden Gate)', sea: 'Ocean Spokojny', lat: 37.81, lon: -122.47, timeZone: 'America/Los_Angeles', rangeMeters: 2.0, phaseLagHours: 4.9 },
  { id: 'tokyo', name: 'Zatoka Tokijska', sea: 'Ocean Spokojny', lat: 35.63, lon: 139.77, timeZone: 'Asia/Tokyo', rangeMeters: 1.8, phaseLagHours: 5.1 },
];

// [timeZone, countryCode, lat, lon]
export const IANA_ZONES = [["Europe/Andorra","AD",42.5,1.517],["Asia/Dubai","AE",25.3,55.3],["Asia/Kabul","AF",34.517,69.2],["Europe/Tirane","AL",41.333,19.833],["Asia/Yerevan","AM",40.183,44.5],["Antarctica/Casey","AQ",-66.283,110.517],["Antarctica/Davis","AQ",-68.583,77.967],["Antarctica/Mawson","AQ",-67.6,62.883],["Antarctica/Palmer","AQ",-64.8,-64.1],["Antarctica/Rothera","AQ",-67.567,-68.133],["Antarctica/Troll","AQ",-72.011,2.535],["Antarctica/Vostok","AQ",-78.4,106.9],["America/Argentina/Buenos_Aires","AR",-34.6,-58.45],["America/Argentina/Cordoba","AR",-31.4,-64.183],["America/Argentina/Salta","AR",-24.783,-65.417],["America/Argentina/Jujuy","AR",-24.183,-65.3],["America/Argentina/Tucuman","AR",-26.817,-65.217],["America/Argentina/Catamarca","AR",-28.467,-65.783],["America/Argentina/La_Rioja","AR",-29.433,-66.85],["America/Argentina/San_Juan","AR",-31.533,-68.517],["America/Argentina/Mendoza","AR",-32.883,-68.817],["America/Argentina/San_Luis","AR",-33.317,-66.35],["America/Argentina/Rio_Gallegos","AR",-51.633,-69.217],["America/Argentina/Ushuaia","AR",-54.8,-68.3],["Pacific/Pago_Pago","AS",-14.267,-170.7],["Europe/Vienna","AT",48.217,16.333],["Australia/Lord_Howe","AU",-31.55,159.083],["Antarctica/Macquarie","AU",-54.5,158.95],["Australia/Hobart","AU",-42.883,147.317],["Australia/Melbourne","AU",-37.817,144.967],["Australia/Sydney","AU",-33.867,151.217],["Australia/Broken_Hill","AU",-31.95,141.45],["Australia/Brisbane","AU",-27.467,153.033],["Australia/Lindeman","AU",-20.267,149.0],["Australia/Adelaide","AU",-34.917,138.583],["Australia/Darwin","AU",-12.467,130.833],["Australia/Perth","AU",-31.95,115.85],["Australia/Eucla","AU",-31.717,128.867],["Asia/Baku","AZ",40.383,49.85],["America/Barbados","BB",13.1,-59.617],["Asia/Dhaka","BD",23.717,90.417],["Europe/Brussels","BE",50.833,4.333],["Europe/Sofia","BG",42.683,23.317],["Atlantic/Bermuda","BM",32.283,-64.767],["America/La_Paz","BO",-16.5,-68.15],["America/Noronha","BR",-3.85,-32.417],["America/Belem","BR",-1.45,-48.483],["America/Fortaleza","BR",-3.717,-38.5],["America/Recife","BR",-8.05,-34.9],["America/Araguaina","BR",-7.2,-48.2],["America/Maceio","BR",-9.667,-35.717],["America/Bahia","BR",-12.983,-38.517],["America/Sao_Paulo","BR",-23.533,-46.617],["America/Campo_Grande","BR",-20.45,-54.617],["America/Cuiaba","BR",-15.583,-56.083],["America/Santarem","BR",-2.433,-54.867],["America/Porto_Velho","BR",-8.767,-63.9],["America/Boa_Vista","BR",2.817,-60.667],["America/Manaus","BR",-3.133,-60.017],["America/Eirunepe","BR",-6.667,-69.867],["America/Rio_Branco","BR",-9.967,-67.8],["Asia/Thimphu","BT",27.467,89.65],["Europe/Minsk","BY",53.9,27.567],["America/Belize","BZ",17.5,-88.2],["America/St_Johns","CA",47.567,-52.717],["America/Halifax","CA",44.65,-63.6],["America/Glace_Bay","CA",46.2,-59.95],["America/Moncton","CA",46.1,-64.783],["America/Goose_Bay","CA",53.333,-60.417],["America/Toronto","CA",43.65,-79.383],["America/Iqaluit","CA",63.733,-68.467],["America/Winnipeg","CA",49.883,-97.15],["America/Resolute","CA",74.696,-94.829],["America/Rankin_Inlet","CA",62.817,-92.083],["America/Regina","CA",50.4,-104.65],["America/Swift_Current","CA",50.283,-107.833],["America/Edmonton","CA",53.55,-113.467],["America/Cambridge_Bay","CA",69.114,-105.053],["America/Inuvik","CA",68.35,-133.717],["America/Vancouver","CA",49.267,-123.117],["America/Dawson_Creek","CA",55.767,-120.233],["America/Fort_Nelson","CA",58.8,-122.7],["America/Whitehorse","CA",60.717,-135.05],["America/Dawson","CA",64.067,-139.417],["Europe/Zurich","CH",47.383,8.533],["Africa/Abidjan","CI",5.317,-4.033],["Pacific/Rarotonga","CK",-21.233,-159.767],["America/Santiago","CL",-33.45,-70.667],["America/Coyhaique","CL",-45.567,-72.067],["America/Punta_Arenas","CL",-53.15,-70.917],["Pacific/Easter","CL",-27.15,-109.433],["Asia/Shanghai","CN",31.233,121.467],["Asia/Urumqi","CN",43.8,87.583],["America/Bogota","CO",4.6,-74.083],["America/Costa_Rica","CR",9.933,-84.083],["America/Havana","CU",23.133,-82.367],["Atlantic/Cape_Verde","CV",14.917,-23.517],["Asia/Nicosia","CY",35.167,33.367],["Asia/Famagusta","CY",35.117,33.95],["Europe/Prague","CZ",50.083,14.433],["Europe/Berlin","DE",52.5,13.367],["America/Santo_Domingo","DO",18.467,-69.9],["Africa/Algiers","DZ",36.783,3.05],["America/Guayaquil","EC",-2.167,-79.833],["Pacific/Galapagos","EC",-0.9,-89.6],["Europe/Tallinn","EE",59.417,24.75],["Africa/Cairo","EG",30.05,31.25],["Africa/El_Aaiun","EH",27.15,-13.2],["Europe/Madrid","ES",40.4,-3.683],["Africa/Ceuta","ES",35.883,-5.317],["Atlantic/Canary","ES",28.1,-15.4],["Europe/Helsinki","FI",60.167,24.967],["Pacific/Fiji","FJ",-18.133,178.417],["Atlantic/Stanley","FK",-51.7,-57.85],["Pacific/Kosrae","FM",5.317,162.983],["Atlantic/Faroe","FO",62.017,-6.767],["Europe/Paris","FR",48.867,2.333],["Europe/London","GB",51.508,-0.125],["Asia/Tbilisi","GE",41.717,44.817],["America/Cayenne","GF",4.933,-52.333],["Europe/Gibraltar","GI",36.133,-5.35],["America/Nuuk","GL",64.183,-51.733],["America/Danmarkshavn","GL",76.767,-18.667],["America/Scoresbysund","GL",70.483,-21.967],["America/Thule","GL",76.567,-68.783],["Europe/Athens","GR",37.967,23.717],["Atlantic/South_Georgia","GS",-54.267,-36.533],["America/Guatemala","GT",14.633,-90.517],["Pacific/Guam","GU",13.467,144.75],["Africa/Bissau","GW",11.85,-15.583],["America/Guyana","GY",6.8,-58.167],["Asia/Hong_Kong","HK",22.283,114.15],["America/Tegucigalpa","HN",14.1,-87.217],["America/Port-au-Prince","HT",18.533,-72.333],["Europe/Budapest","HU",47.5,19.083],["Asia/Jakarta","ID",-6.167,106.8],["Asia/Pontianak","ID",-0.033,109.333],["Asia/Makassar","ID",-5.117,119.4],["Asia/Jayapura","ID",-2.533,140.7],["Europe/Dublin","IE",53.333,-6.25],["Asia/Jerusalem","IL",31.781,35.224],["Asia/Kolkata","IN",22.533,88.367],["Indian/Chagos","IO",-7.333,72.417],["Asia/Baghdad","IQ",33.35,44.417],["Asia/Tehran","IR",35.667,51.433],["Europe/Rome","IT",41.9,12.483],["America/Jamaica","JM",17.968,-76.793],["Asia/Amman","JO",31.95,35.933],["Asia/Tokyo","JP",35.654,139.745],["Africa/Nairobi","KE",-1.283,36.817],["Asia/Bishkek","KG",42.9,74.6],["Pacific/Tarawa","KI",1.417,173.0],["Pacific/Kanton","KI",-2.783,-171.717],["Pacific/Kiritimati","KI",1.867,-157.333],["Asia/Pyongyang","KP",39.017,125.75],["Asia/Seoul","KR",37.55,126.967],["Asia/Almaty","KZ",43.25,76.95],["Asia/Qyzylorda","KZ",44.8,65.467],["Asia/Qostanay","KZ",53.2,63.617],["Asia/Aqtobe","KZ",50.283,57.167],["Asia/Aqtau","KZ",44.517,50.267],["Asia/Atyrau","KZ",47.117,51.933],["Asia/Oral","KZ",51.217,51.35],["Asia/Beirut","LB",33.883,35.5],["Asia/Colombo","LK",6.933,79.85],["Africa/Monrovia","LR",6.3,-10.783],["Europe/Vilnius","LT",54.683,25.317],["Europe/Riga","LV",56.95,24.1],["Africa/Tripoli","LY",32.9,13.183],["Africa/Casablanca","MA",33.65,-7.583],["Europe/Chisinau","MD",47.0,28.833],["Pacific/Kwajalein","MH",9.083,167.333],["Asia/Yangon","MM",16.783,96.167],["Asia/Ulaanbaatar","MN",47.917,106.883],["Asia/Hovd","MN",48.017,91.65],["Asia/Macau","MO",22.197,113.542],["America/Martinique","MQ",14.6,-61.083],["Europe/Malta","MT",35.9,14.517],["Indian/Mauritius","MU",-20.167,57.5],["Indian/Maldives","MV",4.167,73.5],["America/Mexico_City","MX",19.4,-99.15],["America/Cancun","MX",21.083,-86.767],["America/Merida","MX",20.967,-89.617],["America/Monterrey","MX",25.667,-100.317],["America/Matamoros","MX",25.833,-97.5],["America/Chihuahua","MX",28.633,-106.083],["America/Ciudad_Juarez","MX",31.733,-106.483],["America/Ojinaga","MX",29.567,-104.417],["America/Mazatlan","MX",23.217,-106.417],["America/Bahia_Banderas","MX",20.8,-105.25],["America/Hermosillo","MX",29.067,-110.967],["America/Tijuana","MX",32.533,-117.017],["Asia/Kuching","MY",1.55,110.333],["Africa/Maputo","MZ",-25.967,32.583],["Africa/Windhoek","NA",-22.567,17.1],["Pacific/Noumea","NC",-22.267,166.45],["Pacific/Norfolk","NF",-29.05,167.967],["Africa/Lagos","NG",6.45,3.4],["America/Managua","NI",12.15,-86.283],["Asia/Kathmandu","NP",27.717,85.317],["Pacific/Nauru","NR",-0.517,166.917],["Pacific/Niue","NU",-19.017,-169.917],["Pacific/Auckland","NZ",-36.867,174.767],["Pacific/Chatham","NZ",-43.95,-176.55],["America/Panama","PA",8.967,-79.533],["America/Lima","PE",-12.05,-77.05],["Pacific/Tahiti","PF",-17.533,-149.567],["Pacific/Marquesas","PF",-9.0,-139.5],["Pacific/Gambier","PF",-23.133,-134.95],["Pacific/Port_Moresby","PG",-9.5,147.167],["Pacific/Bougainville","PG",-6.217,155.567],["Asia/Manila","PH",14.587,120.968],["Asia/Karachi","PK",24.867,67.05],["Europe/Warsaw","PL",52.25,21.0],["America/Miquelon","PM",47.05,-56.333],["Pacific/Pitcairn","PN",-25.067,-130.083],["America/Puerto_Rico","PR",18.468,-66.106],["Asia/Gaza","PS",31.5,34.467],["Asia/Hebron","PS",31.533,35.095],["Europe/Lisbon","PT",38.717,-9.133],["Atlantic/Madeira","PT",32.633,-16.9],["Atlantic/Azores","PT",37.733,-25.667],["Pacific/Palau","PW",7.333,134.483],["America/Asuncion","PY",-25.267,-57.667],["Asia/Qatar","QA",25.283,51.533],["Europe/Bucharest","RO",44.433,26.1],["Europe/Belgrade","RS",44.833,20.5],["Europe/Kaliningrad","RU",54.717,20.5],["Europe/Moscow","RU",55.756,37.618],["Europe/Simferopol","RU",44.95,34.1],["Europe/Kirov","RU",58.6,49.65],["Europe/Volgograd","RU",48.733,44.417],["Europe/Astrakhan","RU",46.35,48.05],["Europe/Saratov","RU",51.567,46.033],["Europe/Ulyanovsk","RU",54.333,48.4],["Europe/Samara","RU",53.2,50.15],["Asia/Yekaterinburg","RU",56.85,60.6],["Asia/Omsk","RU",55.0,73.4],["Asia/Novosibirsk","RU",55.033,82.917],["Asia/Barnaul","RU",53.367,83.75],["Asia/Tomsk","RU",56.5,84.967],["Asia/Novokuznetsk","RU",53.75,87.117],["Asia/Krasnoyarsk","RU",56.017,92.833],["Asia/Irkutsk","RU",52.267,104.333],["Asia/Chita","RU",52.05,113.467],["Asia/Yakutsk","RU",62.0,129.667],["Asia/Khandyga","RU",62.656,135.554],["Asia/Vladivostok","RU",43.167,131.933],["Asia/Ust-Nera","RU",64.56,143.227],["Asia/Magadan","RU",59.567,150.8],["Asia/Sakhalin","RU",46.967,142.7],["Asia/Srednekolymsk","RU",67.467,153.717],["Asia/Kamchatka","RU",53.017,158.65],["Asia/Anadyr","RU",64.75,177.483],["Asia/Riyadh","SA",24.633,46.717],["Pacific/Guadalcanal","SB",-9.533,160.2],["Africa/Khartoum","SD",15.6,32.533],["Asia/Singapore","SG",1.283,103.85],["America/Paramaribo","SR",5.833,-55.167],["Africa/Juba","SS",4.85,31.617],["Africa/Sao_Tome","ST",0.333,6.733],["America/El_Salvador","SV",13.7,-89.2],["Asia/Damascus","SY",33.5,36.3],["America/Grand_Turk","TC",21.467,-71.133],["Africa/Ndjamena","TD",12.117,15.05],["Asia/Bangkok","TH",13.75,100.517],["Asia/Dushanbe","TJ",38.583,68.8],["Pacific/Fakaofo","TK",-9.367,-171.233],["Asia/Dili","TL",-8.55,125.583],["Asia/Ashgabat","TM",37.95,58.383],["Africa/Tunis","TN",36.8,10.183],["Pacific/Tongatapu","TO",-21.133,-175.2],["Europe/Istanbul","TR",41.017,28.967],["Asia/Taipei","TW",25.05,121.5],["Europe/Kyiv","UA",50.433,30.517],["America/New_York","US",40.714,-74.006],["America/Detroit","US",42.331,-83.046],["America/Kentucky/Louisville","US",38.254,-85.759],["America/Kentucky/Monticello","US",36.83,-84.849],["America/Indiana/Indianapolis","US",39.768,-86.158],["America/Indiana/Vincennes","US",38.677,-87.529],["America/Indiana/Winamac","US",41.051,-86.603],["America/Indiana/Marengo","US",38.376,-86.345],["America/Indiana/Petersburg","US",38.492,-87.279],["America/Indiana/Vevay","US",38.748,-85.067],["America/Chicago","US",41.85,-87.65],["America/Indiana/Tell_City","US",37.953,-86.761],["America/Indiana/Knox","US",41.296,-86.625],["America/Menominee","US",45.108,-87.614],["America/North_Dakota/Center","US",47.116,-101.299],["America/North_Dakota/New_Salem","US",46.845,-101.411],["America/North_Dakota/Beulah","US",47.264,-101.778],["America/Denver","US",39.739,-104.984],["America/Boise","US",43.614,-116.203],["America/Phoenix","US",33.448,-112.073],["America/Los_Angeles","US",34.052,-118.243],["America/Anchorage","US",61.218,-149.9],["America/Juneau","US",58.302,-134.42],["America/Sitka","US",57.176,-135.302],["America/Metlakatla","US",55.127,-131.576],["America/Yakutat","US",59.547,-139.727],["America/Nome","US",64.501,-165.406],["America/Adak","US",51.88,-176.658],["Pacific/Honolulu","US",21.307,-157.858],["America/Montevideo","UY",-34.909,-56.213],["Asia/Samarkand","UZ",39.667,66.8],["Asia/Tashkent","UZ",41.333,69.3],["America/Caracas","VE",10.5,-66.933],["Asia/Ho_Chi_Minh","VN",10.75,106.667],["Pacific/Efate","VU",-17.667,168.417],["Pacific/Apia","WS",-13.833,-171.733],["Africa/Johannesburg","ZA",-26.25,28.0]];

// Uproszczone kontury kontynentów w układzie Equirectangular: x = lon + 180, y = 90 - lat (360 x 180)
export const WORLD_CONTINENT_PATHS = [
  // Ameryka Północna i Środkowa
  'M 12 24 L 22 19 L 42 19 L 65 20 L 82 14 L 96 15 L 106 23 L 98 30 L 116 32 L 125 38 L 115 44 L 109 47 L 104 53 L 99 63 L 96 60 L 90 61 L 84 65 L 83 70 L 89 70 L 93 74 L 98 80 L 103 82 L 98 83 L 92 78 L 84 74 L 77 73 L 71 67 L 67 60 L 63 62 L 66 68 L 62 67 L 57 57 L 55 44 L 46 37 L 35 32 L 24 31 L 16 28 Z',
  // Grenlandia
  'M 122 10 L 138 6 L 158 8 L 165 14 L 155 21 L 142 25 L 135 30 L 128 24 L 121 17 Z',
  // Kuba / Karaiby
  'M 95 67 L 104 68 L 106 70 L 96 69 Z',
  // Ameryka Południowa
  'M 103 80 L 112 79 L 121 83 L 131 89 L 144 95 L 145 103 L 139 112 L 131 118 L 124 126 L 117 136 L 113 145 L 107 144 L 106 132 L 108 119 L 107 108 L 99 95 L 100 86 Z',
  // Wielka Brytania i Irlandia
  'M 173 31 L 177 31 L 179 36 L 181 39 L 175 40 L 174 36 Z M 169 35 L 172 35 L 172 38 L 169 38 Z',
  // Islandia
  'M 156 24 L 165 23 L 166 26 L 157 27 Z',
  // Europa + Azja (Eurazja)
  'M 171 53 L 171 47 L 176 46 L 178 42 L 183 40 L 187 37 L 185 30 L 191 23 L 201 19 L 212 19 L 222 23 L 234 21 L 245 17 L 260 15 L 278 13 L 296 17 L 315 19 L 336 20 L 351 23 L 348 28 L 339 29 L 342 36 L 337 40 L 335 33 L 325 36 L 320 43 L 311 49 L 308 55 L 304 52 L 302 58 L 298 63 L 290 69 L 284 74 L 285 84 L 284 89 L 280 86 L 278 79 L 273 73 L 268 70 L 262 72 L 257 82 L 251 74 L 247 67 L 238 66 L 232 63 L 234 60 L 238 59 L 231 55 L 225 57 L 222 65 L 228 74 L 224 77 L 217 69 L 213 60 L 215 55 L 207 53 L 206 49 L 203 52 L 198 51 L 195 54 L 191 49 L 187 47 L 182 51 L 178 51 L 175 54 Z',
  // Afryka
  'M 174 54 L 184 53 L 192 54 L 197 57 L 205 58 L 212 59 L 218 69 L 224 78 L 231 78 L 227 87 L 220 96 L 220 105 L 215 113 L 208 122 L 200 125 L 195 118 L 192 106 L 190 95 L 188 86 L 180 85 L 171 84 L 164 78 L 163 72 L 168 63 L 171 57 Z',
  // Madagaskar
  'M 224 103 L 229 102 L 229 114 L 224 115 Z',
  // Japonia
  'M 309 55 L 314 52 L 321 47 L 325 45 L 323 50 L 317 55 L 311 59 Z',
  // Sumatra, Jawa, Borneo, Filipiny, Nowa Gwinea
  'M 275 84 L 284 93 L 282 96 L 274 87 Z M 285 96 L 296 98 L 296 100 L 285 98 Z M 289 84 L 297 84 L 298 92 L 290 93 Z M 301 73 L 306 73 L 307 83 L 302 83 Z M 312 91 L 327 95 L 329 100 L 316 97 Z',
  // Australia
  'M 294 112 L 303 105 L 312 102 L 319 105 L 323 101 L 330 109 L 334 118 L 329 127 L 320 129 L 314 123 L 303 124 L 294 122 Z',
  // Nowa Zelandia
  'M 346 125 L 351 124 L 354 130 L 348 137 L 345 135 Z',
  // Antarktyda (zarys szelfu)
  'M 0 166 L 45 164 L 90 167 L 125 160 L 145 166 L 210 163 L 270 161 L 325 163 L 360 166 L 360 180 L 0 180 Z',
];
