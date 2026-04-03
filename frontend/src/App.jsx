import { useState, useRef, useEffect, useCallback, useMemo, createContext, useContext } from "react";
import { WORLD_MAP_BASE64 } from "./mapData";

// ─── THEME SYSTEM ───
const themes = {
  dark: {
    gold:"#d4a853",goldLight:"#e8c97a",goldDim:"rgba(212,168,83,0.15)",
    bg1:"#080b12",bg2:"#0d1117",bg3:"#131920",
    surface:"rgba(255,255,255,0.03)",surfaceHover:"rgba(255,255,255,0.06)",
    border:"rgba(255,255,255,0.06)",borderHover:"rgba(212,168,83,0.25)",
    text1:"#e8e4dc",text2:"#9ca3af",text3:"#4b5563",
    red:"#ef4444",green:"#22c55e",blue:"#3b82f6",purple:"#a855f7",
    yellow:"#eab308",cyan:"#06b6d4",orange:"#f97316",
    cardBg:"rgba(12,15,22,0.95)",overlayBg:"rgba(0,0,0,0.85)",
    inputBg:"rgba(255,255,255,0.03)",
    landFill:"rgba(212,168,83,0.07)",landStroke:"rgba(212,168,83,0.18)",
    oceanBg1:"rgba(20,30,50,0.9)",oceanBg2:"rgba(8,11,18,0.95)",
    gridColor:"212,168,83",
  },
  light: {
    gold:"#b8860b",goldLight:"#d4a853",goldDim:"rgba(184,134,11,0.1)",
    bg1:"#f8f6f1",bg2:"#f0ede5",bg3:"#e8e4da",
    surface:"rgba(0,0,0,0.03)",surfaceHover:"rgba(0,0,0,0.06)",
    border:"rgba(0,0,0,0.08)",borderHover:"rgba(184,134,11,0.25)",
    text1:"#1a1a1a",text2:"#555555",text3:"#999999",
    red:"#dc2626",green:"#16a34a",blue:"#2563eb",purple:"#9333ea",
    yellow:"#ca8a04",cyan:"#0891b2",orange:"#ea580c",
    cardBg:"rgba(255,255,255,0.97)",overlayBg:"rgba(255,255,255,0.9)",
    inputBg:"rgba(0,0,0,0.03)",
    landFill:"rgba(120,100,60,0.12)",landStroke:"rgba(120,100,60,0.3)",
    oceanBg1:"rgba(220,218,210,0.9)",oceanBg2:"rgba(200,196,186,0.95)",
    gridColor:"100,80,20",
  }
};
const ThemeCtx = createContext();
const useTheme = () => useContext(ThemeCtx);
const TYPE_C_KEYS = {Conflict:"red",Economic:"yellow",Policy:"blue",Health:"green",Technology:"purple",Environment:"cyan",Social:"orange"};
const STATUS_C_KEYS = {Active:"red",Escalating:"red",Resolved:"green",Developing:"yellow",Frozen:"blue"};
const REL_C_BASE = {allied:"#22c55e",opposed:"#ef4444",neutral:"#6b7280",trading:"#eab308",sanctioning:"#ef4444",supporting:"#3b82f6",proxy:"#a855f7"};
const IMPACT_C_KEYS = {high:"red",medium:"yellow",low:"green"};
const MN = {fontFamily:"'JetBrains Mono',monospace"};

// ─── SIMPLIFIED CONTINENT OUTLINES (lon,lat pairs) ───
// Each continent is an array of polygons, each polygon is [lng,lat] pairs
// Simplified to ~800 total points for performance
const CONTINENTS = [
  // North America
  [[-130,50],[-125,60],[-115,62],[-110,65],[-100,65],[-95,70],[-85,72],[-75,72],[-65,65],[-60,55],[-65,45],[-70,43],[-75,35],[-80,25],[-85,30],[-90,30],[-97,26],[-105,20],[-100,18],[-90,15],[-85,10],[-80,8],[-78,9],[-82,15],[-85,20],[-88,22],[-90,28],[-95,30],[-97,28],[-100,30],[-105,32],[-115,32],[-120,35],[-122,37],[-124,42],[-125,48],[-130,50]],
  // South America
  [[-80,10],[-75,12],[-70,12],[-65,10],[-60,5],[-52,3],[-45,0],[-40,-3],[-38,-8],[-35,-10],[-37,-15],[-40,-20],[-42,-23],[-45,-24],[-48,-28],[-52,-33],[-55,-35],[-58,-38],[-65,-42],[-68,-47],[-70,-50],[-73,-48],[-75,-45],[-72,-38],[-72,-33],[-70,-28],[-70,-18],[-75,-15],[-76,-10],[-78,-5],[-80,0],[-78,5],[-80,10]],
  // Europe
  [[-10,36],[-8,44],[-5,45],[0,48],[2,51],[5,52],[8,55],[12,55],[15,55],[18,55],[20,54],[24,55],[28,56],[30,60],[28,65],[25,70],[20,70],[15,68],[10,63],[5,58],[0,52],[-5,50],[-10,44],[-10,36]],
  // Africa
  [[-15,12],[-18,15],[-15,28],[-10,32],[-5,35],[0,36],[10,37],[15,33],[20,32],[25,32],[30,30],[33,28],[35,25],[40,12],[42,11],[45,12],[50,10],[42,0],[40,-5],[38,-10],[35,-18],[33,-25],[30,-30],[28,-33],[22,-35],[18,-34],[15,-28],[12,-20],[10,-10],[8,-5],[5,4],[2,5],[-5,5],[-10,8],[-15,12]],
  // Asia
  [[28,38],[30,42],[35,42],[40,43],[45,40],[50,37],[52,40],[55,42],[58,45],[60,50],[65,55],[70,55],[72,60],[75,58],[80,55],[85,50],[90,48],[95,45],[100,42],[105,40],[110,38],[115,35],[120,35],[122,38],[125,40],[128,42],[130,45],[135,45],[140,42],[142,45],[145,50],[148,55],[150,58],[155,60],[160,62],[165,60],[170,63],[175,65],[180,66],[180,55],[175,50],[170,50],[165,48],[160,45],[145,42],[140,38],[135,35],[130,34],[128,38],[125,35],[122,30],[120,23],[118,20],[110,18],[108,15],[105,10],[100,2],[98,5],[95,8],[90,22],[88,25],[85,28],[80,30],[75,35],[70,38],[68,38],[65,30],[60,25],[58,28],[55,25],[50,25],[48,28],[45,35],[42,38],[40,38],[35,38],[30,38],[28,38]],
  // Australia
  [[115,-35],[115,-30],[118,-22],[120,-18],[125,-15],[130,-12],[133,-12],[136,-14],[138,-16],[140,-18],[142,-15],[145,-15],[148,-18],[150,-22],[153,-25],[153,-28],[152,-32],[150,-35],[148,-38],[145,-38],[140,-38],[135,-35],[130,-33],[125,-33],[120,-34],[115,-35]],
  // Greenland
  [[-55,60],[-50,62],[-45,65],[-40,68],[-35,72],[-28,76],[-20,78],[-18,80],[-22,82],[-30,83],[-40,82],[-50,80],[-55,75],[-58,70],[-55,65],[-55,60]],
  // Indonesia / SE Asia islands
  [[95,6],[98,4],[100,2],[103,1],[105,0],[107,-2],[108,-5],[110,-7],[112,-8],[115,-8],[117,-6],[120,-5],[122,-6],[125,-8],[127,-5],[130,-3],[132,-2],[135,-4],[137,-6],[140,-8],[140,-5],[137,-2],[135,0],[132,1],[128,2],[125,1],[122,0],[118,1],[115,3],[112,2],[110,0],[107,1],[105,3],[100,5],[95,6]],
  // Japan
  [[130,31],[131,33],[133,35],[136,37],[138,38],[140,40],[142,43],[145,45],[143,42],[141,40],[140,38],[138,36],[135,34],[132,32],[130,31]],
  // UK & Ireland
  [[-10,52],[-8,54],[-6,55],[-5,58],[-3,58],[-1,58],[0,56],[1,53],[0,51],[-3,50],[-5,50],[-6,52],[-10,52]],
  // New Zealand
  [[168,-45],[170,-44],[172,-42],[174,-40],[176,-38],[178,-37],[177,-40],[175,-42],[173,-44],[170,-46],[168,-45]],
  // Madagascar
  [[44,-13],[46,-14],[48,-16],[49,-20],[48,-24],[46,-25],[44,-24],[43,-20],[44,-16],[44,-13]],
];

// ─── REGION DATABASE ───
const REGIONS = [
  {name:"United States",emoji:"🇺🇸",lat:40,lng:-100,r:15,
    current:["US-China tariff war escalation","2026 midterm election campaigns","Federal Reserve interest rate decisions","AI regulation debates in Congress","Immigration policy overhaul","Semiconductor manufacturing push","Student loan policy changes","Climate infrastructure spending"],
    historical:["9/11 Attacks (2001)","Moon Landing (1969)","Civil Rights Movement (1960s)","Great Depression (1929)","Pearl Harbor (1941)","Watergate Scandal (1972)","Cold War (1947-1991)","Hurricane Katrina (2005)","2008 Financial Crisis","COVID-19 Pandemic Response (2020)","January 6 Capitol Riot (2021)","Cuban Missile Crisis (1962)","Vietnam War (1955-1975)","American Revolution (1776)","Atomic Bombings of Japan (1945)"]},
  {name:"Canada",emoji:"🇨🇦",lat:56,lng:-100,r:14,
    current:["Housing affordability crisis","US-Canada trade tensions","Indigenous reconciliation efforts"],
    historical:["Confederation (1867)","Quebec Referendum (1995)","Residential Schools legacy","War of 1812","FLQ Crisis (1970)","Discovery of Insulin (1921)","Vimy Ridge (1917)","NAFTA signing (1994)","Trucker convoy protests (2022)","Terry Fox Marathon of Hope (1980)"]},
  {name:"Mexico",emoji:"🇲🇽",lat:23,lng:-102,r:8,
    current:["Cartel violence and security policy","US-Mexico border dynamics","Nearshoring manufacturing boom"],
    historical:["Mexican Revolution (1910)","Aztec Empire fall (1521)","Mexican-American War (1846)","1968 Tlatelolco Massacre","NAFTA impact on agriculture","2017 Earthquake","Drug War escalation (2006)","Oil nationalization (1938)","Zapatista uprising (1994)","Independence from Spain (1821)"]},
  {name:"Brazil",emoji:"🇧🇷",lat:-10,lng:-52,r:12,
    current:["Amazon deforestation policy","Lula economic reforms","Social inequality protests"],
    historical:["Portuguese colonization (1500)","Abolition of slavery (1888)","Military dictatorship (1964-85)","2014 FIFA World Cup protests","Impeachment of Dilma (2016)","Amazon fires crisis (2019)","Vargas Era (1930-45)","Founding of Brasília (1960)","COVID devastation (2020-21)","January 8 riots (2023)"]},
  {name:"Argentina",emoji:"🇦🇷",lat:-35,lng:-64,r:8,
    current:["Milei libertarian economic reforms","Inflation crisis management","Lithium mining expansion"],
    historical:["Falklands War (1982)","Dirty War (1976-83)","2001 Economic collapse","Perón era","Maradona's Hand of God (1986)","Mothers of Plaza de Mayo","Tango culture origins","Debt default (2001)","World Cup 2022 victory","Eva Perón legacy"]},
  {name:"United Kingdom",emoji:"🇬🇧",lat:53,lng:-2,r:6,
    current:["Brexit economic aftermath","Cost of living crisis","AI safety leadership push"],
    historical:["World War II Blitz (1940)","British Empire dissolution","Industrial Revolution","Magna Carta (1215)","Brexit referendum (2016)","Thatcher era reforms","Northern Ireland Troubles","Queen Elizabeth II reign","Scottish independence movement","London 2012 Olympics"]},
  {name:"France",emoji:"🇫🇷",lat:47,lng:2,r:6,
    current:["Pension reform protests","Nuclear energy expansion","Immigration policy debates"],
    historical:["French Revolution (1789)","Napoleon Bonaparte era","World War I trenches","May 1968 protests","Algerian War (1954-62)","Charlie Hebdo attack (2015)","Paris Climate Agreement (2015)","Fall of the Bastille","Dreyfus Affair","Yellow Vest movement (2018)"]},
  {name:"Germany",emoji:"🇩🇪",lat:51,lng:10,r:5,
    current:["Energy transition post-Russia","Economic slowdown concerns","Far-right AfD rise"],
    historical:["Fall of Berlin Wall (1989)","Nazi regime & Holocaust","German reunification (1990)","Weimar Republic","World War I defeat","Marshall Plan recovery","Wirtschaftswunder (1950s)","2015 refugee crisis","East Germany (DDR)","Reformation by Luther (1517)"]},
  {name:"Russia",emoji:"🇷🇺",lat:62,lng:100,r:18,
    current:["Ukraine war continuation","Economic sanctions impact","Arctic military buildup"],
    historical:["Russian Revolution (1917)","Soviet Union collapse (1991)","Cold War","Stalin's purges","Siege of Leningrad (1941-44)","Chernobyl disaster (1986)","Crimea annexation (2014)","Glasnost and Perestroika","Cuban Missile Crisis","Fall of the Romanovs"]},
  {name:"Ukraine",emoji:"🇺🇦",lat:49,lng:32,r:5,
    current:["Russia-Ukraine war frontlines","EU membership push","Reconstruction planning"],
    historical:["Holodomor famine (1932-33)","Chernobyl disaster (1986)","Orange Revolution (2004)","Euromaidan (2014)","Crimea annexation","Independence from USSR (1991)","Cossack Hetmanate","MH17 shootdown (2014)","Donbas conflict begins (2014)","Zelensky's election (2019)"]},
  {name:"India",emoji:"🇮🇳",lat:22,lng:78,r:10,
    current:["Economic growth and tech boom","India-China border tensions","Space program ISRO achievements"],
    historical:["Independence & Partition (1947)","Mahatma Gandhi's movement","1962 Indo-China War","Emergency period (1975-77)","Economic liberalization (1991)","Nuclear tests (1998)","26/11 Mumbai attacks (2008)","Green Revolution","Kashmir conflict","Chandrayaan Moon mission (2023)"]},
  {name:"China",emoji:"🇨🇳",lat:35,lng:105,r:12,
    current:["US-China trade war","Taiwan strait tensions","Economic slowdown and property crisis"],
    historical:["Chinese Revolution (1949)","Cultural Revolution (1966-76)","Tiananmen Square (1989)","Great Leap Forward","Deng Xiaoping reforms (1978)","Opium Wars (1839-60)","Hong Kong handover (1997)","COVID-19 origin (2019)","Belt and Road Initiative","One-child policy era"]},
  {name:"Japan",emoji:"🇯🇵",lat:36,lng:138,r:5,
    current:["Yen weakness and economic policy","Defense spending increase","Population decline crisis"],
    historical:["Hiroshima & Nagasaki (1945)","Meiji Restoration (1868)","Fukushima disaster (2011)","Economic bubble burst (1991)","Pearl Harbor attack (1941)","Post-war miracle growth","Aum Shinrikyo attack (1995)","Tokyo Olympics 2020","Samurai era end","2011 Tsunami"]},
  {name:"South Korea",emoji:"🇰🇷",lat:36,lng:128,r:4,
    current:["North Korea tensions","K-culture global dominance","Semiconductor industry leadership"],
    historical:["Korean War (1950-53)","Miracle on the Han River","1988 Seoul Olympics","IMF crisis (1997)","Gwangju Uprising (1980)","Democratization (1987)","Sewol ferry disaster (2014)","Candlelight Revolution (2016)","Korean Wave rise","Partition of Korea (1945)"]},
  {name:"North Korea",emoji:"🇰🇵",lat:40,lng:127,r:3,
    current:["Nuclear weapons program","Kim Jong-un regime","Russia-DPRK military ties"],
    historical:["Korean War (1950-53)","Kim dynasty establishment","Famine of 1990s","Nuclear tests","DMZ creation (1953)","Kidnapping of foreigners","Juche ideology","Trump-Kim summits (2018-19)","Partition of Korea (1945)","Death of Kim Jong-il (2011)"]},
  {name:"Australia",emoji:"🇦🇺",lat:-26,lng:134,r:10,
    current:["AUKUS security pact","Climate change wildfires","Housing affordability crisis"],
    historical:["European colonization (1788)","Stolen Generations","Gallipoli campaign (1915)","2019-20 bushfire crisis","Aboriginal rights movement","Gold Rush (1850s)","Great Barrier Reef decline","Federation (1901)","Port Arthur massacre (1996)","Apology to Indigenous peoples (2008)"]},
  {name:"Israel",emoji:"🇮🇱",lat:31,lng:35,r:3,
    current:["Gaza conflict escalation","Judicial reform crisis","Iran proxy tensions"],
    historical:["Creation of Israel (1948)","Six-Day War (1967)","Yom Kippur War (1973)","Oslo Accords (1993)","Intifadas","Camp David Accords (1978)","Lebanon War (2006)","Gaza wars","Rabin assassination (1995)","Abraham Accords (2020)"]},
  {name:"Palestine",emoji:"🇵🇸",lat:31.5,lng:35.2,r:2,
    current:["Gaza humanitarian crisis","West Bank settlement expansion","International recognition push"],
    historical:["Nakba (1948)","First Intifada (1987)","Second Intifada (2000)","Oslo Accords (1993)","Gaza blockade (2007)","UN recognition votes","Hamas-Fatah split","PLO formation (1964)","Balfour Declaration (1917)","2023 Oct 7 attack"]},
  {name:"Iran",emoji:"🇮🇷",lat:32,lng:53,r:7,
    current:["Nuclear tensions with West","Mahsa Amini protest aftermath","Regional proxy influence"],
    historical:["Islamic Revolution (1979)","Iran-Iraq War (1980-88)","Hostage Crisis (1979-81)","CIA coup of Mossadegh (1953)","Green Movement (2009)","Nuclear deal JCPOA (2015)","Iran-Contra affair","Stuxnet cyberattack (2010)","Constitutional Revolution (1906)","2022 Women Life Freedom protests"]},
  {name:"Saudi Arabia",emoji:"🇸🇦",lat:24,lng:45,r:7,
    current:["Vision 2030 transformation","OPEC+ oil production policy","Normalization diplomacy"],
    historical:["Discovery of oil (1938)","Kingdom unification (1932)","1973 Oil Embargo","Gulf War (1991)","9/11 aftermath","Mecca Grand Mosque seizure (1979)","Women driving ban lifted (2018)","Khashoggi assassination (2018)","Arab Spring response","NEOM megaproject"]},
  {name:"Turkey",emoji:"🇹🇷",lat:39,lng:35,r:6,
    current:["Erdogan's expanding power","Earthquake recovery","NATO-Russia balancing act"],
    historical:["Ottoman Empire fall (1922)","Atatürk's reforms","2016 coup attempt","Armenian Genocide (1915)","Cyprus invasion (1974)","Gezi Park protests (2013)","EU membership bid","Kurdish conflict","2023 earthquake","Hagia Sophia reconversion (2020)"]},
  {name:"Egypt",emoji:"🇪🇬",lat:27,lng:30,r:5,
    current:["Economic crisis and IMF reforms","Suez Canal importance","Regional diplomacy"],
    historical:["Ancient Egyptian civilization","Suez Crisis (1956)","Camp David Accords (1978)","Arab Spring revolution (2011)","Military coup (2013)","Building of Aswan Dam","Tutankhamun discovery (1922)","Nasser era","October War (1973)","Pyramids construction"]},
  {name:"Nigeria",emoji:"🇳🇬",lat:10,lng:8,r:6,
    current:["Boko Haram insurgency","Oil economy diversification","Youth unemployment crisis"],
    historical:["Independence (1960)","Biafra War (1967-70)","Military coups era","Oil boom (1970s)","Return to democracy (1999)","Chibok girls kidnapping (2014)","End SARS protests (2020)","Nollywood rise","Colonial legacy","Ogoni environmental movement"]},
  {name:"South Africa",emoji:"🇿🇦",lat:-30,lng:25,r:6,
    current:["Load-shedding energy crisis","Post-ANC political shift","Crime and inequality"],
    historical:["Apartheid era (1948-94)","Nelson Mandela's release (1990)","Soweto Uprising (1976)","Truth and Reconciliation","1994 first democratic election","Boer Wars","Sharpeville Massacre (1960)","Rugby World Cup 1995","Marikana massacre (2012)","Zulu Kingdom"]},
  {name:"Congo (DRC)",emoji:"🇨🇩",lat:-3,lng:25,r:6,
    current:["M23 rebel conflict","Cobalt mining human rights issues","Ebola outbreaks"],
    historical:["Belgian colonial atrocities","Lumumba assassination (1961)","Mobutu dictatorship","Congo Wars (1996-2003)","Rwandan genocide spillover","Independence (1960)","Conflict minerals crisis","Ebola outbreaks","Kabila era","Leopold II's exploitation"]},
  {name:"Ethiopia",emoji:"🇪🇹",lat:9,lng:39,r:5,
    current:["Tigray war aftermath","Grand Renaissance Dam dispute","Ethnic tensions"],
    historical:["Never colonized (except brief Italian)","Haile Selassie overthrow (1974)","1984 famine","Eritrean independence (1993)","Derg regime","Battle of Adwa (1896)","Lucy fossil discovery","Ethiopian Empire","Mengistu's Red Terror","2018 peace with Eritrea"]},
  {name:"Pakistan",emoji:"🇵🇰",lat:30,lng:70,r:6,
    current:["Political instability","Economic crisis and IMF","Climate flood recovery"],
    historical:["Partition (1947)","Bangladesh Liberation War (1971)","Nuclear tests (1998)","Benazir Bhutto assassination (2007)","Bin Laden raid (2011)","Military coups","Kashmir conflict","2005 Earthquake","Cricket diplomacy","Musharraf era"]},
  {name:"Afghanistan",emoji:"🇦🇫",lat:33,lng:66,r:5,
    current:["Taliban rule since 2021","Women's rights crisis","Humanitarian disaster"],
    historical:["Soviet invasion (1979)","Taliban first rule (1996-2001)","US invasion (2001)","US withdrawal (2021)","Mujahideen resistance","Durand Line dispute","British-Afghan Wars","Al-Qaeda safe haven","Opium trade","Democratic experiment (2004-21)"]},
  {name:"Indonesia",emoji:"🇮🇩",lat:-2,lng:118,r:8,
    current:["Nickel export dominance","Capital city relocation to Nusantara","Deforestation concerns"],
    historical:["Independence from Dutch (1945)","1965 anti-communist purge","Asian financial crisis (1997)","2004 Boxing Day Tsunami","Suharto dictatorship","East Timor independence","Bali bombings (2002)","Reformasi movement (1998)","Krakatoa eruption (1883)","Spice trade history"]},
  {name:"Philippines",emoji:"🇵🇭",lat:13,lng:122,r:5,
    current:["South China Sea standoffs","Marcos Jr. presidency","Overseas worker economy"],
    historical:["Spanish colonization (1565-1898)","US colonization","Japanese occupation WWII","Marcos dictatorship & EDSA Revolution (1986)","Typhoon Haiyan (2013)","Duterte drug war","People Power Revolution","Magellan's arrival (1521)","Moro conflict","Independence (1946)"]},
  {name:"Taiwan",emoji:"🇹🇼",lat:23.5,lng:121,r:3,
    current:["China-Taiwan tensions","Semiconductor global importance (TSMC)","US defense commitments"],
    historical:["Chinese Civil War retreat (1949)","Martial law era (1949-87)","Democratization (1990s)","1996 Taiwan Strait Crisis","Economic miracle","Sunflower Movement (2014)","WHO exclusion controversy","Japanese colonial period","Indigenous Formosan culture","First direct election (1996)"]},
  {name:"Vietnam",emoji:"🇻🇳",lat:16,lng:107,r:4,
    current:["Manufacturing boom (China+1)","South China Sea disputes","Anti-corruption campaign"],
    historical:["Vietnam War (1955-75)","Fall of Saigon (1975)","French Indochina","Doi Moi reforms (1986)","Ho Chi Minh Trail","Battle of Dien Bien Phu (1954)","Agent Orange legacy","Boat people exodus","Sino-Vietnamese War (1979)","Reunification"]},
  {name:"Thailand",emoji:"🇹🇭",lat:15,lng:101,r:4,
    current:["Pro-democracy movement","Tourism recovery","Military political influence"],
    historical:["Never colonized","2014 military coup","1997 Asian financial crisis","2004 Tsunami impact","2010 Red Shirt protests","King Bhumibol's reign","Siam to Thailand (1939)","Vietnam War staging area","2006 coup","2011 Bangkok floods"]},
  {name:"Myanmar",emoji:"🇲🇲",lat:20,lng:97,r:4,
    current:["Civil war after 2021 coup","Rohingya crisis ongoing","Resistance movement"],
    historical:["British colonization","2021 military coup","Aung San Suu Kyi detention","Rohingya genocide (2017)","Independence (1948)","8888 Uprising","Cyclone Nargis (2008)","Saffron Revolution (2007)","Ne Win military rule","2010 elections"]},
  // Grouped regions
  {name:"Central America",emoji:"🌎",lat:13,lng:-85,r:6,
    current:["Migration crisis to US","Climate vulnerability","Gang violence in El Salvador"],
    historical:["Maya civilization","Panama Canal construction (1914)","Nicaraguan Revolution (1979)","Guatemalan Civil War","Hurricane Mitch (1998)","Costa Rica abolishing army (1949)","Banana Republics era","El Salvador civil war","Belize independence (1981)","Central American independence (1821)"]},
  {name:"Caribbean",emoji:"🏝️",lat:18,lng:-72,r:6,
    current:["Haiti gang crisis","Climate change sea level threat","Cuba economic hardship"],
    historical:["Haitian Revolution (1804)","Cuban Revolution (1959)","Columbus arrival (1492)","Slave trade hub","Jamaica independence (1962)","Cuban Missile Crisis","Dominican Republic invasion (1965)","Hurricane Maria (2017)","Reggae & Bob Marley era","Sugar plantation economy"]},
  {name:"Scandinavia",emoji:"🇳🇴",lat:63,lng:14,r:7,
    current:["NATO expansion (Finland, Sweden)","Arctic resource competition","Nordic welfare model debates"],
    historical:["Viking Age (793-1066)","Nobel Prize establishment (1901)","World War II neutrality/occupation","Nordic welfare state creation","Finnish Winter War (1939)","Norwegian independence (1905)","Scandinavian design movement","Breivik attack (2011)","EU membership debates","Sami indigenous rights"]},
  {name:"Balkans",emoji:"🌍",lat:43,lng:21,r:5,
    current:["Serbia-Kosovo tensions","EU integration process","Bosnia ethnic divisions"],
    historical:["Yugoslav Wars (1991-99)","Srebrenica massacre (1995)","Assassination of Archduke Franz Ferdinand (1914)","Kosovo independence (2008)","Ottoman rule era","Tito's Yugoslavia","NATO bombing of Serbia (1999)","Bosnian War","Croatian independence","Greek debt crisis (2010s)"]},
  {name:"Central Asia",emoji:"🌏",lat:42,lng:66,r:8,
    current:["Russian influence vs China BRI","Water resource conflicts","Authoritarian governance"],
    historical:["Silk Road history","Soviet era collectivization","Independence from USSR (1991)","Great Game (Russia vs Britain)","Aral Sea disaster","Mongol Empire","Timurid Empire","Nuclear testing in Kazakhstan","Tulip Revolution Kyrgyzstan (2005)","Cotton slavery Uzbekistan"]},
  {name:"West Africa",emoji:"🌍",lat:10,lng:-5,r:8,
    current:["Military coups wave (Mali, Burkina, Niger)","Anti-French sentiment","Sahel terrorism"],
    historical:["Ghana Empire (300-1200)","Trans-Atlantic slave trade","Mali Empire & Mansa Musa","Ebola outbreak (2014)","Liberian civil wars","Sierra Leone civil war","Senegalese democracy","Guinea independence (1958)","Biafra War impact","Sahel desertification"]},
  {name:"East Africa",emoji:"🌍",lat:0,lng:35,r:7,
    current:["Somalia instability","Tanzania economic growth","Kenya tech hub growth"],
    historical:["Rwandan Genocide (1994)","Kenya independence (1963)","Tanzanian socialism (Ujamaa)","Zanzibar slave trade","Idi Amin's Uganda","Somali civil war","1998 embassy bombings","Ethiopian-Eritrean war","East African Community","Mau Mau uprising"]},
  {name:"Southeast Asia",emoji:"🌏",lat:5,lng:110,r:8,
    current:["ASEAN South China Sea response","Digital economy boom","Climate vulnerability"],
    historical:["Khmer Empire","Khmer Rouge genocide (1975-79)","Vietnam War spillover","2004 Indian Ocean Tsunami","Singapore independence (1965)","Indonesian revolution","Philippine-American War","Laotian Secret War","Spice Islands colonization","ASEAN formation (1967)"]},
  {name:"Oceania",emoji:"🏝️",lat:-15,lng:170,r:10,
    current:["Climate change existential threat","China-Pacific influence","Nuclear legacy cleanup"],
    historical:["Polynesian navigation","French nuclear tests in Pacific","Fiji coups","Papua New Guinea independence (1975)","Maori rights movement NZ","ANZUS treaty","Bougainville civil war","Nuclear free Pacific movement","Samoan independence (1962)","Bikini Atoll tests"]},
  {name:"Middle East",emoji:"🌍",lat:30,lng:44,r:7,
    current:["Yemen civil war","Iraq reconstruction","Syria conflict aftermath"],
    historical:["Mesopotamia - cradle of civilization","Ottoman Empire era","Sykes-Picot Agreement (1916)","Gulf War (1991)","Iraq War (2003)","Arab Spring (2011)","ISIS rise and fall","Lebanese Civil War","Yemeni unification","Jordan as refugee host"]},
  {name:"North Africa",emoji:"🌍",lat:30,lng:5,r:8,
    current:["Libya instability","Morocco-Western Sahara dispute","Tunisia democratic backslide"],
    historical:["Ancient Egypt","Carthage and Punic Wars","Arab conquest (7th century)","French colonization of Algeria","Libyan revolution (2011)","Tunisian revolution (2010-11)","Suez Crisis (1956)","Barbary pirates","Moroccan independence (1956)","Algerian War of Independence"]},
];

// ─── TICKER ───
const TICKER_ITEMS = [
  "⚔️ Russia-Ukraine: Frontline shifts reported in Donbas region",
  "📊 US-China: New tariff negotiations enter third round",
  "🌍 COP29: Climate commitments under review",
  "🤖 EU AI Act: Enforcement phase begins across member states",
  "⚔️ Middle East: Regional tensions escalate amid ceasefire talks",
  "📈 Global Markets: Emerging economies outperform forecasts",
  "🦠 WHO: New pandemic preparedness framework adopted",
  "🌊 South China Sea: Naval exercises increase tensions",
];
const EXAMPLES = [
  {l:"Russia-Ukraine War",i:"⚔️"},{l:"US-China Trade War",i:"📊"},
  {l:"COVID-19 Pandemic",i:"🦠"},{l:"Israel-Palestine Conflict",i:"⚔️"},
  {l:"EU AI Regulation",i:"🤖"},{l:"South China Sea Dispute",i:"🌊"},
  {l:"India-Pakistan Kashmir",i:"⚔️"},{l:"Climate Change COP28",i:"🌍"},
];
const TABS = [
  {id:"overview",l:"Overview",i:"◆"},{id:"map",l:"Map",i:"🌐"},
  {id:"players",l:"Players",i:"🔗"},{id:"ripple",l:"Ripple Effects",i:"📊"},
  {id:"timeline",l:"Timeline",i:"⏳"},
];
const LENS_TAB = {id:"lens",l:"Lens Analysis",i:"🔍"};

const BASE_SYS = `You are GeoLens, a global event intelligence engine. Analyze ANY major world event thoroughly.
Respond ONLY with valid JSON, no markdown, no backticks.
{"event_name":"Full name","type":"Conflict/Economic/Policy/Health/Technology/Environment/Social","period":"Start - End or Present","region":"Primary Region","coordinates":{"lat":0.0,"lng":0.0},"status":"Active/Escalating/Resolved/Developing/Frozen","summary":"5-7 sentences comprehensive neutral overview covering what happened, why it matters, current state, and global significance.","key_players":[{"name":"Name","role":"Role","stance":"2 sentences on their position and actions","type":"state/organization/individual/corporation"}],"root_causes":[{"cause":"Title","explanation":"2-3 sentences with specific details, dates, and context"}],"relationships":[{"from":"A","to":"B","type":"allied/opposed/neutral/trading/sanctioning/supporting/proxy","detail":"1-2 sentences"}],"ripple_effects":{"economy":{"impact":"high/medium/low","summary":"2-3 sentences with specific data or examples"},"regional_stability":{"impact":"high/medium/low","summary":"2-3 sentences"},"health":{"impact":"high/medium/low","summary":"2-3 sentences"},"society":{"impact":"high/medium/low","summary":"2-3 sentences"},"technology":{"impact":"high/medium/low","summary":"2-3 sentences"}},"timeline":[{"year":"YYYY","event":"Detailed description of what happened (1-2 sentences)"}],"related_regions":[{"name":"Country","lat":0.0,"lng":0.0,"impact":"1-2 sentences on specific impact"}]}
IMPORTANT: Include at least 4-6 root_causes, 5-8 key_players, 8-15 timeline entries spanning the full history, and 4-6 related_regions. Be detailed and specific. Use real data, names, and dates.
If unclear: {"error":"Could not identify event."}`;

const LENS_SYS = `You are GeoLens with a LENS feature. The user provides a MAIN EVENT and a LENS TOPIC. Analyze how the main event connects to, affects, or is affected by the lens topic.
Respond ONLY with valid JSON, no markdown, no backticks. Be creative — cover cultural, social, economic, memes, daily life, behavioral changes, etc.
{"event_name":"Full name","type":"Conflict/Economic/Policy/Health/Technology/Environment/Social","period":"Start - End or Present","region":"Region","coordinates":{"lat":0.0,"lng":0.0},"status":"Active/Escalating/Resolved/Developing/Frozen","summary":"5-7 sentences focusing on how the event relates to the lens topic with specific examples.","key_players":[{"name":"Name","role":"Role","stance":"2 sentences","type":"state/organization/individual/corporation"}],"root_causes":[{"cause":"Title","explanation":"2-3 sentences"}],"relationships":[{"from":"A","to":"B","type":"allied/opposed/neutral/trading/sanctioning/supporting/proxy","detail":"Brief"}],"ripple_effects":{"economy":{"impact":"high/medium/low","summary":"2-3 sentences"},"regional_stability":{"impact":"high/medium/low","summary":"2-3 sentences"},"health":{"impact":"high/medium/low","summary":"2-3 sentences"},"society":{"impact":"high/medium/low","summary":"2-3 sentences"},"technology":{"impact":"high/medium/low","summary":"2-3 sentences"}},"timeline":[{"year":"YYYY","event":"Detailed (1-2 sentences)"}],"related_regions":[{"name":"Country","lat":0.0,"lng":0.0,"impact":"1-2 sentences"}],"lens_analysis":{"lens_topic":"The lens topic","connection_summary":"4-6 sentences on the deep connection with specific examples.","direct_effects":[{"title":"Short title","detail":"3-4 sentences. Include cultural shifts, memes, daily life changes, behavioral patterns, social media trends, etc."}],"indirect_effects":[{"title":"Short title","detail":"3-4 sentences on indirect/butterfly-effect connections."}],"cultural_impact":"3-4 sentences on memes, social media, humor, coping, viral content with specific examples.","daily_life_changes":"3-4 sentences on how ordinary people's routines changed.","sentiment":"positive/negative/mixed/complex","relevance_score":85}}
IMPORTANT: Include at least 4-6 root_causes, 5-8 key_players, 8-15 timeline entries, 4-6 related_regions, 3-5 direct_effects, 2-4 indirect_effects.
If unclear: {"error":"Could not identify event or lens topic."}`;

const LMSGS = ["Intercepting satellite signals...","Decoding intelligence feeds...","Mapping geopolitical vectors...","Cross-referencing databases...","Triangulating sources...","Compiling briefing..."];
const LENS_LMSGS = ["Calibrating lens filter...","Cross-referencing cultural impacts...","Tracing socioeconomic ripples...","Mapping behavioral patterns...","Scanning media sentiment...","Building perspective..."];

const GEO_FACTS = [
  "🌍 There are 195 recognized countries in the world today.",
  "📊 The UN Security Council has 5 permanent members with veto power.",
  "🗺️ Africa has more countries (54) than any other continent.",
  "⚔️ The longest war in history lasted 335 years — Netherlands vs Isles of Scilly.",
  "🌊 Over 90% of global trade travels by sea.",
  "💰 The US dollar is used in over 65% of global transactions.",
  "🏛️ The Treaty of Westphalia (1648) created modern nation-states.",
  "🛢️ OPEC controls roughly 40% of global oil production.",
  "🌐 The internet reached 5 billion users worldwide.",
  "🏔️ More than half the world's population lives in Asia.",
  "📡 There are over 6,000 active satellites orbiting Earth.",
  "🤝 The European Union has 27 member states.",
  "💎 The DRC holds over 70% of the world's cobalt reserves.",
  "🚀 India's ISRO is the 4th space agency to reach Mars.",
  "📱 There are more mobile phones than people on Earth.",
  "⚡ China produces over 60% of the world's rare earth elements.",
  "🗳️ New Zealand was the first country to give women the vote (1893).",
  "🏦 Switzerland has been neutral since 1815 — over 200 years.",
  "🌾 Russia and Ukraine together produce ~30% of global wheat exports.",
  "🛰️ GPS was originally built by the US military in the 1970s.",
];

const GEO_TRIVIA = [
  {q:"Which country has the longest coastline?",a:"Canada",opts:["Canada","Indonesia","Russia","Australia"]},
  {q:"Which strait separates Europe from Africa?",a:"Strait of Gibraltar",opts:["Strait of Hormuz","Strait of Gibraltar","Bosporus","Strait of Malacca"]},
  {q:"Which country has the most UNESCO World Heritage sites?",a:"Italy",opts:["China","Italy","Spain","France"]},
  {q:"What is the smallest country by area?",a:"Vatican City",opts:["Monaco","Vatican City","San Marino","Liechtenstein"]},
  {q:"The Suez Canal connects which two seas?",a:"Mediterranean & Red Sea",opts:["Mediterranean & Red Sea","Black & Caspian","Arabian & Red Sea","Mediterranean & Black Sea"]},
  {q:"Which country produces the most coffee?",a:"Brazil",opts:["Colombia","Vietnam","Brazil","Ethiopia"]},
  {q:"NATO was founded in which year?",a:"1949",opts:["1945","1949","1955","1961"]},
  {q:"Which river is the longest in the world?",a:"Nile",opts:["Amazon","Nile","Yangtze","Mississippi"]},
  {q:"How many time zones does Russia span?",a:"11",opts:["7","9","11","13"]},
  {q:"Which is the most populous democracy?",a:"India",opts:["USA","India","Indonesia","Brazil"]},
  {q:"The Berlin Wall fell in which year?",a:"1989",opts:["1987","1989","1991","1993"]},
  {q:"Which country has the most islands?",a:"Sweden",opts:["Indonesia","Philippines","Sweden","Japan"]},
];

const FLOAT_EMOJIS = ["🌍","🏛️","⚔️","📊","🗺️","🛡️","🏴","🕊️","💣","📡","🚀","⚖️","🗳️","💰","🛢️","🌊","🔥","❄️","🤝","💎"];

// ─── INTERACTIVE LOADING COMPONENT ───
function LoadingScreen({query,isLens,phase}){
  const{T}=useTheme();
  const[elapsed,setElapsed]=useState(0);
  const[factIdx,setFactIdx]=useState(()=>Math.floor(Math.random()*GEO_FACTS.length));
  const[trivia]=useState(()=>{const s=[...GEO_TRIVIA].sort(()=>Math.random()-.5);return s;});
  const[tIdx,setTIdx]=useState(0);
  const[picked,setPicked]=useState(null);
  const[score,setScore]=useState(0);
  const[total,setTotal]=useState(0);
  const[floats,setFloats]=useState(()=>{
    const f=[];for(let i=0;i<12;i++)f.push({id:i,emoji:FLOAT_EMOJIS[Math.floor(Math.random()*FLOAT_EMOJIS.length)],x:Math.random()*90+5,y:Math.random()*80+10,vx:(Math.random()-.5)*0.3,vy:(Math.random()-.5)*0.3,popped:false,scale:1,size:Math.random()*14+18});
    return f;
  });
  const msgs=isLens?LENS_LMSGS:LMSGS;

  useEffect(()=>{const i=setInterval(()=>setElapsed(p=>p+1),1000);return()=>clearInterval(i);},[]);
  useEffect(()=>{const i=setInterval(()=>setFactIdx(p=>(p+1)%GEO_FACTS.length),4500);return()=>clearInterval(i);},[]);

  // Animate floating emojis
  useEffect(()=>{
    const i=setInterval(()=>{
      setFloats(prev=>prev.map(f=>{
        if(f.popped)return f;
        let nx=f.x+f.vx, ny=f.y+f.vy;
        let nvx=f.vx, nvy=f.vy;
        if(nx<2||nx>95){nvx=-nvx;nx=Math.max(2,Math.min(95,nx));}
        if(ny<2||ny>90){nvy=-nvy;ny=Math.max(2,Math.min(90,ny));}
        return{...f,x:nx,y:ny,vx:nvx,vy:nvy};
      }));
    },50);
    return()=>clearInterval(i);
  },[]);

  const popEmoji=(id)=>{
    setFloats(prev=>prev.map(f=>f.id===id?{...f,popped:true,scale:2}:f));
    setTimeout(()=>{
      setFloats(prev=>prev.map(f=>f.id===id?{...f,popped:false,scale:1,emoji:FLOAT_EMOJIS[Math.floor(Math.random()*FLOAT_EMOJIS.length)],x:Math.random()*90+5,y:Math.random()*80+10}:f));
    },600);
  };

  const pickAnswer=(opt)=>{
    if(picked!==null)return;
    setPicked(opt);
    setTotal(t=>t+1);
    if(opt===trivia[tIdx%trivia.length].a)setScore(s=>s+1);
    setTimeout(()=>{setPicked(null);setTIdx(i=>i+1);},1500);
  };

  const ct=trivia[tIdx%trivia.length];
  const pct=Math.min(((phase+1)/msgs.length)*100,95);
  const mm=Math.floor(elapsed/60);const ss=String(elapsed%60).padStart(2,"0");

  return(
    <div style={{padding:"20px 10px",animation:"fadeIn .4s",maxWidth:600,margin:"0 auto"}}>

      {/* Floating emoji pop zone */}
      <div style={{position:"relative",width:"100%",height:140,background:`linear-gradient(135deg,${T.goldDim},transparent)`,border:`1px solid ${T.gold}15`,borderRadius:16,marginBottom:16,overflow:"hidden",cursor:"crosshair",userSelect:"none"}}>
        <div style={{position:"absolute",top:8,left:12,...MN,fontSize:9,color:T.gold,opacity:0.6}}>👆 TAP THE SYMBOLS!</div>
        <div style={{position:"absolute",top:8,right:12,...MN,fontSize:9,color:T.text3}}>{mm}:{ss}</div>
        {floats.map(f=>(
          <div key={f.id} onClick={()=>popEmoji(f.id)} style={{
            position:"absolute",left:`${f.x}%`,top:`${f.y}%`,fontSize:f.size,
            transform:`translate(-50%,-50%) scale(${f.popped?2:1})`,
            opacity:f.popped?0:1,transition:"all .3s ease",cursor:"pointer",
            filter:f.popped?"blur(4px)":"none",userSelect:"none",
          }}>{f.emoji}</div>
        ))}
      </div>

      {/* Query + progress */}
      <div style={{textAlign:"center",marginBottom:16}}>
        <p style={{...MN,fontSize:9,color:T.gold,textTransform:"uppercase",letterSpacing:"0.15em",marginBottom:6}}>◆ Analyzing</p>
        <p style={{fontSize:15,fontWeight:600,color:T.text1,margin:"0 0 12px"}}>{query}</p>
        <div style={{width:"100%",maxWidth:350,height:4,background:T.surface,borderRadius:2,margin:"0 auto",overflow:"hidden"}}>
          <div style={{width:`${pct}%`,height:"100%",background:`linear-gradient(90deg,${T.gold},${T.goldLight})`,borderRadius:2,transition:"width 1.5s ease"}}/>
        </div>
      </div>

      {/* Steps */}
      <div style={{display:"flex",flexWrap:"wrap",justifyContent:"center",gap:6,marginBottom:18}}>
        {msgs.map((m,i)=>{
          const done=phase>i,active=phase===i;
          return <div key={i} style={{display:"flex",alignItems:"center",gap:4,padding:"3px 8px",borderRadius:6,
            background:done?`${T.green}15`:active?`${T.gold}15`:T.surface,
            border:`1px solid ${done?T.green+"30":active?T.gold+"30":T.border}`,
          }}>
            <span style={{fontSize:10,color:done?T.green:active?T.gold:T.text3}}>{done?"✓":active?"◆":"○"}</span>
            <span style={{...MN,fontSize:8,color:done?T.green:active?T.gold:T.text3}}>{m.replace("...","")}</span>
          </div>;
        })}
      </div>

      {/* Geo fact ticker */}
      <div style={{background:T.surface,border:`1px solid ${T.border}`,borderRadius:10,padding:"10px 14px",marginBottom:16,minHeight:40}}>
        <p style={{...MN,fontSize:9,color:T.text3,marginBottom:3}}>DID YOU KNOW?</p>
        <p key={factIdx} style={{margin:0,fontSize:12,color:T.text2,lineHeight:1.5,animation:"fadeIn .5s"}}>{GEO_FACTS[factIdx]}</p>
      </div>

      {/* Trivia mini-game */}
      <div style={{background:T.surface,border:`1px solid ${T.gold}15`,borderRadius:14,padding:16}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
          <span style={{...MN,fontSize:9,color:T.gold,textTransform:"uppercase",letterSpacing:"0.1em"}}>🧠 Quick Trivia</span>
          <span style={{...MN,fontSize:10,color:score>0?T.green:T.text3}}>{score}/{total}</span>
        </div>
        <p style={{fontSize:13,fontWeight:500,color:T.text1,marginBottom:10,lineHeight:1.4}}>{ct.q}</p>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6}}>
          {ct.opts.map((opt,i)=>{
            const isCorrect=opt===ct.a;
            const isPicked=picked===opt;
            const showResult=picked!==null;
            let bg=T.surface,bc=T.border,tc=T.text2;
            if(showResult&&isCorrect){bg=`${T.green}18`;bc=`${T.green}50`;tc=T.green;}
            else if(isPicked&&!isCorrect){bg=`${T.red}18`;bc=`${T.red}50`;tc=T.red;}
            return <button key={i} onClick={()=>pickAnswer(opt)} style={{
              padding:"8px 10px",fontSize:11,fontFamily:"'Outfit'",textAlign:"left",
              background:bg,border:`1px solid ${bc}`,borderRadius:8,color:tc,
              cursor:picked?"default":"pointer",transition:"all .2s",lineHeight:1.3,
            }}>{showResult&&isCorrect?"✓ ":""}{isPicked&&!isCorrect?"✗ ":""}{opt}</button>;
          })}
        </div>
      </div>
    </div>
  );
}

function tryParse(t){let c=t.replace(/```json\s*/g,"").replace(/```\s*/g,"").trim();try{return JSON.parse(c)}catch(e){}let r=c,br=0,bk=0,s=false,l='';for(let i=0;i<r.length;i++){const ch=r[i];if(ch==='"'&&l!=='\\')s=!s;if(!s){if(ch==='{')br++;if(ch==='}')br--;if(ch==='[')bk++;if(ch===']')bk--;}l=ch;}if(s)r+='"';for(let i=0;i<bk;i++)r+=']';for(let i=0;i<br;i++)r+='}';try{return JSON.parse(r)}catch(e){}return null;}

// ─── TICKER COMPONENT ───
function Ticker(){
  const {T}=useTheme();
  const [offset,setOffset]=useState(0);
  useEffect(()=>{const i=setInterval(()=>setOffset(p=>p-0.5),30);return()=>clearInterval(i);},[]);
  const items=[...TICKER_ITEMS,...TICKER_ITEMS];
  return(<div style={{width:"100%",overflow:"hidden",background:T.goldDim,borderBottom:`1px solid ${T.border}`,padding:"8px 0"}}>
    <div style={{display:"flex",gap:48,whiteSpace:"nowrap",transform:`translateX(${offset}px)`,willChange:"transform"}}>
      {items.map((t,i)=><span key={i} style={{...MN,fontSize:11,color:T.text2,letterSpacing:"0.02em",flexShrink:0}}>{t}</span>)}
    </div></div>);
}

// ─── COUNTER ───
function Counter({end,label,suffix=""}){
  const {T}=useTheme();const [val,setVal]=useState(0);const ref=useRef(null);const started=useRef(false);
  useEffect(()=>{const obs=new IntersectionObserver(([e])=>{if(e.isIntersecting&&!started.current){started.current=true;let s=0;const step=Math.ceil(end/40);const i=setInterval(()=>{s=Math.min(s+step,end);setVal(s);if(s>=end)clearInterval(i);},40);}},{threshold:0.3});if(ref.current)obs.observe(ref.current);return()=>obs.disconnect();},[end]);
  return(<div ref={ref} style={{textAlign:"center"}}><div style={{fontSize:"clamp(24px,5vw,36px)",fontWeight:700,color:T.gold,lineHeight:1,fontFamily:"'Outfit',sans-serif"}}>{val}{suffix}</div>
    <div style={{...MN,fontSize:"clamp(8px,1.5vw,10px)",color:T.text3,letterSpacing:"0.1em",textTransform:"uppercase",marginTop:6}}>{label}</div></div>);
}

// ─── 3D EARTH GLOBE WITH CONTINENTS ───
function Globe3D({onRegionClick}){
  const {T,mode}=useTheme();
  const canvasRef=useRef(null);
  const rotation=useRef({x:0.3,y:0});
  const dragging=useRef(false);
  const lastMouse=useRef({x:0,y:0});
  const autoRotate=useRef(true);
  const frameRef=useRef(null);
  const [popup,setPopup]=useState(null); // {region, screenX, screenY, expanded, filter}

  const project3D=useCallback((lat,lng,rx,ry,R,cx,cy)=>{
    const phi=(90-lat)*Math.PI/180;const theta=(lng+180)*Math.PI/180+ry;
    let x=R*Math.sin(phi)*Math.cos(theta);let y=R*Math.cos(phi);let z=R*Math.sin(phi)*Math.sin(theta);
    const cosX=Math.cos(rx),sinX=Math.sin(rx);const y2=y*cosX-z*sinX;const z2=y*sinX+z*cosX;
    return{x:cx+x,y:cy-y2,z:z2,visible:z2>-R*0.1};
  },[]);

  const reverseProject=useCallback((mx,my,rx,ry,R,cx,cy)=>{
    const dx=mx-cx,dy=-(my-cy);const dist=Math.sqrt(dx*dx+dy*dy);
    if(dist>R)return null;
    const z2=Math.sqrt(R*R-dx*dx-dy*dy);
    const cosX=Math.cos(rx),sinX=Math.sin(rx);
    const y=dy*cosX+z2*sinX;const z=(-dy*sinX+z2*cosX);
    const x=dx;
    const lat=90-Math.acos(Math.max(-1,Math.min(1,y/R)))*180/Math.PI;
    let lng=(Math.atan2(z,x)*180/Math.PI)-180-ry*180/Math.PI;
    while(lng<-180)lng+=360;while(lng>180)lng-=360;
    return{lat,lng};
  },[]);

  const findRegion=useCallback((lat,lng)=>{
    let best=null,bestDist=Infinity;
    for(const reg of REGIONS){
      const dlat=lat-reg.lat,dlng=lng-reg.lng;
      const d=Math.sqrt(dlat*dlat+dlng*dlng);
      if(d<reg.r&&d<bestDist){best=reg;bestDist=d;}
    }
    // Fallback: nearest region within 25 degrees
    if(!best){
      for(const reg of REGIONS){
        const dlat=lat-reg.lat,dlng=lng-reg.lng;
        const d=Math.sqrt(dlat*dlat+dlng*dlng);
        if(d<25&&d<bestDist){best=reg;bestDist=d;}
      }
    }
    return best;
  },[]);

  useEffect(()=>{
    const canvas=canvasRef.current;if(!canvas)return;
    const ctx=canvas.getContext("2d");
    const W=500,H=500;canvas.width=W;canvas.height=H;
    const cx=W/2,cy=H/2,R=190;

    const draw=()=>{
      if(autoRotate.current&&!dragging.current)rotation.current.y+=0.002;
      const{x:rx,y:ry}=rotation.current;
      ctx.clearRect(0,0,W,H);

      // Atmosphere
      const atm=ctx.createRadialGradient(cx,cy,R*0.8,cx,cy,R*1.4);
      atm.addColorStop(0,`rgba(${T.gridColor},0.02)`);atm.addColorStop(0.5,"rgba(59,130,246,0.03)");atm.addColorStop(1,"transparent");
      ctx.fillStyle=atm;ctx.fillRect(0,0,W,H);

      // Globe body
      const gb=ctx.createRadialGradient(cx-40,cy-40,10,cx,cy,R);
      gb.addColorStop(0,T.oceanBg1);gb.addColorStop(1,T.oceanBg2);
      ctx.beginPath();ctx.arc(cx,cy,R,0,Math.PI*2);ctx.fillStyle=gb;ctx.fill();
      ctx.strokeStyle=`rgba(${T.gridColor},0.15)`;ctx.lineWidth=1.5;ctx.stroke();

      // Grid
      for(let lat=-60;lat<=60;lat+=30){ctx.beginPath();for(let lng=0;lng<=360;lng+=3){const p=project3D(lat,lng,rx,ry,R,cx,cy);if(p.visible){if(lng===0||!project3D(lat,lng-3,rx,ry,R,cx,cy).visible)ctx.moveTo(p.x,p.y);else ctx.lineTo(p.x,p.y);}}ctx.strokeStyle=`rgba(${T.gridColor},0.04)`;ctx.lineWidth=0.5;ctx.stroke();}
      for(let lng=-180;lng<180;lng+=30){ctx.beginPath();for(let lat=-90;lat<=90;lat+=3){const p=project3D(lat,lng,rx,ry,R,cx,cy);if(p.visible){if(lat===-90||!project3D(lat-3,lng,rx,ry,R,cx,cy).visible)ctx.moveTo(p.x,p.y);else ctx.lineTo(p.x,p.y);}}ctx.strokeStyle=`rgba(${T.gridColor},0.03)`;ctx.lineWidth=0.5;ctx.stroke();}

      // Equator
      ctx.beginPath();for(let lng=0;lng<=360;lng+=2){const p=project3D(0,lng,rx,ry,R,cx,cy);if(p.visible){if(lng===0)ctx.moveTo(p.x,p.y);else ctx.lineTo(p.x,p.y);}}
      ctx.strokeStyle=`rgba(${T.gridColor},0.08)`;ctx.lineWidth=1;ctx.stroke();

      // ── CONTINENTS ──
      CONTINENTS.forEach(cont=>{
        ctx.beginPath();let started=false;let prevVisible=false;
        cont.forEach(([lng,lat],i)=>{
          const p=project3D(lat,lng,rx,ry,R,cx,cy);
          if(p.visible){
            if(!started||!prevVisible){ctx.moveTo(p.x,p.y);started=true;}
            else ctx.lineTo(p.x,p.y);
          }
          prevVisible=p.visible;
        });
        ctx.closePath();ctx.fillStyle=T.landFill;ctx.fill();
        ctx.strokeStyle=T.landStroke;ctx.lineWidth=0.8;ctx.stroke();
      });

      frameRef.current=requestAnimationFrame(draw);
    };
    draw();

    // Mouse handlers
    const onDown=(e)=>{dragging.current=true;autoRotate.current=false;const rect=canvas.getBoundingClientRect();lastMouse.current={x:e.clientX-rect.left,y:e.clientY-rect.top};};
    const onMove=(e)=>{
      if(dragging.current){
        const rect=canvas.getBoundingClientRect();const rawX=e.clientX-rect.left,rawY=e.clientY-rect.top;
        const dx=rawX-lastMouse.current.x,dy=rawY-lastMouse.current.y;
        rotation.current.y-=dx*0.005;rotation.current.x=Math.max(-1.2,Math.min(1.2,rotation.current.x+dy*0.005));
        lastMouse.current={x:rawX,y:rawY};
      }
      canvas.style.cursor=dragging.current?"grabbing":"grab";
    };
    const onUp=()=>{dragging.current=false;setTimeout(()=>{if(!dragging.current)autoRotate.current=true;},3000);};
    const onClick=(e)=>{
      const rect=canvas.getBoundingClientRect();
      const mx=(e.clientX-rect.left)*(W/rect.width),my=(e.clientY-rect.top)*(H/rect.height);
      const ll=reverseProject(mx,my,rotation.current.x,rotation.current.y,R,cx,cy);
      if(!ll)return;
      const region=findRegion(ll.lat,ll.lng);
      if(region){
        const screenX=e.clientX-rect.left;const screenY=e.clientY-rect.top;
        setPopup({region,screenX,screenY,expanded:false,filter:""});
        autoRotate.current=false;
      }
    };

    // Touch
    const onTS=(e)=>{if(e.touches.length===1){dragging.current=true;autoRotate.current=false;const rect=canvas.getBoundingClientRect();lastMouse.current={x:e.touches[0].clientX-rect.left,y:e.touches[0].clientY-rect.top};}};
    const onTM=(e)=>{if(dragging.current&&e.touches.length===1){e.preventDefault();const rect=canvas.getBoundingClientRect();const rawX=e.touches[0].clientX-rect.left,rawY=e.touches[0].clientY-rect.top;const dx=rawX-lastMouse.current.x,dy=rawY-lastMouse.current.y;rotation.current.y-=dx*0.005;rotation.current.x=Math.max(-1.2,Math.min(1.2,rotation.current.x+dy*0.005));lastMouse.current={x:rawX,y:rawY};}};
    const onTE=()=>{dragging.current=false;setTimeout(()=>{if(!dragging.current)autoRotate.current=true;},3000);};

    canvas.addEventListener("mousedown",onDown);canvas.addEventListener("mousemove",onMove);canvas.addEventListener("mouseup",onUp);
    canvas.addEventListener("mouseleave",()=>{dragging.current=false;});
    canvas.addEventListener("click",onClick);
    canvas.addEventListener("touchstart",onTS,{passive:false});canvas.addEventListener("touchmove",onTM,{passive:false});canvas.addEventListener("touchend",onTE);
    return()=>{if(frameRef.current)cancelAnimationFrame(frameRef.current);canvas.removeEventListener("mousedown",onDown);canvas.removeEventListener("mousemove",onMove);canvas.removeEventListener("mouseup",onUp);canvas.removeEventListener("click",onClick);canvas.removeEventListener("touchstart",onTS);canvas.removeEventListener("touchmove",onTM);canvas.removeEventListener("touchend",onTE);};
  },[project3D,reverseProject,findRegion,T,mode]);

  const dismissPopup=()=>setPopup(null);

  return(
    <div style={{position:"relative",display:"inline-block",width:"100%",maxWidth:420,zIndex:10}} onClick={(e)=>{if(e.target===e.currentTarget)dismissPopup();}}>
      <canvas ref={canvasRef} style={{width:"100%",height:"auto",aspectRatio:"1",cursor:"grab"}}/>
      {/* Floating region popup */}
      {popup&&<RegionPopup popup={popup} setPopup={setPopup} onEventSelect={(evtName)=>{dismissPopup();onRegionClick(evtName);}} containerMaxW={420}/>}
    </div>
  );
}

// ─── REGION POPUP ───
function RegionPopup({popup,setPopup,onEventSelect,containerMaxW}){
  const {T}=useTheme();
  const {region,screenX,screenY,expanded,filter}=popup;
  const popupRef=useRef(null);

  // Position: try to keep within bounds
  let left=screenX+10,top=screenY-10;
  if(left>containerMaxW-250)left=screenX-260;
  if(left<0)left=10;
  if(top<0)top=10;

  const currentItems=expanded?region.current:region.current.slice(0,3);
  const histItems=expanded?region.historical:region.historical.slice(0,4);
  const filt=filter.toLowerCase();
  const filteredCurrent=filt?currentItems.filter(e=>e.toLowerCase().includes(filt)):currentItems;
  const filteredHist=filt?histItems.filter(e=>e.toLowerCase().includes(filt)):histItems;

  useEffect(()=>{
    const handler=(e)=>{if(popupRef.current&&!popupRef.current.contains(e.target))setPopup(null);};
    setTimeout(()=>document.addEventListener("mousedown",handler),100);
    return()=>document.removeEventListener("mousedown",handler);
  },[setPopup]);

  return(
    <div ref={popupRef} style={{position:"absolute",left,top,width:260,maxHeight:expanded?420:300,overflowY:"auto",background:T.cardBg,border:`1px solid ${T.gold}30`,borderRadius:14,padding:16,zIndex:50,backdropFilter:"blur(12px)",boxShadow:`0 8px 32px rgba(0,0,0,0.4)`,animation:"fadeIn .2s ease both"}}>
      {/* Header */}
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
        <div style={{display:"flex",alignItems:"center",gap:6}}>
          <span style={{fontSize:18}}>{region.emoji}</span>
          <strong style={{fontSize:14,color:T.text1}}>{region.name}</strong>
        </div>
        <button onClick={()=>setPopup(null)} style={{background:"none",border:"none",color:T.text3,cursor:"pointer",fontSize:16,lineHeight:1}}>×</button>
      </div>

      {/* Search filter (in expanded mode) */}
      {expanded&&<input value={filter} onChange={e=>setPopup(p=>({...p,filter:e.target.value}))} placeholder="Filter events..." className="g-input"
        style={{width:"100%",padding:"6px 10px",fontSize:11,fontFamily:"'Outfit'",background:T.inputBg,border:`1px solid ${T.border}`,borderRadius:6,color:T.text1,marginBottom:10}}/>}

      {/* Current Events */}
      <div style={{marginBottom:10}}>
        <div style={{...MN,fontSize:9,color:T.gold,textTransform:"uppercase",letterSpacing:"0.12em",marginBottom:6}}>🔴 Now</div>
        <div style={{display:"flex",flexDirection:"column",gap:4}}>
          {filteredCurrent.map((ev,i)=>(
            <button key={i} onClick={()=>onEventSelect(`${ev} ${region.name}`)} style={{textAlign:"left",padding:"6px 10px",fontSize:11,fontFamily:"'Outfit'",background:T.surface,border:`1px solid ${T.border}`,borderRadius:8,color:T.text2,cursor:"pointer",transition:"all .2s",lineHeight:1.3}}
              onMouseEnter={e=>{e.target.style.borderColor=T.gold+"50";e.target.style.color=T.text1;}}
              onMouseLeave={e=>{e.target.style.borderColor=T.border;e.target.style.color=T.text2;}}>
              {ev}
            </button>
          ))}
          {filteredCurrent.length===0&&<p style={{fontSize:10,color:T.text3}}>No matches</p>}
        </div>
      </div>

      {/* Historical Events */}
      <div style={{marginBottom:10}}>
        <div style={{...MN,fontSize:9,color:T.gold,textTransform:"uppercase",letterSpacing:"0.12em",marginBottom:6}}>📜 History</div>
        <div style={{display:"flex",flexDirection:"column",gap:4}}>
          {filteredHist.map((ev,i)=>(
            <button key={i} onClick={()=>onEventSelect(ev)} style={{textAlign:"left",padding:"6px 10px",fontSize:11,fontFamily:"'Outfit'",background:T.surface,border:`1px solid ${T.border}`,borderRadius:8,color:T.text2,cursor:"pointer",transition:"all .2s",lineHeight:1.3}}
              onMouseEnter={e=>{e.target.style.borderColor=T.gold+"50";e.target.style.color=T.text1;}}
              onMouseLeave={e=>{e.target.style.borderColor=T.border;e.target.style.color=T.text2;}}>
              {ev}
            </button>
          ))}
          {filteredHist.length===0&&<p style={{fontSize:10,color:T.text3}}>No matches</p>}
        </div>
      </div>

      {/* Show more / less */}
      {!expanded&&(region.current.length>3||region.historical.length>4)&&(
        <button onClick={()=>setPopup(p=>({...p,expanded:true}))} style={{width:"100%",padding:"6px 0",fontSize:10,fontFamily:"'Outfit'",fontWeight:600,background:"none",border:`1px dashed ${T.gold}30`,borderRadius:6,color:T.gold,cursor:"pointer",marginTop:4}}>
          Show more events →
        </button>
      )}
      {expanded&&(
        <button onClick={()=>setPopup(p=>({...p,expanded:false,filter:""}))} style={{width:"100%",padding:"6px 0",fontSize:10,fontFamily:"'Outfit'",fontWeight:600,background:"none",border:`1px dashed ${T.gold}30`,borderRadius:6,color:T.gold,cursor:"pointer",marginTop:4}}>
          ← Show less
        </button>
      )}
    </div>
  );
}

// ─── AUTO-TYPING ───
function useAutoType(phrases,speed=80,pause=2000){
  const[text,setText]=useState("");const[idx,setIdx]=useState(0);const[charIdx,setCharIdx]=useState(0);const[deleting,setDeleting]=useState(false);
  useEffect(()=>{const phrase=phrases[idx];const timer=setTimeout(()=>{if(!deleting){if(charIdx<phrase.length){setText(phrase.slice(0,charIdx+1));setCharIdx(c=>c+1);}else setTimeout(()=>setDeleting(true),pause);}else{if(charIdx>0){setText(phrase.slice(0,charIdx-1));setCharIdx(c=>c-1);}else{setDeleting(false);setIdx((idx+1)%phrases.length);}}},deleting?40:speed);return()=>clearTimeout(timer);},[charIdx,deleting,idx,phrases,speed,pause]);
  return text;
}

// ─── SVG MAP WITH CONTINENT OUTLINES ───
function WorldMap({coordinates,relatedRegions,eventName,status}){
  const{T}=useTheme();const[tip,setTip]=useState(null);const sc=T[STATUS_C_KEYS[status]]||T.gold;
  const proj=(lat,lng)=>({x:Math.max(10,Math.min(790,((lng+180)/360)*800)),y:Math.max(10,Math.min(390,(((90-lat)/180)*400)*0.85+20))});
  const mp=coordinates?proj(coordinates.lat,coordinates.lng):null;const rps=(relatedRegions||[]).map(r=>({...r,...proj(r.lat,r.lng)}));
  // Convert continent data to SVG paths
  const continentPaths=CONTINENTS.map(cont=>cont.map(([lng,lat])=>{const p=proj(lat,lng);return`${p.x},${p.y}`;}).join(" "));
  return(<div style={{width:"100%",background:`${T.bg1}cc`,borderRadius:12,overflow:"hidden",border:`1px solid ${T.border}`}}>
    <svg viewBox="0 0 800 400" style={{width:"100%",display:"block"}}>
      <defs>
        <radialGradient id="mg"><stop offset="0%" stopColor={sc} stopOpacity="0.5"/><stop offset="100%" stopColor={sc} stopOpacity="0"/></radialGradient>
        <filter id="glow"><feGaussianBlur stdDeviation="3" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      {/* Grid lines */}
      {[...Array(7)].map((_,i)=><line key={`h${i}`} x1="0" y1={i*66} x2="800" y2={i*66} stroke={T.gold} strokeWidth="0.3" opacity="0.06"/>)}
      {[...Array(9)].map((_,i)=><line key={`v${i}`} x1={i*100} y1="0" x2={i*100} y2="400" stroke={T.gold} strokeWidth="0.3" opacity="0.06"/>)}
      {/* Continent fills */}
      {continentPaths.map((pts,i)=><polygon key={`cf${i}`} points={pts} fill={T.landFill} stroke={T.landStroke} strokeWidth="0.8" strokeLinejoin="round"/>)}
      {/* Connection lines from main point to related regions */}
      {mp&&rps.map((r,i)=><line key={i} x1={mp.x} y1={mp.y} x2={r.x} y2={r.y} stroke={T.gold} strokeWidth="0.8" strokeDasharray="4,4" opacity="0.3">
        <animate attributeName="strokeDashoffset" values="8;0" dur="1s" repeatCount="indefinite"/>
      </line>)}
      {/* Related region dots */}
      {rps.map((r,i)=><g key={i} style={{cursor:"pointer"}} onMouseEnter={()=>setTip({x:r.x,y:r.y,t:`${r.name}: ${r.impact}`})} onMouseLeave={()=>setTip(null)}>
        <circle cx={r.x} cy={r.y} r="6" fill={T.gold} opacity="0.15"><animate attributeName="r" values="4;8;4" dur="2s" repeatCount="indefinite"/></circle>
        <circle cx={r.x} cy={r.y} r="3.5" fill={T.gold} opacity="0.7"/>
        <text x={r.x} y={r.y+14} textAnchor="middle" fill={T.gold} fontSize="8" fontFamily="'JetBrains Mono'" fontWeight="500" opacity="0.8">{r.name}</text>
      </g>)}
      {/* Main event marker */}
      {mp&&<g filter="url(#glow)">
        <circle cx={mp.x} cy={mp.y} r="28" fill="url(#mg)"><animate attributeName="r" values="20;35;20" dur="3s" repeatCount="indefinite"/></circle>
        <circle cx={mp.x} cy={mp.y} r="7" fill={sc} opacity="0.9"/>
        <circle cx={mp.x} cy={mp.y} r="3" fill="#fff"/>
        <text x={mp.x} y={mp.y+20} textAnchor="middle" fill={sc} fontSize="9" fontFamily="'JetBrains Mono'" fontWeight="600">{eventName}</text>
      </g>}
      {/* Tooltip */}
      {tip&&<g><rect x={tip.x-80} y={tip.y-32} width="160" height="22" rx="5" fill={T.cardBg} stroke={T.gold+"50"} strokeWidth="0.5"/>
        <text x={tip.x} y={tip.y-17} textAnchor="middle" fill={T.text1} fontSize="8" fontFamily="'JetBrains Mono'">{tip.t.length>40?tip.t.slice(0,38)+"…":tip.t}</text></g>}
    </svg></div>);
}

// ─── RELATIONSHIP DIAGRAM ───
function RelDiagram({players,relationships}){
  const{T}=useTheme();const[selected,setSelected]=useState(null);
  if(!players||!players.length)return null;
  const nm={};const n=players.length;const cxD=350,cyD=175,R=Math.min(135,45+n*14);
  players.forEach((p,i)=>{const a=(2*Math.PI*i)/n-Math.PI/2;nm[p.name]={x:cxD+R*Math.cos(a),y:cyD+R*Math.sin(a),...p};});
  const isConn=(name)=>!selected||selected===name||(relationships||[]).some(r=>(r.from===selected&&r.to===name)||(r.to===selected&&r.from===name));
  return(<div style={{width:"100%",background:`${T.bg1}cc`,borderRadius:12,border:`1px solid ${T.border}`,padding:14}}>
    <svg viewBox="0 0 700 350" style={{width:"100%",display:"block"}}>
      {(relationships||[]).map((r,i)=>{const f=nm[r.from],to=nm[r.to];if(!f||!to)return null;const c=REL_C_BASE[r.type]||"#6b7280";const dim=selected&&r.from!==selected&&r.to!==selected;
        return <g key={i} style={{opacity:dim?0.1:1,transition:"opacity .3s"}}><line x1={f.x} y1={f.y} x2={to.x} y2={to.y} stroke={c} strokeWidth="1.5" opacity="0.5" strokeDasharray={r.type==="opposed"?"5,3":"none"}/><text x={(f.x+to.x)/2} y={(f.y+to.y)/2-5} textAnchor="middle" fill={c} fontSize="7" fontFamily="'JetBrains Mono'" opacity="0.7">{r.type}</text></g>;})}
      {Object.values(nm).map((nd,i)=>{const c=nd.type==="state"?T.blue:nd.type==="organization"?T.purple:nd.type==="corporation"?T.yellow:"#6b7280";const dim=selected&&!isConn(nd.name);
        return <g key={i} style={{cursor:"pointer",opacity:dim?0.15:1,transition:"opacity .3s"}} onClick={()=>setSelected(selected===nd.name?null:nd.name)}>
          <circle cx={nd.x} cy={nd.y} r={selected===nd.name?30:26} fill={`${c}${selected===nd.name?'20':'08'}`} stroke={c} strokeWidth={selected===nd.name?2:1.2}/>
          <text x={nd.x} y={nd.y-1} textAnchor="middle" fill={T.text1} fontSize="8" fontFamily="'JetBrains Mono'" fontWeight="600">{nd.name.length>13?nd.name.slice(0,11)+"…":nd.name}</text>
          <text x={nd.x} y={nd.y+9} textAnchor="middle" fill={c} fontSize="6.5" fontFamily="'JetBrains Mono'">{nd.role}</text></g>;})}
    </svg>
    <div style={{display:"flex",flexWrap:"wrap",gap:10,justifyContent:"center",marginTop:6}}>
      {Object.entries(REL_C_BASE).map(([k,v])=><div key={k} style={{display:"flex",alignItems:"center",gap:3}}><div style={{width:14,height:2,background:v}}/><span style={{fontSize:9,color:T.text3,...MN,textTransform:"capitalize"}}>{k}</span></div>)}
    </div>
    {selected&&<p style={{textAlign:"center",...MN,fontSize:10,color:T.text3,marginTop:8}}>Showing connections for {selected} · Click again to deselect</p>}
  </div>);
}

// ─── LENS PANEL ───
function LensPanel({lens}){
  const{T}=useTheme();if(!lens)return<p style={{color:T.text3,fontSize:13,textAlign:"center",padding:40}}>No lens data available.</p>;
  const sc={positive:"#22c55e",negative:"#ef4444",mixed:"#eab308",complex:"#a855f7"}[lens.sentiment]||T.text3;
  return(<div style={{display:"flex",flexDirection:"column",gap:16,animation:"fadeIn .4s ease both"}}>
    <div style={{background:`linear-gradient(135deg,${T.goldDim},transparent)`,border:`1px solid ${T.gold}20`,borderRadius:14,padding:20}}>
      <div style={{display:"flex",flexWrap:"wrap",alignItems:"center",gap:10,marginBottom:10}}>
        <span style={{fontSize:22}}>🔍</span><h3 style={{margin:0,fontSize:16,fontWeight:700,color:T.text1}}>Lens: {lens.lens_topic}</h3>
        <span style={{...MN,fontSize:10,color:sc,background:`${sc}18`,border:`1px solid ${sc}30`,padding:"2px 10px",borderRadius:20,textTransform:"uppercase"}}>{lens.sentiment}</span>
        {lens.relevance_score&&<span style={{...MN,fontSize:10,color:T.gold,background:T.goldDim,padding:"2px 10px",borderRadius:20}}>Relevance: {lens.relevance_score}%</span>}
      </div>
      <p style={{margin:0,fontSize:14,lineHeight:1.75,color:T.text2,fontWeight:300}}>{lens.connection_summary}</p>
    </div>
    {lens.direct_effects?.length>0&&<div><h4 style={{...MN,fontSize:10,textTransform:"uppercase",letterSpacing:"0.15em",color:T.gold,margin:"0 0 10px"}}>⚡ Direct Effects</h4>
      <div style={{display:"flex",flexDirection:"column",gap:8}}>{lens.direct_effects.map((e,i)=><div key={i} style={{background:T.surface,border:`1px solid ${T.border}`,borderRadius:12,padding:16}}><strong style={{fontSize:13,color:T.text1,display:"block",marginBottom:4}}>{e.title}</strong><p style={{margin:0,fontSize:12.5,lineHeight:1.6,color:T.text2}}>{e.detail}</p></div>)}</div></div>}
    {lens.indirect_effects?.length>0&&<div><h4 style={{...MN,fontSize:10,textTransform:"uppercase",letterSpacing:"0.15em",color:T.purple,margin:"0 0 10px"}}>🦋 Indirect / Butterfly Effects</h4>
      <div style={{display:"flex",flexDirection:"column",gap:8}}>{lens.indirect_effects.map((e,i)=><div key={i} style={{background:T.surface,border:`1px solid ${T.border}`,borderRadius:12,padding:16}}><strong style={{fontSize:13,color:T.text1,display:"block",marginBottom:4}}>{e.title}</strong><p style={{margin:0,fontSize:12.5,lineHeight:1.6,color:T.text2}}>{e.detail}</p></div>)}</div></div>}
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(260px,1fr))",gap:12}}>
      {lens.cultural_impact&&<div style={{background:T.surface,border:`1px solid ${T.border}`,borderRadius:12,padding:18}}><div style={{display:"flex",alignItems:"center",gap:7,marginBottom:8}}><span style={{fontSize:18}}>🎭</span><strong style={{fontSize:13,color:T.text1}}>Cultural & Memes</strong></div><p style={{margin:0,fontSize:12.5,lineHeight:1.6,color:T.text2}}>{lens.cultural_impact}</p></div>}
      {lens.daily_life_changes&&<div style={{background:T.surface,border:`1px solid ${T.border}`,borderRadius:12,padding:18}}><div style={{display:"flex",alignItems:"center",gap:7,marginBottom:8}}><span style={{fontSize:18}}>🏠</span><strong style={{fontSize:13,color:T.text1}}>Daily Life Changes</strong></div><p style={{margin:0,fontSize:12.5,lineHeight:1.6,color:T.text2}}>{lens.daily_life_changes}</p></div>}
    </div>
  </div>);
}

// ─── BOOKMARK BTN ───
function BookmarkBtn({eventName,result}){
  const{T}=useTheme();const[saved,setSaved]=useState(false);
  useEffect(()=>{try{const bm=JSON.parse(window._geolens_bookmarks||"[]");setSaved(bm.some(b=>b.event_name===eventName));}catch{setSaved(false);}},[eventName]);
  const toggle=()=>{try{let bm=JSON.parse(window._geolens_bookmarks||"[]");if(saved){bm=bm.filter(b=>b.event_name!==eventName);}else{bm.push({event_name:result.event_name,type:result.type,status:result.status,region:result.region,period:result.period,summary:result.summary?.slice(0,120),savedAt:new Date().toISOString()});}window._geolens_bookmarks=JSON.stringify(bm);setSaved(!saved);}catch{}};
  return(<button onClick={toggle} title={saved?"Remove bookmark":"Save event"} style={{padding:"5px 12px",fontSize:11,background:saved?T.goldDim:T.surface,border:`1px solid ${saved?T.gold+"40":T.border}`,borderRadius:8,color:saved?T.gold:T.text3,cursor:"pointer",fontFamily:"'Outfit'",display:"flex",alignItems:"center",gap:4,transition:"all .2s"}}>{saved?"★":"☆"} {saved?"Saved":"Save"}</button>);
}

// ─── BOOKMARKS PANEL ───
function BookmarksPanel({onSelect,onClose}){
  const{T}=useTheme();const[bookmarks,setBookmarks]=useState([]);
  useEffect(()=>{try{setBookmarks(JSON.parse(window._geolens_bookmarks||"[]"));}catch{setBookmarks([]);}},[]);
  const remove=(name)=>{const u=bookmarks.filter(b=>b.event_name!==name);window._geolens_bookmarks=JSON.stringify(u);setBookmarks(u);};
  return(<div style={{animation:"fadeIn .3s ease both"}}>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}><h3 style={{margin:0,fontSize:16,fontWeight:700}}>★ Saved Events</h3><button onClick={onClose} style={{background:"none",border:"none",color:T.text3,cursor:"pointer",fontSize:18}}>×</button></div>
    {bookmarks.length===0?<p style={{color:T.text3,fontSize:13,textAlign:"center",padding:30}}>No saved events yet. Analyze an event and click Save!</p>:
    <div style={{display:"flex",flexDirection:"column",gap:8}}>{bookmarks.map((b,i)=><div key={i} style={{background:T.surface,border:`1px solid ${T.border}`,borderRadius:12,padding:14,display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:10}}>
      <div style={{flex:1,cursor:"pointer"}} onClick={()=>onSelect(b.event_name)}>
        <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:4}}><strong style={{fontSize:14,color:T.text1}}>{b.event_name}</strong><span style={{...MN,fontSize:9,color:T[TYPE_C_KEYS[b.type]]||T.text3,textTransform:"uppercase"}}>{b.type}</span></div>
        <p style={{margin:0,fontSize:11,color:T.text3,lineHeight:1.4}}>{b.summary}...</p></div>
      <button onClick={(e)=>{e.stopPropagation();remove(b.event_name);}} style={{background:"none",border:"none",color:T.red,cursor:"pointer",fontSize:14,padding:4,flexShrink:0}}>✕</button></div>)}</div>}
  </div>);
}

// ─── THEME TOGGLE ───
function ThemeToggle(){
  const{mode,toggle,T}=useTheme();
  return(<button onClick={toggle} title={`Switch to ${mode==="dark"?"light":"dark"} mode`} style={{width:36,height:36,borderRadius:10,background:T.surface,border:`1px solid ${T.border}`,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,transition:"all .3s",color:T.text2}}>{mode==="dark"?"☀️":"🌙"}</button>);
}

// ─── PARTICLE NETWORK + WORLD MAP + CITY ARCS BACKGROUND ───
const BG_CITIES=[
  {name:"New York",lat:41,lng:-78},{name:"London",lat:53,lng:-3},
  {name:"Moscow",lat:56,lng:40},{name:"Beijing",lat:40,lng:110},
  {name:"Tokyo",lat:37,lng:138},{name:"Delhi",lat:27,lng:78},
  {name:"São Paulo",lat:-20,lng:-50},{name:"Lagos",lat:8,lng:5},
  {name:"Cairo",lat:28,lng:31},{name:"Sydney",lat:-30,lng:145},
  {name:"Dubai",lat:24,lng:54},{name:"Singapore",lat:3,lng:105},
  {name:"Paris",lat:48,lng:3},{name:"Washington",lat:39,lng:-82},
  {name:"Nairobi",lat:-1,lng:37},{name:"Seoul",lat:37,lng:128},
];
const BG_ARCS=[[0,1],[0,3],[1,2],[1,4],[2,3],[3,4],[5,4],[5,11],[6,0],[7,8],[8,10],[10,11],[10,5],[9,4],[12,1],[13,0],[14,7],[15,3],[0,10],[1,5],[6,7],[12,2],[9,11],[3,15],[14,10]];

function ParticleNetwork(){
  const{T,mode}=useTheme();
  const canvasRef=useRef(null);
  const state=useRef({particles:[],arcs:[],mouse:{x:-999,y:-999}});
  const frameRef=useRef(null);

  useEffect(()=>{
    const canvas=canvasRef.current;if(!canvas)return;
    const ctx=canvas.getContext("2d");
    let W=canvas.parentElement.offsetWidth,H=canvas.parentElement.offsetHeight;
    canvas.width=W;canvas.height=H;
    const s=state.current;

    const goldC=mode==="dark"?"212,168,83":"184,134,11";
    const blueC=mode==="dark"?"59,130,246":"37,99,235";
    const mapOpacity=mode==="dark"?0.08:0.12;
    const CONN=130;const PC=Math.min(Math.floor((W*H)/14000),65);

    const proj=(lat,lng)=>({x:((lng+180)/360)*W,y:((90-lat)/180)*H*0.85+H*0.07});
    const cPts=BG_CITIES.map(c=>({...c,...proj(c.lat,c.lng)}));

    // Load world map image
    const mapImg=new Image();
    let mapLoaded=false;
    mapImg.onload=()=>{mapLoaded=true;};
    mapImg.src=WORLD_MAP_BASE64;

    s.arcs=BG_ARCS.map(r=>({f:r[0],t:r[1],p:Math.random(),spd:0.002+Math.random()*0.003}));
    s.particles=[];
    for(let i=0;i<PC;i++){
      s.particles.push({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.5,vy:(Math.random()-.5)*.5,r:Math.random()*1.8+.8,c:Math.random()>.45?goldC:blueC,a:Math.random()*.35+.15,ps:Math.random()*.02+.01,pp:Math.random()*Math.PI*2});
    }

    const draw=()=>{
      ctx.clearRect(0,0,W,H);const t=Date.now()*.001;

      // Draw real world map image (tinted with gold)
      if(mapLoaded){
        ctx.save();
        ctx.globalAlpha=mapOpacity;
        // Center the map with proper aspect ratio
        const imgAspect=mapImg.width/mapImg.height;
        const canAspect=W/H;
        let dw,dh,dx,dy;
        if(canAspect>imgAspect){dw=W;dh=W/imgAspect;dx=0;dy=(H-dh)/2;}
        else{dh=H;dw=H*imgAspect;dy=0;dx=(W-dw)/2;}
        ctx.drawImage(mapImg,dx,dy,dw,dh);
        // Tint overlay: gold in dark mode, brown in light mode
        ctx.globalCompositeOperation=mode==="dark"?"screen":"multiply";
        ctx.fillStyle=mode==="dark"?"rgba(212,168,83,0.4)":"rgba(100,80,20,0.3)";
        ctx.fillRect(dx,dy,dw,dh);
        ctx.globalCompositeOperation="source-over";
        ctx.globalAlpha=1;
        ctx.restore();
      }

      // City dots
      cPts.forEach(c=>{const pl=Math.sin(t*1.5+c.lat)*.3+.7;ctx.beginPath();ctx.arc(c.x,c.y,7,0,Math.PI*2);ctx.fillStyle=`rgba(${goldC},${.1*pl})`;ctx.fill();ctx.beginPath();ctx.arc(c.x,c.y,2.5,0,Math.PI*2);ctx.fillStyle=`rgba(${goldC},${.55*pl})`;ctx.fill();});

      // Arcs + traveling pulses
      s.arcs.forEach(arc=>{
        const fr=cPts[arc.f],to=cPts[arc.t];if(!fr||!to)return;
        arc.p=(arc.p+arc.spd)%1;
        const dx=to.x-fr.x,dy=to.y-fr.y,d=Math.sqrt(dx*dx+dy*dy);
        const mx=(fr.x+to.x)/2,my=(fr.y+to.y)/2-d*.2;
        ctx.beginPath();ctx.moveTo(fr.x,fr.y);ctx.quadraticCurveTo(mx,my,to.x,to.y);ctx.strokeStyle=`rgba(${blueC},.18)`;ctx.lineWidth=1;ctx.stroke();
        const p=arc.p,px=(1-p)*(1-p)*fr.x+2*(1-p)*p*mx+p*p*to.x,py=(1-p)*(1-p)*fr.y+2*(1-p)*p*my+p*p*to.y;
        ctx.beginPath();ctx.arc(px,py,6,0,Math.PI*2);ctx.fillStyle=`rgba(${goldC},.25)`;ctx.fill();
        ctx.beginPath();ctx.arc(px,py,2.5,0,Math.PI*2);ctx.fillStyle=`rgba(${goldC},.7)`;ctx.fill();
      });

      // Particles
      for(const p of s.particles){
        p.x+=p.vx;p.y+=p.vy;
        if(p.x<0||p.x>W)p.vx*=-1;if(p.y<0||p.y>H)p.vy*=-1;
        p.x=Math.max(0,Math.min(W,p.x));p.y=Math.max(0,Math.min(H,p.y));
        const mdx=p.x-s.mouse.x,mdy=p.y-s.mouse.y,md=Math.sqrt(mdx*mdx+mdy*mdy);
        if(md<120&&md>0){p.vx+=mdx/md*.12;p.vy+=mdy/md*.12;}
        p.vx*=.998;p.vy*=.998;
        const pulse=Math.sin(t*p.ps*10+p.pp)*.15+.85,al=p.a*pulse;
        ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fillStyle=`rgba(${p.c},${al})`;ctx.fill();
        if(p.r>1.5){ctx.beginPath();ctx.arc(p.x,p.y,p.r*2.5,0,Math.PI*2);ctx.fillStyle=`rgba(${p.c},${al*.08})`;ctx.fill();}
      }

      // Particle connections
      for(let i=0;i<s.particles.length;i++){for(let j=i+1;j<s.particles.length;j++){
        const a=s.particles[i],b=s.particles[j],dx=a.x-b.x,dy=a.y-b.y,d=Math.sqrt(dx*dx+dy*dy);
        if(d<CONN){ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.strokeStyle=`rgba(${a.c===b.c?a.c:goldC},${(1-d/CONN)*.18})`;ctx.lineWidth=.6;ctx.stroke();}
      }}

      // Mouse connections
      if(s.mouse.x>0){for(const p of s.particles){
        const dx=p.x-s.mouse.x,dy=p.y-s.mouse.y,d=Math.sqrt(dx*dx+dy*dy);
        if(d<150){ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(s.mouse.x,s.mouse.y);ctx.strokeStyle=`rgba(${goldC},${(1-d/150)*.18})`;ctx.lineWidth=.4;ctx.stroke();}
      }}

      frameRef.current=requestAnimationFrame(draw);
    };
    draw();

    const onM=e=>{const r=canvas.getBoundingClientRect();s.mouse={x:e.clientX-r.left,y:e.clientY-r.top};};
    const onL=()=>{s.mouse={x:-999,y:-999};};
    const onR=()=>{W=canvas.parentElement.offsetWidth;H=canvas.parentElement.offsetHeight;canvas.width=W;canvas.height=H;};
    canvas.addEventListener("mousemove",onM);canvas.addEventListener("mouseleave",onL);window.addEventListener("resize",onR);
    return()=>{if(frameRef.current)cancelAnimationFrame(frameRef.current);canvas.removeEventListener("mousemove",onM);canvas.removeEventListener("mouseleave",onL);window.removeEventListener("resize",onR);};
  },[mode]);

  return <canvas ref={canvasRef} style={{position:"absolute",inset:0,width:"100%",height:"100%",pointerEvents:"auto",zIndex:0}}/>;
}

// ─── MAIN APP ───
export default function GeoLens(){
  const[mode,setMode]=useState("dark");const T=themes[mode];const toggle=()=>setMode(m=>m==="dark"?"light":"dark");
  const themeValue=useMemo(()=>({T,mode,toggle}),[T,mode]);
  const[page,setPage]=useState("home");const[query,setQuery]=useState("");const[lensQuery,setLensQuery]=useState("");
  const[loading,setLoading]=useState(false);const[result,setResult]=useState(null);const[error,setError]=useState(null);
  const[tab,setTab]=useState("overview");const[lPhase,setLPhase]=useState(0);const[showBookmarks,setShowBookmarks]=useState(false);
  const ref=useRef(null);const searchRef=useRef(null);
  const hasLens=result?.lens_analysis!=null;const activeTabs=hasLens?[...TABS,LENS_TAB]:TABS;
  const typedPlaceholder=useAutoType(["Russia-Ukraine War...","US-China Trade War...","COVID-19 Pandemic...","EU AI Regulation...","South China Sea Dispute..."],70,1500);

  useEffect(()=>{if(!loading)return;setLPhase(0);const i=setInterval(()=>setLPhase(p=>Math.min(p+1,5)),2500);return()=>clearInterval(i);},[loading]);
  useEffect(()=>{const handler=(e)=>{if(e.key==="/"&&!e.ctrlKey&&!e.metaKey&&document.activeElement?.tagName!=="INPUT"){e.preventDefault();searchRef.current?.focus();}if(e.key==="Escape"){if(showBookmarks)setShowBookmarks(false);else if(page==="app"){setPage("home");setResult(null);setError(null);}else document.activeElement?.blur();}};window.addEventListener("keydown",handler);return()=>window.removeEventListener("keydown",handler);},[page,showBookmarks]);

  const analyze=useCallback(async(name,lens)=>{
    const q=name||query;if(!q.trim())return;const lq=lens!==undefined?lens:lensQuery;
    setQuery(q);setLoading(true);setError(null);setResult(null);setTab("overview");setPage("app");setShowBookmarks(false);
    const useLens=lq&&lq.trim().length>0;const sysP=useLens?LENS_SYS:BASE_SYS;
    const userMsg=useLens?`MAIN EVENT: ${q}\nLENS TOPIC: ${lq.trim()}\n\nAnalyze this global event through the lens of "${lq.trim()}". Include cultural shifts, memes, daily life changes, behavioral patterns, social media trends, etc.`:"Analyze this global event comprehensively: "+q;
    try{
      const r=await fetch("/api/analyze",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({max_tokens:4000,system:sysP,messages:[{role:"user",content:userMsg}]})});
      const d=await r.json();if(d.error)throw new Error(d.error.message);
      const txt=d.content.filter(b=>b.type==="text").map(b=>b.text).join("");
      const p=tryParse(txt);if(!p)throw new Error("Parse error. Try again.");if(p.error){setError(p.error);return;}
      setResult({event_name:p.event_name||q,type:p.type||"Unknown",period:p.period||"",region:p.region||"",coordinates:p.coordinates||null,status:p.status||"Unknown",summary:p.summary||"",key_players:p.key_players||[],root_causes:p.root_causes||[],relationships:p.relationships||[],ripple_effects:p.ripple_effects||{},timeline:p.timeline||[],related_regions:p.related_regions||[],lens_analysis:p.lens_analysis||null});
      setTimeout(()=>ref.current?.scrollIntoView({behavior:"smooth"}),200);
    }catch(e){setError(e.message||"Failed.");}finally{setLoading(false);}
  },[query,lensQuery]);

  const randomEvent=()=>{const all=[...REGIONS.flatMap(r=>[r.current[0],r.historical[0]]).filter(Boolean)];analyze(all[Math.floor(Math.random()*all.length)],"");};

  const globalStyles=`
    @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@200;300;400;500;600;700;800;900&family=JetBrains+Mono:wght@300;400;500&display=swap');
    @keyframes fadeUp{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:translateY(0)}}
    @keyframes fadeIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
    @keyframes glow{0%,100%{text-shadow:0 0 20px rgba(212,168,83,0.2)}50%{text-shadow:0 0 50px rgba(212,168,83,0.4)}}
    @keyframes borderPulse{0%,100%{border-color:${T.border}}50%{border-color:${T.gold}50}}
    @keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}
    @keyframes shimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}
    @keyframes spin{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}
    .hero-btn{transition:all .3s}.hero-btn:hover{transform:translateY(-2px);box-shadow:0 12px 40px ${T.gold}40!important}
    .chip-h{transition:all .25s}.chip-h:hover{background:${T.goldDim}!important;border-color:${T.gold}40!important;color:${T.gold}!important;transform:scale(1.05)}
    .feat-c{transition:all .4s}.feat-c:hover{transform:translateY(-6px);border-color:${T.gold}30!important;background:${T.goldDim}!important}
    .random-btn{transition:all .3s}.random-btn:hover{background:${T.goldDim}!important;border-color:${T.gold}40!important;transform:scale(1.03)}
    .tab-b{transition:all .2s}.tab-b:hover{background:${T.goldDim}!important}
    .g-input{transition:all .3s}.g-input:focus{outline:none;border-color:${T.gold}50!important;box-shadow:0 0 0 3px ${T.gold}12!important}.g-input::placeholder{color:${T.text3}}
    *{box-sizing:border-box;margin:0;padding:0}::-webkit-scrollbar{width:6px}::-webkit-scrollbar-thumb{background:${T.gold}25;border-radius:3px}
    @media(max-width:640px){.hide-mobile{display:none!important}.stats-grid{grid-template-columns:repeat(2,1fr)!important}}`;

  return(
    <ThemeCtx.Provider value={themeValue}>
      <style>{globalStyles}</style>

      {/* HOME */}
      {page==="home"&&!showBookmarks&&(
        <div style={{minHeight:"100vh",background:`linear-gradient(170deg,${T.bg1} 0%,${T.bg2} 40%,${T.bg3} 100%)`,color:T.text1,fontFamily:"'Outfit',sans-serif",overflow:"hidden",transition:"background .4s",position:"relative"}}>
          <ParticleNetwork/>
          <div style={{position:"relative",zIndex:1}}>
          <Ticker/>
          <nav style={{padding:"12px 20px",display:"flex",justifyContent:"space-between",alignItems:"center",borderBottom:`1px solid ${T.border}`}}>
            <div style={{display:"flex",alignItems:"center",gap:10}}>
              <div style={{width:28,height:28,borderRadius:6,background:`linear-gradient(135deg,${T.gold},${T.goldLight})`,display:"flex",alignItems:"center",justifyContent:"center"}}><span style={{fontSize:14,fontWeight:900,color:T.bg1}}>G</span></div>
              <span style={{fontSize:16,fontWeight:700,letterSpacing:"-0.02em"}}>GeoLens</span>
              <span style={{...MN,fontSize:9,color:T.text3,background:T.surface,padding:"2px 8px",borderRadius:4}}>v3.0</span>
            </div>
            <div style={{display:"flex",alignItems:"center",gap:8}}>
              <button onClick={()=>setShowBookmarks(true)} style={{padding:"5px 12px",fontSize:11,background:T.surface,border:`1px solid ${T.border}`,borderRadius:8,color:T.gold,cursor:"pointer",fontFamily:"'Outfit'"}}>★ Saved</button>
              <span className="hide-mobile" style={{...MN,fontSize:10,color:T.text3,background:T.surface,border:`1px solid ${T.border}`,padding:"4px 10px",borderRadius:6}}>Press <span style={{color:T.gold}}>/</span> to search</span>
              <ThemeToggle/>
            </div>
          </nav>

          <section style={{display:"flex",flexDirection:"column",alignItems:"center",padding:"30px 20px 20px",position:"relative"}}>
            <div style={{position:"absolute",top:0,left:"20%",width:500,height:500,background:`radial-gradient(ellipse,${T.blue}08 0%,transparent 70%)`,pointerEvents:"none"}}/>
            <div style={{position:"absolute",top:100,right:"10%",width:400,height:400,background:`radial-gradient(ellipse,${T.gold}06 0%,transparent 70%)`,pointerEvents:"none"}}/>

            <div style={{animation:"fadeIn 1s ease both",marginBottom:-20}}>
              <Globe3D onRegionClick={(name)=>analyze(name,lensQuery)}/>
            </div>
            <p style={{...MN,fontSize:10,color:T.text3,marginBottom:20,animation:"fadeUp .6s ease .3s both"}}>🖱️ Drag to rotate · Click anywhere on Earth to explore events</p>

            <div style={{textAlign:"center",animation:"fadeUp .8s ease .2s both"}}>
              <h1 style={{fontSize:"clamp(36px,7vw,64px)",fontWeight:900,margin:0,lineHeight:1,letterSpacing:"-0.04em",color:T.text1}}>GEO<span style={{color:T.gold,animation:"glow 4s ease-in-out infinite"}}>LENS</span></h1>
              <p style={{fontSize:"clamp(13px,2vw,17px)",color:T.text2,fontWeight:300,maxWidth:500,margin:"12px auto 0",lineHeight:1.6}}>Global Event Intelligence — click any region on the globe, or search directly. Conflicts, economies, policies, pandemics, mapped and analyzed.</p>
            </div>

            <div style={{width:"100%",maxWidth:620,marginTop:28,animation:"fadeUp .8s ease .5s both"}}>
              <div style={{display:"flex",gap:8}}>
                <input ref={searchRef} value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>e.key==="Enter"&&analyze()} className="g-input" placeholder={typedPlaceholder}
                  style={{flex:1,padding:"13px 18px",fontSize:15,fontFamily:"'Outfit',sans-serif",background:T.inputBg,border:`1px solid ${T.border}`,borderRadius:12,color:T.text1,animation:"borderPulse 4s ease infinite"}}/>
                <button className="hero-btn" onClick={()=>analyze()} style={{padding:"13px 24px",fontSize:14,fontWeight:600,background:`linear-gradient(135deg,${T.gold},${T.goldLight})`,color:T.bg1,border:"none",borderRadius:12,cursor:"pointer",whiteSpace:"nowrap"}}>Analyze</button>
              </div>
              <div style={{display:"flex",gap:8,marginTop:8,alignItems:"center"}}>
                <div style={{...MN,fontSize:9,color:T.gold,background:T.goldDim,padding:"4px 10px",borderRadius:6,whiteSpace:"nowrap",flexShrink:0}}>🔍 LENS</div>
                <input value={lensQuery} onChange={e=>setLensQuery(e.target.value)} onKeyDown={e=>e.key==="Enter"&&analyze()} className="g-input" placeholder="Optional: e.g. 'social life in Philippines', 'memes', 'student life'..."
                  style={{flex:1,padding:"10px 16px",fontSize:13,fontFamily:"'Outfit',sans-serif",background:T.inputBg,border:`1px dashed ${T.border}`,borderRadius:10,color:T.text1}}/>
              </div>
              <p style={{...MN,fontSize:9,color:T.text3,marginTop:6,textAlign:"center"}}>Lens is optional — add a topic to see how the event connects to it</p>
              <div style={{display:"flex",flexWrap:"wrap",gap:6,justifyContent:"center",marginTop:14,alignItems:"center"}}>
                <button className="random-btn" onClick={randomEvent} style={{padding:"7px 14px",fontSize:11,fontFamily:"'Outfit',sans-serif",fontWeight:500,background:T.surface,border:`1px solid ${T.border}`,borderRadius:20,color:T.gold,cursor:"pointer"}}>🎲 Random Event</button>
                {EXAMPLES.slice(0,5).map((c,idx)=><button key={c.l} className="chip-h" onClick={()=>{setQuery(c.l);analyze(c.l,lensQuery);}} style={{padding:"7px 12px",fontSize:11,fontFamily:"'Outfit',sans-serif",background:T.surface,border:`1px solid ${T.border}`,borderRadius:20,color:T.text2,cursor:"pointer",animation:`fadeUp .5s ease ${0.7+idx*0.08}s both`}}>{c.i} {c.l}</button>)}
              </div>
            </div>
          </section>

          <section style={{padding:"50px 20px",maxWidth:700,margin:"0 auto"}}><div className="stats-grid" style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:20}}>
            <Counter end={47} label="Active Conflicts" suffix="+"/><Counter end={15} label="Trade Disputes"/><Counter end={195} label="Countries Tracked" suffix="+"/><Counter end={6} label="Impact Domains"/>
          </div></section>

          <section style={{padding:"30px 20px 80px",maxWidth:900,margin:"0 auto"}}>
            <div style={{textAlign:"center",marginBottom:40}}><span style={{...MN,fontSize:10,color:T.gold,letterSpacing:"0.2em",textTransform:"uppercase"}}>Capabilities</span>
              <h2 style={{fontSize:"clamp(22px,4vw,28px)",fontWeight:700,margin:"10px 0 0",letterSpacing:"-0.02em",color:T.text1}}>Intelligence at Every Layer</h2></div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(240px,1fr))",gap:14}}>
              {[{icon:"🌍",title:"Interactive Earth Globe",desc:"Explore a stylized 3D Earth — click any country or region to discover current events and rich history."},{icon:"🔍",title:"Lens Analysis",desc:"Add a custom perspective to see how events affect culture, memes, daily life, and more."},{icon:"🔗",title:"Relationship Networks",desc:"Click player nodes to highlight alliances, oppositions, and proxy connections."},{icon:"📊",title:"Ripple Effect Analysis",desc:"Track cascading impact across economy, health, society, and technology."},{icon:"★",title:"Save & Bookmark",desc:"Save events to revisit later. Build your intelligence library."},{icon:"🎲",title:"Discovery Mode",desc:"Hit Random Event or click anywhere on the globe to explore."}].map((f,i)=>
                <div key={i} className="feat-c" style={{background:T.cardBg,border:`1px solid ${T.border}`,borderRadius:14,padding:22}}><span style={{fontSize:26,display:"block",marginBottom:10}}>{f.icon}</span>
                  <h3 style={{fontSize:15,fontWeight:600,margin:"0 0 6px",color:T.text1}}>{f.title}</h3><p style={{fontSize:12.5,lineHeight:1.55,color:T.text2,margin:0,fontWeight:300}}>{f.desc}</p></div>)}
            </div>
          </section>
          <footer style={{textAlign:"center",padding:"32px 20px",borderTop:`1px solid ${T.border}`}}><p style={{...MN,fontSize:10,color:T.text3}}>GeoLens v3.0 · Ashutosh · BITS Pilani · 2026</p></footer>
          </div>{/* close content wrapper */}
        </div>
      )}

      {/* BOOKMARKS */}
      {showBookmarks&&page==="home"&&(<div style={{minHeight:"100vh",background:`linear-gradient(170deg,${T.bg1},${T.bg2})`,color:T.text1,fontFamily:"'Outfit',sans-serif",padding:20}}><div style={{maxWidth:700,margin:"0 auto"}}><BookmarksPanel onSelect={(name)=>{analyze(name,"");}} onClose={()=>setShowBookmarks(false)}/></div></div>)}

      {/* DASHBOARD */}
      {page==="app"&&(
        <div style={{minHeight:"100vh",background:`linear-gradient(170deg,${T.bg1},${T.bg2})`,color:T.text1,fontFamily:"'Outfit',sans-serif",transition:"background .4s"}}>
          <div style={{position:"fixed",inset:0,backgroundImage:`linear-gradient(${T.gold}06 1px,transparent 1px),linear-gradient(90deg,${T.gold}06 1px,transparent 1px)`,backgroundSize:"60px 60px",pointerEvents:"none"}}/>
          <div style={{position:"relative",zIndex:1,maxWidth:880,margin:"0 auto",padding:"16px 20px 80px"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20,paddingBottom:14,borderBottom:`1px solid ${T.border}`,flexWrap:"wrap",gap:8}}>
              <button onClick={()=>{setPage("home");setResult(null);setError(null);}} style={{display:"flex",alignItems:"center",gap:8,background:"none",border:"none",cursor:"pointer",color:T.gold,fontFamily:"'Outfit',sans-serif",fontSize:13,fontWeight:500}}>← <span style={{fontWeight:700}}>GeoLens</span></button>
              <div style={{display:"flex",gap:8,alignItems:"center"}}>
                <span className="hide-mobile" style={{...MN,fontSize:9,color:T.text3}}>ESC to go home</span>
                {result&&<BookmarkBtn eventName={result.event_name} result={result}/>}
                <button className="random-btn" onClick={randomEvent} style={{padding:"5px 12px",fontSize:11,background:T.surface,border:`1px solid ${T.border}`,borderRadius:8,color:T.gold,cursor:"pointer",fontFamily:"'Outfit'"}}>🎲 Random</button>
                <ThemeToggle/>
              </div>
            </div>

            <div style={{display:"flex",gap:8,marginBottom:8,flexWrap:"wrap"}}>
              <input ref={searchRef} value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>e.key==="Enter"&&analyze()} placeholder="Search another event..." disabled={loading} className="g-input"
                style={{flex:1,minWidth:200,padding:"11px 16px",fontSize:14,fontFamily:"'Outfit'",background:T.inputBg,border:`1px solid ${T.border}`,borderRadius:10,color:T.text1}}/>
              <button onClick={()=>analyze()} disabled={loading||!query.trim()} style={{padding:"11px 22px",fontSize:13,fontWeight:600,background:loading?T.text3:`linear-gradient(135deg,${T.gold},${T.goldLight})`,color:T.bg1,border:"none",borderRadius:10,cursor:loading?"not-allowed":"pointer",whiteSpace:"nowrap"}}>{loading?"Analyzing...":"Analyze"}</button>
            </div>
            <div style={{display:"flex",gap:8,marginBottom:18,alignItems:"center"}}>
              <div style={{...MN,fontSize:9,color:T.gold,background:T.goldDim,padding:"3px 8px",borderRadius:5,whiteSpace:"nowrap",flexShrink:0}}>🔍 LENS</div>
              <input value={lensQuery} onChange={e=>setLensQuery(e.target.value)} onKeyDown={e=>e.key==="Enter"&&analyze()} placeholder="Optional perspective..." disabled={loading} className="g-input"
                style={{flex:1,padding:"9px 14px",fontSize:12,fontFamily:"'Outfit'",background:T.inputBg,border:`1px dashed ${T.border}`,borderRadius:8,color:T.text1}}/>
            </div>

            {loading&&<LoadingScreen query={query} isLens={!!lensQuery.trim()} phase={lPhase}/>}
            {error&&<div style={{textAlign:"center",padding:30,animation:"fadeIn .3s"}}><div style={{background:`${T.red}12`,border:`1px solid ${T.red}30`,borderRadius:12,padding:"16px 20px",maxWidth:500,margin:"0 auto"}}><p style={{margin:0,fontSize:13,color:T.red}}>{error}</p></div></div>}

            {result&&(
              <div ref={ref} style={{animation:"fadeIn .5s ease both"}}>
                <div style={{marginBottom:22,paddingBottom:16,borderBottom:`1px solid ${T.border}`}}>
                  <div style={{display:"flex",flexWrap:"wrap",alignItems:"center",gap:10,marginBottom:6}}>
                    <h2 style={{fontSize:"clamp(18px,3vw,22px)",fontWeight:700,margin:0,letterSpacing:"-0.02em",color:T.text1}}>{result.event_name}</h2>
                    {(()=>{const c=T[TYPE_C_KEYS[result.type]]||"#6b7280";return<span style={{fontSize:10,...MN,textTransform:"uppercase",letterSpacing:"0.08em",color:c,background:`${c}15`,padding:"3px 10px",borderRadius:4}}>{result.type}</span>;})()}
                    {(()=>{const c=T[STATUS_C_KEYS[result.status]]||"#6b7280";return<span style={{display:"inline-flex",alignItems:"center",gap:5,fontSize:10,...MN,textTransform:"uppercase",letterSpacing:"0.08em",color:c,background:`${c}12`,border:`1px solid ${c}30`,padding:"3px 10px",borderRadius:4}}><span style={{width:5,height:5,borderRadius:"50%",background:c,animation:["Active","Escalating"].includes(result.status)?"pulse 2s infinite":"none"}}/>{result.status}</span>;})()}
                    {hasLens&&<span style={{fontSize:10,...MN,color:T.purple,background:`${T.purple}15`,border:`1px solid ${T.purple}30`,padding:"3px 10px",borderRadius:4}}>🔍 Lens Active</span>}
                  </div>
                  <div style={{display:"flex",gap:14,...MN,fontSize:11,color:T.text3,flexWrap:"wrap"}}><span>{result.period}</span><span>·</span><span>{result.region}</span></div>
                </div>

                <div style={{display:"flex",gap:4,marginBottom:20,overflowX:"auto",paddingBottom:4}}>
                  {activeTabs.map(t=><button key={t.id} className="tab-b" onClick={()=>setTab(t.id)} style={{padding:"7px 14px",fontSize:12,fontFamily:"'Outfit'",fontWeight:tab===t.id?600:400,background:tab===t.id?`${T.gold}12`:"transparent",border:`1px solid ${tab===t.id?`${T.gold}30`:"transparent"}`,borderRadius:8,color:tab===t.id?T.gold:T.text3,cursor:"pointer",whiteSpace:"nowrap"}}>{t.i} {t.l}</button>)}
                </div>

                <div key={tab} style={{animation:"fadeIn .3s ease both"}}>
                  {tab==="overview"&&<div>
                    <div style={{background:`linear-gradient(135deg,${T.goldDim},transparent)`,border:`1px solid ${T.gold}12`,borderRadius:14,padding:22,marginBottom:24}}>
                      <h3 style={{...MN,fontSize:10,textTransform:"uppercase",letterSpacing:"0.15em",color:T.gold,margin:"0 0 10px"}}>◆ Summary</h3>
                      <p style={{margin:0,fontSize:14.5,lineHeight:1.75,color:T.text2,fontWeight:300}}>{result.summary}</p></div>
                    {result.root_causes.length>0&&<div><h3 style={{...MN,fontSize:10,textTransform:"uppercase",letterSpacing:"0.15em",color:T.gold,margin:"0 0 12px"}}>◆ Root Causes</h3>
                      <div style={{display:"flex",flexDirection:"column",gap:10}}>{result.root_causes.map((c,i)=><div key={i} style={{background:T.surface,border:`1px solid ${T.border}`,borderRadius:12,padding:16}}>
                        <div style={{display:"flex",alignItems:"flex-start",gap:10}}><span style={{...MN,fontSize:10,color:T.gold,background:T.goldDim,padding:"2px 7px",borderRadius:3}}>{String(i+1).padStart(2,"0")}</span>
                        <div><strong style={{fontSize:14,color:T.text1,display:"block",marginBottom:4}}>{c.cause}</strong><p style={{margin:0,fontSize:13,lineHeight:1.6,color:T.text2}}>{c.explanation}</p></div></div></div>)}</div></div>}
                  </div>}
                  {tab==="map"&&<div><WorldMap coordinates={result.coordinates} relatedRegions={result.related_regions} eventName={result.event_name} status={result.status}/>
                    {result.related_regions.length>0&&<div style={{marginTop:12,display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(200px,1fr))",gap:8}}>{result.related_regions.map((r,i)=><div key={i} style={{background:T.surface,border:`1px solid ${T.border}`,borderRadius:8,padding:12}}><strong style={{fontSize:12,color:T.gold,display:"block",marginBottom:3}}>{r.name}</strong><p style={{margin:0,fontSize:11,color:T.text2,lineHeight:1.4}}>{r.impact}</p></div>)}</div>}</div>}
                  {tab==="players"&&<div><RelDiagram players={result.key_players} relationships={result.relationships}/>
                    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(220px,1fr))",gap:10,marginTop:16}}>{result.key_players.map((p,i)=>{const c=p.type==="state"?T.blue:p.type==="organization"?T.purple:p.type==="corporation"?T.yellow:"#6b7280";
                      return<div key={i} style={{background:T.surface,border:`1px solid ${T.border}`,borderRadius:12,padding:16}}><div style={{display:"flex",alignItems:"center",gap:8,marginBottom:6}}><div style={{width:8,height:8,borderRadius:"50%",background:c,boxShadow:`0 0 6px ${c}50`}}/><strong style={{fontSize:14,color:T.text1}}>{p.name}</strong></div>
                        <span style={{display:"inline-block",fontSize:9,...MN,textTransform:"uppercase",letterSpacing:"0.08em",color:c,background:`${c}12`,padding:"2px 8px",borderRadius:3,marginBottom:6}}>{p.role}</span>
                        <p style={{margin:0,fontSize:12,lineHeight:1.55,color:T.text2}}>{p.stance}</p></div>;})}</div></div>}
                  {tab==="ripple"&&<div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(250px,1fr))",gap:12}}>
                    {[["economy","Economy & Markets","📈"],["regional_stability","Regional Stability","🌍"],["health","Public Health","🏥"],["society","Society & Culture","👥"],["technology","Technology","💻"]].map(([k,tl,ic])=>result.ripple_effects[k]&&(
                      <div key={k} style={{background:T.surface,border:`1px solid ${T.border}`,borderRadius:12,padding:18}}>
                        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}><div style={{display:"flex",alignItems:"center",gap:7}}><span style={{fontSize:18}}>{ic}</span><strong style={{fontSize:13,color:T.text1}}>{tl}</strong></div>
                        {(()=>{const c=T[IMPACT_C_KEYS[result.ripple_effects[k].impact]]||"#6b7280";return<span style={{fontSize:10,...MN,textTransform:"uppercase",color:c,background:`${c}12`,border:`1px solid ${c}30`,padding:"2px 8px",borderRadius:4}}>{result.ripple_effects[k].impact}</span>;})()}</div>
                        <p style={{margin:0,fontSize:12.5,lineHeight:1.6,color:T.text2}}>{result.ripple_effects[k].summary}</p></div>))}</div>}
                  {tab==="timeline"&&<div style={{position:"relative",paddingLeft:22}}>
                    <div style={{position:"absolute",left:6,top:4,bottom:4,width:2,background:`linear-gradient(to bottom,${T.gold},${T.gold}10)`,borderRadius:1}}/>
                    {(result.timeline||[]).map((e,i)=><div key={i} style={{position:"relative",marginBottom:18,animation:`fadeIn .4s ease ${i*.07}s both`}}>
                      <div style={{position:"absolute",left:-18,top:5,width:9,height:9,borderRadius:"50%",background:T.bg1,border:`2px solid ${T.gold}`}}/>
                      <div style={{paddingLeft:10}}><span style={{...MN,fontSize:10,color:T.gold}}>{e.year}</span><p style={{margin:"3px 0 0",fontSize:13,lineHeight:1.55,color:T.text2}}>{e.event}</p></div></div>)}
                    {(!result.timeline||!result.timeline.length)&&<p style={{color:T.text3,fontSize:12}}>No timeline data.</p>}</div>}
                  {tab==="lens"&&<LensPanel lens={result.lens_analysis}/>}
                </div>

                <div style={{background:T.goldDim,border:`1px solid ${T.gold}12`,borderRadius:8,padding:"10px 14px",fontSize:11,color:T.text3,lineHeight:1.5,marginTop:28}}>⚠️ AI-generated analysis — not absolute fact. Always consult multiple sources.</div>
                <div style={{textAlign:"center",marginTop:24,paddingTop:16,borderTop:`1px solid ${T.border}`}}><p style={{...MN,fontSize:9,color:T.text3}}>GeoLens v3.0 · Ashutosh · BITS Pilani · 2026</p></div>
              </div>
            )}
          </div>
        </div>
      )}
    </ThemeCtx.Provider>
  );
}
