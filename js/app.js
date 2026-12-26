// The page: choosing a model, camera, cut, decks, day and night, meeting people.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { U, M, sheer, setModel, finishLight, clamp, lerp } from './core.js';
import './props.js';
import './props2.js';
import { groups, buildAll, stats, resetKit } from './kit.js';
import { rooms } from './plan.js';
import { buildPeople, people, posOf, ROLE, count, ACT, resetPeople } from './people.js';
import { buildWorld, E } from './world.js';
import { Post } from './post.js';
import { dressAll, report } from './dress.js';
import { seaTick, seaClear } from './sea.js';
import { T, F, now, page, setLang, useModel, firstLang, keepLang } from './lang.js';

// id, name, short name, silhouette (60 x 22), loader
const LIST = [
  ['titanic', 'RMS Titanic', 'Titanic', 'M1 13H6V11H52L59 10 57 18H5Z M14 11V9H46V11Z M17 9 16 2H19L20 9Z M25 9 24 2H27L28 9Z M33 9 32 2H35L36 9Z M41 9 40 2H43L44 9Z', () => import('./titanic/index.js')],
  ['yamato', 'Battleship Yamato', 'Yamato', 'M1 14 22 13 44 13 59 11 57 18H4Z M8 13V11H14V13Z M4 11.6H8V12.4H4Z M23 13V9L25 6 24 3H28L30 9V13Z M33 13V4L34 1H36L37 4V13Z M41 13V10.5H46V13Z M46 11.2H51V12H46Z M47 13V11.8H52V13Z', () => import('./yamato.js')],
  ['iowa', 'USS Iowa', 'Iowa', 'M1 14 40 13 52 12 59 10 56 18H4Z M8 13V11H13V13Z M3 11.6H8V12.4H3Z M20 13V8H23V5H26V13Z M28 13V9H30V5H33V13Z M34 13V3L35 0H36L37 3V13Z M40 13V10H44V13Z M44 10.8H49V11.6H44Z M46 13V11.4H51V13Z', () => import('./iowa.js')],
  ['nimitz', 'USS Nimitz', 'Nimitz', 'M0 11H60L56 14 53 19H5L3 14Z M20 11V7H22V3H26V0H27V3H29V8H30V11Z M36 11V10L38 9.4 43 10V11Z M46 11V10L48 9.4 53 10V11Z', () => import('./nimitz.js')],
  ['empire-state', 'Empire State Building', 'Empire State', 'M22 21V18H24V15H26V6H27V4H28.6V2.4H29.6V0H30.4V2.4H31.4V4H33V6H34V15H36V18H38V21Z', () => import('./empire.js')],
  ['ice', 'ICE 3 train', 'ICE train', 'M1 16V10H40C49 10 55 12 59 16Z M1 17H58V18H1Z M42 8 45 6 43 4H47', () => import('./ice.js')],
  ['ohio', 'Submarine USS Ohio', 'Submarine', 'M1 12C3 9 8 8.4 14 8.2H52C57 8.4 59 10 59 12S57 16.4 51 16.6H14C8 16.6 4 14.6 1 12Z M42 8V3H48L49 8Z M40 5H50V5.8H40Z M3 9 2 5H5L7 9Z', () => import('./sub.js')],
  ['saturn-v', 'Saturn V Moon rocket', 'Saturn V', 'M29.6 0H30.4V3L31.2 6 31.8 9V13H32.4V21H27.6V13H28.2V9L28.8 6 29.6 3Z M20 3H24V21H20Z M24 7H28V8H24Z M24 13H28V14H24Z M14 20.4H46V22H14Z', () => import('./saturn.js')],
  ['jumbo', 'Boeing 747 jumbo jet', 'Jumbo jet', 'M1 12 4 3H8L13 9.6H40C44 7.4 50 7.6 53 9.6 56 10.4 59 12 59.4 13.6 58 15.6 54 16 50 16H12C7 15.6 3 14 1 12Z M24 13H34L20 20H16Z M27 17H33V19H27Z', () => import('./jumbo.js')],
  ['akron', 'Flying carrier USS Akron', 'Airship', 'M1 11C6 5 16 3 32 3 46 3 56 6 59.4 11 56 16 46 19 32 19 16 19 6 17 1 11Z M4 7 2 1H8L11 5Z M4 15 2 21H8L11 17Z M42 18.4H48V20.6H43Z', () => import('./airship.js')],
  ['hoover-dam', 'Hoover Dam', 'Hoover Dam', 'M0 7H19V21H0Z M21 2H25C26 9 30 16 38 21H20Z M10 3H15V7H10Z M39 13H58V21H39Z M41 11H44V13H41Z M48 11H51V13H48Z', () => import('./dam.js')],
  ['oil-platform', 'North Sea oil platform', 'Oil platform', 'M14 9H46V12H14Z M16 4H24V9H16Z M35 9 37 0H39L41 9Z M46 9 56 3 56.6 4 47 10.4Z M19 12H22L24 21H17Z M37 12H40L42 21H35Z M12 18.6H48V21H12Z', () => import('./platform.js')],
  ['colosseum', 'Colosseum', 'Colosseum', 'M4 21V7C12 3.6 24 2.6 34 3.2V6L44 7.6V11L56 12.4V21H52V17A1.8 1.8 0 0 0 48.4 17V21H45V17A1.8 1.8 0 0 0 41.4 17V21H38V17A1.8 1.8 0 0 0 34.4 17V21H31V17A1.8 1.8 0 0 0 27.4 17V21H24V17A1.8 1.8 0 0 0 20.4 17V21H17V17A1.8 1.8 0 0 0 13.4 17V21H10V17A1.8 1.8 0 0 0 7 17V21Z', () => import('./colosseum.js')],
  ['castle', 'Medieval castle', 'Castle', 'M4 21V6H6V8H8V6H10V8H12V6H14V11H22V3H24V5H27V3H30V5H33V3H36V5H38V3H40V11H46V6H48V8H50V6H52V8H54V6H56V21H34V16A3.6 3.6 0 0 0 26.8 16V21Z', () => import('./castle.js')],
  ['pyramid', 'Great Pyramid', 'Pyramid', 'M30 2L54 21H6Z', () => import('./pyramid.js')],
  ['junk', 'Treasure ship', 'Treasure ship', 'M4 12L10 21H50L60 11H52V14H14V8H4ZM18 2H26V12H18ZM29 -3H39V12H29ZM42 1H49V12H42Z', () => import('./junk.js')],
  ['victory', 'HMS Victory', 'Victory', 'M4 14L9 15H46L52 13L50 17L46 21H10L6 18ZM14 13V6H22V13ZM24 13V3H34V13ZM36 13V5H44V13ZM46 12L54 10L46 5Z', () => import('./victory.js')],
  ['opera', 'Paris opera house', 'Opera house', 'M4 21V10H12V8H20V10H22C22 5 25 3 28 2.4V.6H29.4V2.4C32 3 35 5 35 10H36V5L42 1L48 5V10H56V21Z', () => import('./opera.js')],
  ['kowloon', 'Kowloon Walled City', 'Walled City', 'M4 21V8H9V5H11V8H14V4H22V7H27V2H28V7H31V5H40V3H46V6H50V9H56V21H34V16H26V21Z', () => import('./kowloon.js')],
  ['cathedral', 'Gothic cathedral', 'Cathedral', 'M4 21V9L8 1L12 9V11H18V8L21 5L24 8V11H40V13H46V16H52V18H58V21Z', () => import('./cathedral.js')],
  ['tube', 'London Underground', 'Tube station', 'M2 5H22V2H38V5H58V8H2ZM4 11H24L34 17H56V21H4V17H22L16 14H4Z', () => import('./tube.js')],
  ['stadium', 'Football stadium', 'Stadium', 'M2 21V8L18 5V8L8 10V13L18 19H46L56 13V10L46 8V5L62 8V21Z', () => import('./stadium.js')],
  ['museum', 'History museum', 'Natural history museum', 'M2 22V8L10 2L20 8V4L24 -6L27 4H37L40 -6L44 4V8L54 2L62 8V22H36V14A4 4 0 0 0 28 14V22Z', () => import('./museum.js')],
  ['aquarium', 'Aquarium by the sea', 'Aquarium', 'M2 12Q14 2 32 5L42 1L40 7Q50 9 54 12L60 6V18L54 13Q44 21 26 20Q10 19 2 12Z', () => import('./aquarium.js')],
  ['hospital', 'City hospital', 'Hospital', 'M3 21V6H25V21H22V16H18V21ZM28 21V9H34V21ZM37 21V6H59V21ZM11 9H13V7H15V9H17V11H15V13H13V11H11ZM46 8H50V10H52V13H50V15H46V13H44V10H46Z', () => import('./hospital.js')],
  ['terminal', 'Railway terminal', 'Railway terminal', 'M3 21V9H12V2H18V9H19Q31 -1 43 9H59V21H40V15Q31 8 22 15V21Z', () => import('./terminal.js')],
  ['airport', 'Airport', 'Airport', 'M2 21V15H10V19H16V9Q28 3 40 11V17H44L58 14L60 17L50 21ZM54 13V6H52V3H60V6H58V13Z', () => import('./airport.js')],
  ['river', 'River steamer', 'River steamer', 'M3 18A5 5 0 1 1 13 18ZM13 14H50L56 18L52 21H13ZM16 9H46V13H16ZM24 5H36V8H24ZM40 1H42V9H40ZM44 1H46V9H44Z', () => import('./river.js')],
  ['cruise', 'Cruise ship', 'Cruise ship', 'M2 18H62L56 27H7ZM8 17V11H46L52 17ZM12 10V7H44V10ZM36 6L34 1H41V6Z', () => import('./cruise.js')],
  ['nuclear', 'Nuclear power station', 'Nuclear plant', 'M2 21Q9 12 7 3H19Q17 12 24 21ZM27 21V12H38V21ZM41 21V11Q46 4 51 11V21ZM53 21V14H59V21Z', () => import('./nuclear.js')],
  ['mont', 'Mont-Saint-Michel', 'Mont-Saint-Michel', 'M2 22L8 18H14V10H22V6L28 4V-1L31 -8L34 -1V4L40 6V10H44L48 15L54 18L60 22Z', () => import('./mont.js')],
  ['himeji', 'Japanese castle', 'Japanese castle', 'M8 21L12 16H16V13L10 14L16 9H20V7L15 8L22 3H36L43 8L38 7V9H42L48 14L42 13V16H46L50 21Z', () => import('./himeji.js')],
  ['collider', 'Particle collider', 'Collider', 'M2 4H60V6H2ZM8 0H24V4H8ZM36 0H52V4H36ZM31 6A8 8 0 1 0 31 22A8 8 0 1 0 31 6ZM31 9A5 5 0 1 1 31 19A5 5 0 1 1 31 9ZM2 13H22V15H2ZM40 13H60V15H40Z', () => import('./collider.js')],
  ['mine', 'Deep gold mine', 'Gold mine', 'M28 2H34L44 12H36V21H27V12H22ZM4 14H20V17H4ZM42 15H57V18H42ZM6 19H24V21H6Z', () => import('./mine.js')],
  ['station', 'Marigold space station', 'Space station', 'M2 9H8V13H2ZM10 5H22V17H10ZM24 5H38V17H24ZM40 7H48V15H40ZM50 6Q60 7 60 11Q60 15 50 16ZM8 10H50V12H8Z', () => import('./station.js')],
  ['starship', 'Starship', 'Starship', 'M0 -2L8 2V-6H46L58 0L64 7L58 14L46 20H8V12L0 16Z', () => import('./starship.js')],
  ['moonbase', 'Moon base', 'Moon base', 'M2 12H14Q24 -4 34 12H42L46 4H52L56 12H60V22H2ZM8 14V20H18V14ZM22 14V20H54V14Z', () => import('./moonbase.js')],
  ['ski', 'Ski mountain', 'Ski mountain', 'M0 22V14H8V22L16 18L24 8H30L38 -7H45L52 8L58 18L64 22Z', () => import('./ski.js')],
  ['deep', 'Sea-floor town', 'Sea-floor town', 'M0 22V16H4A9 9 0 0 1 20 16H22A11 11 0 0 1 44 16H46A8 8 0 0 1 60 16H64V22ZM28 -6H42L39 -2H30Z', () => import('./deep.js')],
  ['haunted', 'Haunted hotel', 'Haunted hotel', 'M4 22V6L10 -5L16 6V9H20V3L40 -1L58 5V22H44V14H38V22ZM22 11V15H27V11ZM47 8V12H52V8Z', () => import('./haunted.js')],
  ['volcano', 'Volcano lair', 'Volcano lair', 'M2 21L20 6L25 9L28 8L31 9L36 6L56 21Z', () => import('./volcano.js')],
  ['santa', 'Santa’s workshop', 'Santa’s workshop', 'M4 21V11L14 4L24 11V13H34V9L43 3L52 9V13H56V21Z', () => import('./santa.js')],
  ['tulou', 'Round Tulou village', 'Tulou village', 'M3 21V9L1 9 8 3H14L20 8V7L30 3 40 7V8L46 3H52L59 9 57 9V21H46V11H40V13H20V11H14V21Z', () => import('./tulou.js')],
  ['undercity', 'Underground city', 'Underground city', 'M2 10 8 1 13 10ZM15 10 23 -3 30 10ZM33 10 39 2 45 10ZM47 10 53 -1 58 10ZM4 12H22V15H4ZM26 12H44V15H26ZM10 17H34V20H10ZM38 17H56V20H38Z', () => import('./undercity.js')],
  ['port', 'Container port', 'Container port', 'M2 14H8V6H14V12H18V9H24V6H30V9H36V7H42V10H48V14H59L55 21H6ZM20 5V0H46V1.4H40V5H38V1.4H24V5Z', () => import('./port.js')],
  ['canal', 'Ship canal locks', 'Canal locks', 'M2 18H18V13H33V8H48V3H59V21H2ZM8 17V13H10V11H13V13H16V17Z', () => import('./canal.js')],
  ['carworks', 'Car factory', 'Car factory', 'M3 21V9L10 5V9L17 5V9L24 5V9L31 5V9L38 5V9H40V1H43V9H57V21ZM46 18H55V15L53 12H48L46 15Z', () => import('./carworks.js')],
  ['choco', 'Chocolate factory', 'Chocolate factory', 'M4 21V8L30 2L56 8V21ZM10 8V0H13V7ZM47 8V1H50V7ZM22 21V12H38V21Z', () => import('./choco.js')],
  ['funpark', 'Theme park', 'Theme park', 'M2 21C6 2 12 2 15 14S22 20 26 10 32 4 35 21ZM48 1A9 9 0 1 0 48.1 1ZM46 12H50L53 21H43Z', () => import('./funpark.js')],
  ['shipyard', 'Shipyard', 'Shipyard', 'M4 12H52L48 20H9ZM12 12V8H34V12ZM2 21V-1H56V21H53V2H5V21ZM26 2H29V7H26Z', () => import('./shipyard.js')],
  ['nightex', 'Night express', 'Night express', 'M2 15H24V21H2ZM26 15H40V21H26ZM42 17H50V14H53V17H58V21H42ZM2 23H58V24H2Z', () => import('./nightex.js')],
  ['skyrise', 'Skyscraper under construction', 'Tower under construction', 'M22 21V6H26V2H34V6H38V21ZM40 21V-3H18V-5H54V-3H42V21ZM22 10H38V11H22ZM22 15H38V16H22Z', () => import('./skyrise.js')],
  ['library', 'Endless library', 'Endless library', 'M2 21V8H20C20 0 40 0 40 8H58V21ZM29 -2H31V1H29ZM8 11H11V18H8ZM15 11H18V18H15ZM27 12H33V21H27ZM42 11H45V18H42ZM49 11H52V18H49Z', () => import('./library.js')],
  ['filmlot', 'Film studio', 'Film studio', 'M2 21V9C10 3 20 3 28 9V21ZM32 21V9C40 3 50 3 58 9V21ZM20 2H40V5H20ZM10 13H20V21H10ZM40 13H50V21H40Z', () => import('./filmlot.js')],
  ['pirate', 'Pirate cove', 'Pirate cove', 'M0 21H60V17C56 15 52 15 50 9C48 4 36 3 33 10L28 18H24L21 15H4L2 18H0ZM8 15V4H10V15ZM15 15V2H17V15ZM5 5H13V9H5ZM12 4H20V9H12ZM37 6H40V9H37ZM44 6H47V9H44Z', () => import('./pirate.js')],
  ['polar', 'Antarctic station', 'Polar station', 'M0 14H60V21H0ZM4 5H15V10H4ZM18 5H28V10H18ZM45 5H56V10H45ZM30 1H43V10H30ZM6 10H7V14H6ZM12 10H13V14H12ZM20 10H21V14H20ZM26 10H27V14H26ZM33 10H34V14H33ZM39 10H40V14H39ZM47 10H48V14H47ZM53 10H54V14H53Z', () => import('./polar.js')],
  ['marscol', 'Mars colony', 'Mars colony', 'M0 21V15H14C15 4 36 4 37 15H42V20H50V15H60V21ZM5 15V5L7 1L9 5V15Z', () => import('./marscol.js')],
  ['ants', 'Ant colony', 'Ant colony', 'M0 21V11C14 11 18 2 30 2C42 2 46 11 60 11V21ZM22 8A3 2 0 1 0 28 8A3 2 0 1 0 22 8ZM33 12A5 2.4 0 1 0 43 12A5 2.4 0 1 0 33 12ZM15 16A5 2 0 1 0 25 16A5 2 0 1 0 15 16Z', () => import('./ants.js')],
  ['treetown', 'Tree village', 'Tree village', 'M26 21L28 13L16 11C6 12 4 5 12 4C14 -1 24 -2 30 0C36 -2 46 -1 48 4C56 5 54 12 44 11L32 13L34 21Z', () => import('./treetown.js')],
  ['lighthouse', 'Lighthouse', 'Lighthouse', 'M26 21L28 5H27V2H29V-1L31 -3L33 -1V2H35V5H34L36 21ZM8 21C12 14 20 13 26 14V21ZM36 14C44 13 50 16 54 21H36Z', () => import('./lighthouse.js')],
  ['circus', 'Circus', 'Circus', 'M8 21V13C18 11 22 5 24 -2L25 -4L26 -2C28 2 32 2 34 -2L35 -4L36 -2C38 5 42 11 52 13V21ZM27 21C27 14 33 14 33 21ZM0 16H6V21H0ZM54 16H60V21H54Z', () => import('./circus.js')],
  ['zoo', 'Zoo', 'Zoo', 'M4 21V12C2 5 12 2 18 6C26 4 32 8 32 14V21H27V15H20V21H15V15H10V21ZM10 6A1 1 0 1 0 10.1 6ZM44 21V7L49 -3H53L57 0V3H52V10H56V21H53V14H48V21Z', () => import('./zoo.js')],
  ['bank', 'Bank and heist', 'Bank', 'M2 21V19H58V21ZM5 18V9H9V18ZM15 18V9H19V18ZM25 18V9H29V18ZM35 18V9H39V18ZM45 18V9H49V18ZM3 8L28 -2L53 8Z', () => import('./bank.js')],
  ['brewery', 'Brewery', 'Brewery', 'M2 21V9L14 2L26 9V21ZM30 21V11C30 6 46 6 46 11V21ZM36 7V0H40V7ZM50 21V-4H54V21Z', () => import('./brewery.js')],
  ['steel', 'Steelworks', 'Steelworks', 'M2 21L8 13L12 21ZM13 21V8L15 1H20L22 8V21ZM26 21V12L32 8V12L38 8V12L44 8V12L50 8V12L56 8V21ZM16 0V-4H19V0Z', () => import('./steel.js')],
  ['baths', 'Roman baths', 'Roman baths', 'M1 21V11L10 6L19 11V21ZM20 21V7C20 -1 40 -1 40 7V21H37V12H33V21H27V12H23V21ZM41 21V11C41 3 59 3 59 11V21Z', () => import('./baths.js')],
  ['viking', 'Viking harbour', 'Viking harbour', 'M2 21V13L10 5L18 13V21ZM24 13C30 21 50 21 58 13L60 8L56 14H27L23 8ZM40 14V-3H41V14ZM33 -2H49V9H33Z', () => import('./viking.js')],
  ['maya', 'Maya city', 'Maya city', 'M2 21V18H7V14H11V10H15V6H19V2H22V-2H30V2H33V6H37V10H41V14H45V18H50V21ZM52 21V13C52 9 60 9 60 13V21Z', () => import('./maya.js')],
  ['onsen', 'Japanese bath-house', 'Bath-house', 'M8 21V15H52V21ZM5 15L9 12H51L55 15ZM12 12V8H48V12ZM9 8L14 5H46L51 8ZM17 5V1H43V5ZM13 1L22 -4H38L47 1Z', () => import('./onsen.js')],
  ['clocktower', 'Clock tower', 'Clock tower', 'M25 21V4H23V-6L30 -14L37 -6V4H35V21ZM30 -5A4 4 0 1 0 30.1 -5ZM4 21V11L9 6L14 11V21ZM46 21V11L51 6L56 11V21Z', () => import('./clocktower.js')],
  ['wizard', 'School of magic', 'Magic school', 'M2 21V4L6 -8L10 4V21ZM14 21V8L22 1L30 8L38 1L46 8V21ZM50 21V6L54 -4L58 6V21ZM27 21V14H33V21Z', () => import('./wizard.js')],
  ['dragon', 'Dragon mountain', 'Dragon mountain', 'M1 21L22 1L28 5L33 -1L59 21ZM22 14C26 9 34 9 38 13L43 11L41 15C38 19 27 20 22 14Z', () => import('./dragon.js')],
  ['robot', 'Robot factory', 'Robot factory', 'M2 21V8L10 3V8L18 3V8L26 3V8L34 3V21ZM42 21V10H40V6H42V-2H47V-6H49V-2H54V6H56V10H54V21H50V13H46V21ZM45 1V4H51V1Z', () => import('./robot.js')],
  ['beehive', 'Beehive', 'Beehive', 'M20 21L23 0C6 2 2 -8 14 -11C22 -17 38 -17 46 -11C58 -8 54 2 37 0L40 21ZM30 12A3 3 0 1 0 30.1 12Z', () => import('./beehive.js')],
  ['body', 'Human body', 'Human body', 'M2 21V15H8C3 4 16 0 18 9V13C22 4 36 4 38 11L52 14V8H57V21Z', () => import('./body.js')],
  ['mall', 'Department store', 'Department store', 'M4 21V2H20C22 -8 38 -8 40 2H56V21ZM30 -8V-13H36V-10H30ZM26 21V13H34V21Z', () => import('./mall.js')],
  ['hotel', 'Grand hotel', 'Grand hotel', 'M4 21V-2L8 -9L12 -2H24V-6C26 -12 34 -12 36 -6V-2H48L52 -9L56 -2V21ZM26 21V13H34V21Z', () => import('./hotel.js')],
  ['school', 'School', 'School', 'M3 21V2H24V-6L30 -13L36 -6V2H57V21ZM26 21V13H34V21ZM30 -5A2.4 2.4 0 1 0 30.1 -5Z', () => import('./school.js')],
  ['farm', 'Farm and dairy', 'Farm', 'M3 21V4L15 -6L27 4V21ZM12 21V12H18V21ZM32 21V8L42 1L52 8V21ZM54 21V-2A2.5 2.5 0 0 1 59 -2V21Z', () => import('./farm.js')],
  ['newspaper', 'Newspaper', 'Newspaper', 'M6 21V-2H54V21ZM12 3V9H26V3ZM12 12V14H26V12ZM12 17V19H26V17ZM30 3V5H48V3ZM30 8V10H48V8ZM30 13V19H48V13Z', () => import('./newspaper.js')],
  ['firehouse', 'Fire station', 'Fire station', 'M4 21V2H42V21ZM7 21V12H14V21ZM17 21V12H24V21ZM27 21V12H34V21ZM45 21V-10L49 -15L53 -10V21Z', () => import('./firehouse.js')],
  ['datacentre', 'Data centre', 'Data centre', 'M3 21V0H57V21ZM8 4V17H14V4ZM18 4V17H24V4ZM28 4V17H34V4ZM38 4V17H44V4ZM22 -3A4 4 0 0 1 24 -10A6 6 0 0 1 35 -10A4 4 0 0 1 38 -3Z', () => import('./datacentre.js')],
  ['pharos', 'Lighthouse of Alexandria', 'Pharos', 'M12 21V17H48V21ZM21 17V1H39V17ZM24 1V-8H36V1ZM27 -8V-13H33V-8ZM30 -18L34 -13H26Z', () => import('./pharos.js')],
  ['palace', 'Emperor’s palace', 'Emperor’s palace', 'M2 21V18H58V21ZM6 18V13H18V18ZM42 18V13H54V18ZM3 13L8 8H16L21 13ZM39 13L44 8H52L57 13ZM21 18V7H39V18ZM16 7C20 6 22 3 24 -1H36C38 3 40 6 44 7Z', () => import('./palace.js')],
  ['greatwall', 'Great Wall of China', 'Great Wall', 'M2 21V14L12 6V-1H24V8L34 12L42 5V-6H54V4L58 7V21ZM12 -4H15V-1H18V-4H21V-1H24V-4M42 -9H45V-6H48V-9H51V-6H54V-9', () => import('./greatwall.js')],
  ['rockcity', 'Rock city in the desert', 'Rock city', 'M3 21L5 6L14 -4L30 -9L46 -4L55 6L57 21ZM20 20V8H40V20ZM22 19H24V10H22ZM28 19H32V12H28ZM36 19H38V10H36ZM20 7L30 1L40 7Z', () => import('./rockcity.js')],
  ['fishmarket', 'Fish market by the harbour', 'Fish market', 'M3 21V4L10 -1V4L17 -1V4L24 -1V4L31 -1V4L38 -1V21ZM8 12C12 7 20 7 25 12L30 8V16L25 12C20 17 12 17 8 12ZM42 14H58L55 21H45ZM49 13V-2L56 10H49', () => import('./fishmarket.js')],
  ['irontower', 'Iron tower of Paris', 'Iron tower', 'M10 21C20 12 25 0 28 -20H32C35 0 40 12 50 21H41C39 14 35 11 30 11S21 14 19 21ZM20 8H40V10H20ZM24 -2H36V0H24Z', () => import('./irontower.js')],
  ['bridge', 'Suspension bridge', 'Bridge', 'M2 12H58V15H2ZM14 21V-8H18V21ZM42 21V-8H46V21ZM2 11C8 6 12 0 16 -6C22 6 26 9 30 9S38 6 44 -6C48 0 52 6 58 11L58 9C52 4 49 -2 44 -9C38 3 34 6 30 6S22 3 16 -9C11 -2 8 4 2 9Z', () => import('./bridge.js')],
  ['seatunnel', 'Undersea tunnel', 'Sea tunnel', 'M2 -2C10 -5 16 1 24 -2S40 1 58 -2V1C46 4 38 1 24 3S10 0 2 2ZM2 9H36V19H2ZM38 7H42V21H38ZM44 10L48 14L44 18ZM50 9H58V19H50Z', () => import('./seatunnel.js')],
  ['skylift', 'Space elevator', 'Space elevator', 'M10 21H50V17H10ZM18 16H42V11H18ZM29 11H31V-8H29ZM25 7H35V1H25ZM20 -3H40V-7H20ZM17 -9H43V-14H17Z', () => import('./skylift.js')],
  ['observatory', 'Observatory', 'Observatory', 'M2 21L14 8H20V2A10 10 0 0 1 40 2V8H46L58 21ZM30 0L38 -10L42 -7L34 3Z', () => import('./observatory.js')],
  ['cloudcastle', 'Cloud castle', 'Cloud castle', 'M8 21A6 6 0 0 1 8 11A8 8 0 0 1 18 8H44A8 8 0 0 1 53 12A5 5 0 0 1 52 21ZM18 7V-4H22V-8H25V-12L30 -19L35 -12V-8H38V-4H42V7Z', () => import('./cloudcastle.js')],
  ['timeagency', 'Time-travel agency', 'Time travel', 'M2 21V9H12V21ZM13 21V5H22V21ZM38 21V5H47V21ZM48 21V7H58V21ZM23 21V-6L30 -14L37 -6V21ZM30 -4A4 4 0 1 0 30.1 -4Z', () => import('./timeagency.js')],
  ['dreams', 'Dream factory', 'Dream factory', 'M2 21V-4H6V8H54V2H58V21H54V16H6V21ZM8 7A6 6 0 0 1 18 1C24 -5 32 -4 38 0C44 -4 50 -3 53 7ZM24 -10A4 3 0 1 1 24 -9.9ZM34 -16A10 4 0 1 1 34 -15.9Z', () => import('./dreams.js')],
  ['weather', 'Weather factory', 'Weather', 'M2 21V8L9 3L16 8V21ZM17 21V6H26V21ZM27 21V-10L31 -14L35 -10V21ZM36 21V6L40 3V6L44 3V6L46 4V21ZM47 21V9L52 4L58 9V21ZM21 -9A6 6 0 1 0 21.1 -9ZM44 -8A5 4 0 0 1 54 -8A4 3 0 0 1 54 -3H44A3 3 0 0 1 44 -8Z', () => import('./weather.js')],
  ['mechwhale', 'Mechanical whale', 'Whale', 'M4 -6C8 -4 10 -2 12 2C20 -8 36 -12 48 -6C56 -2 59 4 57 9C52 17 34 19 24 15C16 12 11 8 9 5C6 5 3 3 2 0C4 0 6 0 7 0C6 -2 5 -4 4 -6ZM44 -12C42 -18 38 -18 37 -15C40 -16 42 -15 43 -12ZM46 -12C48 -18 52 -18 53 -15C50 -16 48 -15 47 -12Z', () => import('./mechwhale.js')],
  ['icebreaker', 'Icebreaker', 'Icebreaker', 'M1 12H50L57 9L52 19H4ZM12 11V1H32V11ZM16 0V-6H20V0ZM26 0V-9H27V0ZM36 11V6L46 1L46.6 2L38 7V11ZM54 20L56 15H60V20ZM5 11V8H11V9H8V11Z', () => import('./icebreaker.js')],
  ['walkhouse', 'Walking house', 'Walking house', 'M8 10V4H4L12 -5L20 4V-4H18L28 -16L38 -4V1H36L45 -7L55 2H52V10ZM14 10L10 15L14 21H7M23 10L19 15L23 21H16M38 10L42 15L38 21H45M47 10L51 15L47 21H54', () => import('./walkhouse.js')],
  ['recycle', 'Recycling works', 'Recycling', 'M1 21V14L24 0V21ZM25 21V-14H28V21ZM30 21V8L33 5V8L36 5V8L39 5V21ZM43 21V10H41V1H44V-6H52V1H55V-8H57V10H53V21H50V12H46V21Z', () => import('./recycle.js')]
];
let D = null, cur = null, world = null, PL = [], TOUR = [], ALL = [], DECKS = [];

const $ = id => document.getElementById(id), root = document.documentElement;
const nf = n => n.toLocaleString('en-US');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = Math.min(innerWidth, innerHeight) < 620 || navigator.maxTouchPoints > 1 && innerWidth < 900;
let failed = '', step1 = ['', ''];   // what the loading screen says, in English
const loadText = () => { $('loadh').textContent = T(failed ? 'The model could not start' : step1[0] || 'Cutaway models'); $('loadt').textContent = T(failed || step1[1]); };
const fail = m => { failed = m; $('loadp').hidden = true; loadText(); };
let langReady = setLang(firstLang()).then(() => { page(); $('lang').value = now(); });

let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: $('view'), antialias: false, powerPreference: 'high-performance' }); }
catch (e) { await langReady; fail('This browser has 3D graphics (WebGL 2) turned off. Try another browser, or turn on hardware acceleration in its settings.'); throw e; }
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
renderer.autoClear = true; renderer.info.autoReset = false;

const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 1, 1500);
const ctl = new OrbitControls(cam, $('view'));
Object.assign(ctl, { enableDamping: !calm, dampingFactor: .08, zoomToCursor: true, minDistance: 3, maxDistance: 620, maxPolarAngle: 1.66, screenSpacePanning: true, rotateSpeed: .55, zoomSpeed: 1.1 });
const post = new Post(renderer, small ? { msaa: 2, ao: 8, aoScale: .5 } : { msaa: 4, ao: 14, aoScale: .6 });

// ---- light ----
const sun = new THREE.DirectionalLight('#fff0d6', 3); scene.add(sun, sun.target);
sun.castShadow = true; sun.shadow.mapSize.set(small ? 2048 : 4096, small ? 1024 : 2048);
sun.shadow.bias = -.0006; sun.shadow.normalBias = .12;
const hemi = new THREE.HemisphereLight('#dcecf0', '#4d5a5c', .8); scene.add(hemi);
E.uSun.value.set(70, 120, 150).normalize();

// ---- state ----
const S = { crowd: [], cut: 3.4, cutNow: 16, deck: null, topNow: 99, night: root.dataset.theme === 'dark' || (!root.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches), nightNow: 0, paused: calm, t: 40, follow: null, sel: null, open: 0, tour: -1 };
S.nightNow = S.night ? 1 : 0;

// ---- build, a step at a time so the progress is real ----
const tick = () => new Promise(r => setTimeout(r, 0));
function clear() {
  const keep = new Set([sun, sun.target, hemi]); for (const o of [...scene.children]) { if (keep.has(o)) continue; scene.remove(o); o.traverse(m => { m.geometry?.dispose(); if (m.isInstancedMesh) m.dispose(); for (const q of [m.material ?? []].flat()) for (const k of ['map', 'alphaMap', 'emissiveMap']) if (q[k]?.isCanvasTexture) q[k].dispose(); if (m.isMesh && m.material.isShaderMaterial) { for (const k in m.material.uniforms) { const v = m.material.uniforms[k].value; if (v?.isCanvasTexture) v.dispose(); } m.material.dispose(); } }); }
  resetKit(); resetPeople(); seaClear(); rooms.length = 0; S.crowd = [];
}
// models with a second helping of detail, kept in a file of their own
const MORE = new Set(['cathedral', 'pyramid', 'jumbo', 'castle', 'mont', 'river', 'station', 'moonbase', 'himeji', 'junk', 'victory', 'ohio', 'akron', 'saturn-v', 'colosseum', 'haunted', 'ski', 'deep', 'volcano', 'santa', 'mine', 'collider', 'museum', 'hospital', 'aquarium', 'nuclear', 'opera', 'kowloon', 'stadium', 'airport', 'terminal', 'tube', 'starship', 'titanic', 'yamato', 'iowa', 'nimitz', 'cruise', 'empire-state', 'ice', 'oil-platform', 'hoover-dam']);
// models with rooms dug into the solid part, see digger.js
const DIG = new Set(['mine', 'ski', 'volcano', 'collider', 'santa', 'moonbase', 'haunted', 'deep', 'nuclear', 'castle', 'tube', 'opera', 'himeji', 'mont', 'museum', 'cathedral', 'pyramid', 'airport', 'hospital', 'aquarium', 'kowloon', 'colosseum', 'terminal', 'hoover-dam', 'empire-state', 'saturn-v', 'jumbo']);
async function build(entry) {
  const say = async (t, v) => { step1 = [entry[1], t]; loadText(); $('loadp').value = v; await tick(); await tick(); };
  failed = ''; await langReady; await useModel(entry[0]); await say('Fetching the drawings', 3);
  const [mod, more, dug, digger] = await Promise.all([entry[4](), MORE.has(entry[0]) ? import(`./more/${entry[0]}.js`) : null, ...DIG.has(entry[0]) ? [import(`./dig/${entry[0]}.js`), import('./digger.js')] : []]), extras = c => { dug?.default(c); more?.default(c); }; D = mod.default; clear(); setModel(D.form);
  const steps = [...D.steps,
    ['Hanging the pictures', () => { dressAll(scene, entry[0], D.dress, extras, D.form, D.world); }],
    ['Carrying in the furniture', () => { finishLight(); buildAll(scene); }],
    ['Sending everyone to work', () => { S.crowd = buildPeople(scene).meshes; }],
    ['Setting the model on its stand', () => { world = buildWorld(scene, D.world); if (!scene.environment) { const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; pm.dispose(); } }]];
  for (let i = 0; i < steps.length; i++) { await say(steps[i][0], 5 + i / steps.length * 85); await steps[i][1](scene); }
  await say(D.start || 'Switching on the lights', 94);
  PL = digger?.DUG.length ? [...D.places, [digger.DUG.title, [...digger.DUG]]] : D.places; TOUR = D.tour; ALL = PL.flatMap(([g, l]) => l.map(a => ({ g, name: a[0], x: a[1], y: a[2], z: a[3], d: a[4], az: a[5], el: a[6], cut: a[7], note: a[8] }))); DECKS = D.decks;
}

// ---- camera moves ----
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const from = (t, d, az, el) => { az *= Math.PI / 180; el *= Math.PI / 180; return V(t.x + d * Math.sin(az) * Math.cos(el), t.y + d * Math.sin(el), t.z + d * Math.cos(az) * Math.cos(el)); };
let fly = null;
function flyTo(t, d, az, el, sec = 1.8, exact = false) {
  if (cam.aspect < 1 && !exact) d *= Math.min(1.7, .55 + .5 / cam.aspect);
  const p = from(t, d, az, el);
  if (calm || !sec) { cam.position.copy(p); ctl.target.copy(t); fly = null; return; }
  fly = { a: cam.position.clone(), b: p, ta: ctl.target.clone(), tb: t, k: 0, sec };
}
function overview(sec) {
  // fit the whole model when the window is wide, otherwise come in close from a corner
  const v = D.view, w = cam.aspect * (innerWidth - side()) / innerWidth, n = v.narrow;
  if (n && w <= 1.2) flyTo(V(...n.t), n.d / Math.max(.72, w), n.az, n.el, sec, true);
  else flyTo(V(...v.t), Math.max(v.span * 1.866 / w, v.h * 1.866 / Math.min(.8, 1 - 64 / innerHeight)), v.az, v.el, sec, true);
}

// ---- cut & decks ----
let shadowT = 0; const reshadow = () => { shadowT = 1; };
function setCut(z, ui = true) { S.cut = z; if (S.deck != null && z < M.cut.max - 1) setDeck(null, false); if (ui) $('cut').value = M.cut.max - z; }
function setDeck(i, move = true) {
  const d = i == null ? null : DECKS[i];
  [...$('decks').children].forEach((b, k) => b.setAttribute('aria-pressed', String(k === (i == null ? 0 : i + 1))));
  if (d?.go) { S.deck = null; setCut(d.go[6] ?? M.cut.def); flyTo(V(d.go[0], d.go[1], d.go[2]), d.go[3], d.go[4], d.go[5]); S.follow = null; return; }   // a stop along the model rather than a lid to lift
  S.deck = i;
  if (i == null) { if (S.cut > M.cut.max - 1 && move) S.cut = M.cut.def; $('cut').value = M.cut.max - S.cut; if (move) overview(1.6); }
  else { const [x, el, az, span] = D.view.deck; S.cut = M.cut.max; $('cut').value = 0; if (move) flyTo(V(x, d.y, 0), clamp(span * innerWidth / (innerWidth - side()) / cam.aspect, span * .5, span * .94), az, el, 1.6, true); }
  if (move) { S.follow = null; }
}

// ---- interface ----
function fillDecks() {
  $('decks').setAttribute('aria-label', T(D.deckLabel || 'Lift off the decks'));
  $('decks').replaceChildren(...[D.whole, ...DECKS.map(d => d.name)].map((n, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = T(n); b.setAttribute('aria-pressed', String(!i)); if (i && DECKS[i - 1].low) b.className = 'low'; b.addEventListener('click', () => setDeck(i ? i - 1 : null)); return b; }));
}
$('cut').addEventListener('input', e => { setCut(M.cut.max - e.target.value, false); });
const setNight = v => { S.night = v; $('night').setAttribute('aria-pressed', v); };
const setPause = v => { S.paused = v; $('pause').setAttribute('aria-pressed', v); };
let nightWas = null; $('night').addEventListener('click', () => { nightWas = null; setNight(!S.night); }); $('pause').addEventListener('click', () => setPause(!S.paused));
setNight(S.night); setPause(S.paused);
const GROUPS = [['Ships', ['titanic', 'junk', 'victory', 'yamato', 'iowa', 'nimitz', 'ohio', 'cruise', 'river', 'icebreaker']], ['Ancient and medieval', ['pyramid', 'colosseum', 'castle', 'cathedral', 'mont', 'himeji', 'tulou', 'undercity', 'baths', 'viking', 'maya', 'pharos', 'palace', 'greatwall', 'rockcity']], ['Buildings', ['empire-state', 'opera', 'kowloon', 'tube', 'terminal', 'airport', 'stadium', 'museum', 'aquarium', 'hospital', 'skyrise', 'library', 'polar', 'marscol', 'ants', 'treetown', 'lighthouse', 'bank', 'clocktower', 'mall', 'hotel', 'school', 'firehouse', 'irontower', 'bridge', 'skylift']], ['On rails, in the air and in space', ['ice', 'jumbo', 'akron', 'saturn-v', 'station', 'moonbase', 'starship', 'nightex']], ['Industry and science', ['hoover-dam', 'port', 'oil-platform', 'nuclear', 'mine', 'collider', 'canal', 'carworks', 'shipyard', 'brewery', 'steel', 'robot', 'farm', 'newspaper', 'datacentre', 'fishmarket', 'seatunnel', 'observatory', 'recycle']], ['Just for fun', ['santa', 'volcano', 'deep', 'haunted', 'ski', 'choco', 'funpark', 'filmlot', 'pirate', 'circus', 'zoo', 'onsen', 'wizard', 'dragon', 'beehive', 'body', 'cloudcastle', 'timeagency', 'dreams', 'weather', 'mechwhale', 'walkhouse']]];
const ORDER = GROUPS.flatMap(g => g[1]), icon = p => `<svg viewBox="0 0 60 22" aria-hidden="true"><path d="${p}"/></svg>`, stepTo = d => open(ORDER[(ORDER.indexOf(cur) + d + ORDER.length) % ORDER.length]);
$('groups').append(...GROUPS.map(([g, ids]) => { const s = document.createElement('section'), h = document.createElement('h3'), d = document.createElement('div'); h.dataset.en = g; d.append(...ids.map(id => { const [, name, , path] = LIST.find(l => l[0] === id), a = document.createElement('a'); a.href = '#' + id; a.id = 'm-' + id; a.innerHTML = icon(path) + '<span></span>'; a.lastChild.dataset.en = name; a.addEventListener('click', e => { e.preventDefault(); $('gallery').close(); open(id); }); return a; })); s.append(h, d); return s; }));
$('all').addEventListener('click', () => { $('gallery').showModal(); $('m-' + cur)?.focus(); }); $('galx').addEventListener('click', () => $('gallery').close()); $('gallery').addEventListener('click', e => { if (e.target === $('gallery')) $('gallery').close(); });
$('prev').addEventListener('click', () => stepTo(-1)); $('nextm').addEventListener('click', () => stepTo(1)); const gallery = () => { for (const e of $('groups').querySelectorAll('[data-en]')) e.textContent = T(e.dataset.en); $('nowc').textContent = F('All {n} models', { n: LIST.length }); };
const openFind = v => { $('find').classList.toggle('open', v); $('places').setAttribute('aria-expanded', v); };
$('places').addEventListener('click', () => openFind(!$('find').classList.contains('open')));

const btn = (h, sub, fn) => { const b = document.createElement('button'); b.type = 'button'; b.append(h); if (sub) { const s = document.createElement('small'); s.textContent = sub; b.append(s); } b.addEventListener('click', fn); return b; };
function fillList() {
  const q = $('q').value.trim().toLowerCase(), L = $('list'), called = p => `${ROLE[p.role][0]} ${T(ROLE[p.role][0])} ${p.role} ${p.tool}`.toLowerCase(); L.replaceChildren();
  const head = t => { const h = document.createElement('h3'); h.textContent = T(t); L.append(h); };
  if (!q) { for (const [g] of PL) { head(g); ALL.filter(p => p.g === g).forEach(p => L.append(btn(T(p.name), '', () => { go(p); openFind(false); }))); } return; }
  const pl = ALL.filter(p => [p.name, p.g, T(p.name), T(p.g)].join(' ').toLowerCase().includes(q));
  const pe = people.filter(p => p.name && `${p.name} ${T(p.name)} ${called(p)} ${p.note} ${T(p.note)}`.toLowerCase().includes(q));
  const seen = new Set(), ro = people.filter(p => !p.name && called(p).includes(q) && !seen.has(p.role) && seen.add(p.role));
  const seenR = new Set(pl.map(p => p.name.toLowerCase())), rm = rooms.filter(r => (r.name + ' ' + T(r.name)).toLowerCase().includes(q) && !seenR.has(r.name.toLowerCase()) && seenR.add(r.name.toLowerCase())).slice(0, 12);
  if (pe.length + ro.length) { head('People'); pe.forEach(p => L.append(btn(T(p.name), T(p.where), () => { meet(p, true); openFind(false); }))); ro.forEach(p => L.append(btn(T(ROLE[p.role][0]), F('{n} ' + D.aboard, { n: people.filter(o => o.role === p.role && called(o).includes(q)).length }), () => { const a = people.filter(o => o.role === p.role && called(o).includes(q)), v = a.filter(shown); meet((v.length ? v : a)[Math.random() * (v.length || a.length) | 0], true); if (innerWidth < 760) openFind(false); }))); }
  if (pl.length + rm.length) { head('Places'); pl.forEach(p => L.append(btn(T(p.name), '', () => { go(p); openFind(false); }))); rm.forEach(r => L.append(btn(T(r.name), T(deckName(r)), () => { goRoom(r); openFind(false); }))); }
  if (!L.children.length) { const p = document.createElement('p'); p.textContent = F('No one and nowhere by that name. Try {x}.', { x: T(D.hint) }); L.append(p); }
}
$('q').addEventListener('input', fillList);

let cardIs = ['', '', ''];   // in English, or a function that puts the sentence together
const cardText = () => { ['cardh', 'cardw', 'cardn'].forEach((k, i) => { const v = cardIs[i], t = typeof v === 'function' ? v() : T(v || ''); $(k).textContent = t; if (i) $(k).hidden = !t; }); $('follow').textContent = T(S.follow ? 'Stop following' : 'Follow'); $('tour').textContent = T(S.tour >= 0 ? 'End the tour' : 'Take the tour'); };
function card(h, w, n, o = {}) { cardIs = [h, w, n]; $('follow').hidden = !o.person; $('follow').setAttribute('aria-pressed', 'false'); $('next').hidden = !o.tour; $('card').hidden = false; cardText(); }
const here = n => n ? () => F(n === 1 ? '{n} person here now.' : '{n} people here now.', { n }) : '';
const closeCard = () => { $('card').hidden = true; S.follow = null; S.sel = null; S.tour = -1; cardText(); };
$('cardx').addEventListener('click', closeCard);
const deckName = r => { const d = DECKS.find(d => d.id === r.deck); return d ? d.name : D.deckNames?.[r.deck] || (r.deck === 'lorlop' ? 'Lower orlop deck' : ''); };

function go(p, tour = false) { if (!tour) S.tour = -1; S.follow = null; if (S.deck != null) setDeck(null, false); setCut(p.cut ?? M.cut.def); flyTo(V(p.x, p.y + sheer(p.x, p.y), p.z), p.d, p.az, p.el, tour ? 2.6 : 1.9); card(p.name, tour ? () => F('Stop {a} of {b}', { a: S.tour + 1, b: TOUR.length }) : p.g, p.note, { tour }); }
// where to put the cut so a room's front wall is out of the way
const openCut = (r, z = -1e9) => clamp(Math.max(Math.min(M.cut.def, r.z1 - Math.min(.5, (r.z1 - r.z0) * .2)), z), r.z0 + .4, M.cut.max - 1.5);
function goRoom(r) { S.follow = null; S.tour = -1; if (S.deck != null) setDeck(null, false); const x = (r.x0 + r.x1) / 2; setCut(r.z0 > M.cut.def ? r.z1 - .5 : openCut(r)); const y = r.y + 1.2; flyTo(V(x, y + sheer(x, y), Math.min(r.z1, S.cut) - 1.5), clamp((r.x1 - r.x0) * 1.5, 9, 40), 6, 10); const n = people.filter(p => p.where === r.name).length; card(r.name, deckName(r), here(n)); }
const shown = p => p.z < U.uCut.value && p.y < U.uTop.value;
const WHAT = { idle: 'Standing about', walk: 'On the move', sit: 'Sitting', shovel: 'Shovelling', work: 'Hard at work', eat: 'At the table', esc: 'Riding the escalator', float: 'Floating', carry: 'Carrying something', swim: 'Swimming lengths', sleep: 'Fast asleep', dance: 'Dancing', fiddle: 'Playing the violin', row: 'Rowing', climb: 'Climbing a ladder', scrub: 'Scrubbing', wave: 'Waving', push: 'Wheeling a load', look: 'Keeping watch', ride: 'Taking exercise', lift: 'Riding the lift', play: 'Playing music', haul: 'Heaving away', racket: 'Playing squash', type: 'At the controls' };
const actName = Object.fromEntries(Object.entries(ACT).map(([k, v]) => [v, k]));
const doing = p => p.tool === 'book' && p.act === ACT.sit ? 'Reading' : p.tool === 'pipe' ? 'Having a smoke' : p.tool === 'broom' ? 'Sweeping' : p.tool === 'paper' ? 'Reading the paper' : p.tool === 'mobile' ? 'Looking at a phone' : p.tool === 'camera' ? 'Taking photographs' : WHAT[actName[p.act]];
function meet(p, travel) {
  S.tour = -1; S.sel = p; S.follow = null; const role = ROLE[p.role][0];
  card(p.name || role, p.where, p.note || doing(p) + '.', { person: true });
  if (travel) { if (S.deck != null) setDeck(null, false); const q0 = posOf(p, S.t), r = roomAt(q0.setY(q0.y + 1 + sheer(q0.x, q0.y))); setCut(r && !r.open ? openCut(r, p.z + .7) : p.z > M.cut.def - .6 ? Math.min(M.cut.max - 1.5, p.z + 1) : M.cut.def); const q = posOf(p, S.t); q.y += .9 + sheer(q.x, q.y); flyTo(q, 9, 14, 13); }
}
$('follow').addEventListener('click', () => { const on = !S.follow; S.follow = on ? S.sel : null; $('follow').setAttribute('aria-pressed', on); cardText(); if (on) { const q = posOf(S.sel, S.t); q.y += 1 + sheer(q.x, q.y); const d = cam.position.distanceTo(ctl.target); if (d > 16) flyTo(q, 9, 14, 13); } });
const step = () => { S.tour = (S.tour + 1) % TOUR.length; go(ALL.find(p => p.name === TOUR[S.tour]), true); };
$('tour').addEventListener('click', () => { if (S.tour >= 0) { closeCard(); setDeck(null); } else { S.tour = -1; step(); } }); $('next').addEventListener('click', step);

// ---- pointing ----
const roomAt = p => { let y = p.y; for (let i = 0; i < 4; i++) y = p.y - sheer(p.x, y); let best = null, bv = 1e9; for (const r of rooms) { const m = .16; if (p.x < r.x0 - m || p.x > r.x1 + m || p.z < r.z0 - m || p.z > r.z1 + m || y < r.y - .25 || y > r.y + r.h + .1) continue; const v = (r.x1 - r.x0) * (r.z1 - r.z0) * r.h * (r.open ? 40 : 1); if (v < bv) { bv = v; best = r; } } return best; };
const tmp = V(0, 0, 0);
function personAt(pt, tol) { let b = null, bd = tol; for (const p of people) { if (Math.abs(p.x - pt.x) > 60 || !shown(p)) continue; posOf(p, S.t, tmp); const lie = p.act === ACT.sleep || p.act === ACT.swim; const h = (p.act === ACT.sit || p.act === ACT.eat || p.act === ACT.play ? .75 : lie ? .15 : .95) * p.scale; tmp.y += sheer(tmp.x, tmp.y) + h; const dx = Math.hypot(tmp.x - pt.x, tmp.z - pt.z), dy = Math.abs(tmp.y - pt.y); const d = lie ? Math.hypot(dx * .6, dy) : Math.hypot(dx, Math.max(0, dy - .7) * 1.5); if (d < bd) { bd = d; b = p; } } return b; }
const cv = $('view'); let ptr = null, down = null, lastHover = 0;
const uv = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
cv.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; fly = null; cv.classList.add('drag'); $('tip').style.opacity = 0; ptr = null; });
addEventListener('pointerup', e => { cv.classList.remove('drag'); if (down && e.target === cv && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 6) { const pt = post.point(...uv(e), cam); if (pt) { const d = cam.position.distanceTo(pt), p = personAt(pt, clamp(d * .012, .5, 3)); if (p) meet(p); else { const r = roomAt(pt); if (r) { const n = people.filter(q => q.where === r.name).length, pl = ALL.find(a => a.name.toLowerCase() === r.name.toLowerCase()); S.follow = null; S.sel = null; S.tour = -1; card(r.name, deckName(r), pl ? pl.note : here(n)); } } } } down = null; });
cv.addEventListener('pointermove', e => { if (!down && e.pointerType === 'mouse') ptr = e; }); cv.addEventListener('pointerleave', () => { ptr = null; $('tip').style.opacity = 0; });
cv.addEventListener('wheel', () => { fly = null; }, { passive: true });
cv.addEventListener('dblclick', e => { const pt = post.point(...uv(e), cam); if (pt) { const d = clamp(cam.position.distanceTo(pt) * .4, 6, 200), dir = cam.position.clone().sub(ctl.target).normalize(); fly = { a: cam.position.clone(), b: pt.clone().addScaledVector(dir, d), ta: ctl.target.clone(), tb: pt, k: 0, sec: calm ? .01 : .9 }; } });
function hover() { const [x, y] = uv(ptr), pt = post.point(x, y, cam), tip = $('tip'); let s = ''; if (pt) { const d = cam.position.distanceTo(pt), p = d < 120 && personAt(pt, clamp(d * .008, .4, 1.2)); if (p) s = T(p.name || ROLE[p.role][0]); else { const r = roomAt(pt); if (r) s = T(r.name); } cv.classList.toggle('hit', !!p); } tip.textContent = s; tip.style.opacity = s ? 1 : 0; if (s) { const w = tip.offsetWidth; tip.style.transform = `translate(${Math.min(innerWidth - w - 8, ptr.clientX + 14)}px,${ptr.clientY + 18}px)`; } }
addEventListener('keydown', e => { if (e.target.matches('input, select')) { if (e.key === 'Escape') e.target.blur(); return; } if (e.key === 'Escape') { closeCard(); openFind(false); } if (e.key === 'n') setNight(!S.night); if (e.key === 'p') setPause(!S.paused); });

// ---- frame ----
let scale = 1, slow = 0, fast = 0, W = 0, H = 0;
function resize() { const w = innerWidth, h = innerHeight, pr = Math.min(devicePixelRatio || 1, small ? 1.75 : 2) * scale; W = w; H = h; renderer.setPixelRatio(pr); renderer.setSize(w, h, false); post.size(Math.max(2, w * pr | 0), Math.max(2, h * pr | 0)); cam.aspect = w / h; offset(); }
const side = () => innerWidth > 760 ? 150 : 0;   // room taken by the deck list
function offset() { cam.setViewOffset(innerWidth, innerHeight, -side() / 2, $('bar').offsetHeight * .4, innerWidth, innerHeight); cam.updateProjectionMatrix(); }
addEventListener('resize', resize);
const ez = k => k < .5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2, day = new THREE.Color('#fff0d6'), moon = new THREE.Color('#9cb9dc');
const near = (a, b, r, dt) => Math.abs(a - b) < .004 ? b : a + (b - a) * (1 - Math.exp(-r * dt));

function update(dt) {
  if (!S.paused) S.t += dt; U.uTime.value = S.t;
  // opening: the skin peels back from the middle
  const Q = M.cut, [cx0, cx1] = Q.x, cm = (cx0 + cx1) / 2;
  if (S.open < 1) { S.open = calm ? 1 : Math.min(1, S.open + dt / 3.2); const k = ez(S.open); U.uX0.value = lerp(cm - .1, cx0, k); U.uX1.value = lerp(cm, cx1, k); S.cutNow = lerp(Q.max - .5, S.cut, Math.min(1, S.open * 4)); reshadow(); }
  const lid = D.lid || 99, c0 = S.cutNow, t0 = S.topNow; S.cutNow = near(S.cutNow, S.cut, 9, dt); const top = S.deck == null ? 999 : DECKS[S.deck].top - .26; S.topNow = S.topNow > lid && top < lid ? lid * .57 : near(S.topNow, top, 5, dt); if (S.topNow > lid * .58 && top > lid) S.topNow = 999;
  U.uCut.value = S.cutNow > Q.max - .6 ? 999 : S.cutNow; U.uTop.value = S.topNow; if (c0 !== S.cutNow || t0 !== S.topNow) reshadow();
  const sf = S.deck != null ? Q.lifted : S.cut > Q.max - 1.8 ? Q.open : Math.max(S.cutNow, Q.seaMin); E.uSeaF.value = near(E.uSeaF.value, sf, 7, dt); if (S.open < 1 && S.cut < Q.max - 2) E.uSeaF.value = lerp(Q.max + 4, S.cut, ez(S.open));
  S.nightNow = near(S.nightNow, S.night ? 1 : 0, 2.6, dt); const n = S.nightNow; E.uNight.value = n; root.classList.toggle('night', S.night || !!D?.world?.space);
  sun.color.copy(day).lerp(moon, n); sun.intensity = lerp(3.1, .30, n); hemi.intensity = lerp(.75, .06, n); scene.environmentIntensity = lerp(.42, .045, n); U.uLamp.value = lerp(.62, 1.5, n); U.uCap.value = lerp(.95, .34, n);
  post.mOut.uniforms.uBl.value = lerp(.42, 1.1, n); post.mBright.uniforms.k.value = lerp(1.35, .7, n); post.mOut.uniforms.uEx.value = lerp(1, 1.15, n);
  D.update?.(S.t, dt); seaTick(S.t); world.update(cam);
  // camera
  if (fly) { fly.k = Math.min(1, fly.k + dt / fly.sec); const k = ez(fly.k); cam.position.lerpVectors(fly.a, fly.b, k); ctl.target.lerpVectors(fly.ta, fly.tb, k); cam.position.addScaledVector(V(0, .35, 1), Math.sin(k * Math.PI) * Math.min(28, fly.ta.distanceTo(fly.tb) * .22)); if (fly.k >= 1) fly = null; }
  if (S.follow) { const q = posOf(S.follow, S.t); q.y += .95 + sheer(q.x, q.y); if (fly) fly.tb.copy(q); else { const d = q.sub(ctl.target).multiplyScalar(1 - Math.exp(-6 * dt)); ctl.target.add(d); cam.position.add(d); } }
  const Bd = M.bounds; ctl.target.x = clamp(ctl.target.x, -Bd.x, Bd.x); ctl.target.y = clamp(ctl.target.y, Bd.y0, Bd.y1); ctl.target.z = clamp(ctl.target.z, -Bd.z, Bd.z); ctl.update(); if (cam.position.y < Bd.y0 - 1) cam.position.y = Bd.y0 - 1;
  const dist = cam.position.distanceTo(ctl.target); root.classList.toggle('near', dist < (D.nearAt || 130)); cam.near = clamp(dist * .05, .14, 60); cam.far = 2600; cam.updateProjectionMatrix();
  { const c = cam.position, W = D.world, wet = W.draft && Math.abs(c.x) < W.x - 1 && c.z > W.z + 1 && c.z < E.uSeaF.value && c.y < W.draft - .2; post.mOut.uniforms.uWet.value = wet ? 1 : 0; post.mOut.uniforms.uNight.value = n; }
  // only draw what can be seen
  const zc = U.uCut.value, xa = U.uX0.value, xb = U.uX1.value, gone = g => g.z0 > zc && g.x0 > xa && g.x1 < xb;   // lies wholly in the part that is cut away
  const closed = U.uCut.value > Q.max - 1.4 && S.deck == null, deck = S.topNow < lid, Zn = M.zone;
  for (const g of groups) { let v = g.zone === 'R' ? cam.position.z < g.z1 : g.zone === 'O' || (deck ? true : closed ? !!D.form.skin && !g.lod : g.zone === 'S' ? U.uCut.value > Zn.sCut : g.zone === 'P' ? U.uCut.value < Zn.pCut : true); if (v && g.lod) v = cam.position.distanceTo(g.s.center) - g.s.radius < g.lod; if (v && gone(g)) v = false; g.mesh.visible = v; }
  // close-up figures for the nearest groups only, up to a couple of hundred people at a time
  let cuts = 6, left = 220; const by = S.crowd; for (const c of by) c.d = cam.position.distanceTo(c.s.center) - c.s.radius; for (const c of by) c.q = cam.position.distanceTo(c.s.center); const ns = small ? [] : by.filter(c => c.d < 18).sort((a, b) => a.q - b.q); for (const c of by) c.nr = false; for (const c of ns) { if (left < 0) break; const n = c.hi.geometry.instanceCount; if (n > left + 60) continue; left -= n; if (!c.ul) { if (cuts-- > 0) c.ul = c.near(); else continue; } c.nr = true; }
  for (const c of by) { const far = c.d > (small ? 70 : 110), v = !gone(c); if (c.ul) c.ul.visible = c.nr && v; c.hi.visible = v && !far && !c.nr; c.lo.visible = v && far; }
}
let last = 0, frames = 0, live = false;
function frame(now) {
  requestAnimationFrame(frame); if (!live) { last = now; return; } const raw = Math.max(0, now - last), dt = Math.min(.1, raw / 1000); last = Math.max(last, now);   // the first frame after a build can be stamped earlier than the build's end
  update(dt); if (shadowT > 0 && (frames % 5 === 0 || S.cutNow === S.cut)) { renderer.shadowMap.needsUpdate = true; if (S.cutNow === S.cut && S.open >= 1) shadowT = 0; }
  renderer.info.reset(); post.render(scene, cam); frames++;
  if (ptr && now - lastHover > 110 && !fly) { lastHover = now; hover(); }
  // step the resolution down on slow machines, and back up if there is room
  if (frames > 40 && raw < 400) { slow = raw > 34 ? slow + 1 : Math.max(0, slow - 1); fast = raw < 19 ? fast + 1 : 0; if (slow > 25 && scale > .5) { scale = Math.max(.5, scale - .15); slow = 0; fast = -900; resize(); } else if (fast > 420 && scale < 1) { scale = Math.min(1, scale + .1); fast = 0; resize(); } }
}

// ---- words ----
function heading() {
  const name = (LIST.find(l => l[0] === cur) || LIST[0])[1]; document.title = T(D.title || 'Cutaway models'); $('h1').textContent = F('{x}, cut open', { x: T(name) });
  $('sub').textContent = F(D.sub('{n}'), { n: nf(people.length) }) + (now() === 'en' ? ' ' : '') + T('Drag to turn, scroll to zoom, click anyone to meet them.'); $('view').setAttribute('aria-label', F('3D cutaway model: {x}', { x: T(name) }));
  $('nown').textContent = T(name); $('cutl').textContent = T(D.cutLabel || 'Cut through the hull'); $('cutr').textContent = T(D.cutEnd || 'Port side');
}
// everything that is on the page already, once more in the language of now; the model itself stays as it is
function retell() { page(); gallery(); loadText(); cardText(); $('tip').style.opacity = 0; if (!D || !cur) return; heading(); const on = S.deck; fillDecks(); if (on != null) $('decks').children[on + 1].setAttribute('aria-pressed', 'true'), $('decks').children[0].setAttribute('aria-pressed', 'false'); fillList(); world?.retell(); resize(); }
$('lang').addEventListener('change', async e => { await setLang(e.target.value); keepLang(); retell(); });
langReady = langReady.then(() => { gallery(); cardText(); });

// ---- opening a model ----
let busy = false, want = null;
async function open(id, saved) {
  const entry = LIST.find(l => l[0] === id) || LIST[0]; if (busy) { want = id; return; } if (cur === entry[0]) return; busy = true;
  const L = $('load'); L.hidden = false; L.classList.remove('done'); $('loadp').hidden = false; closeCard(); openFind(false); live = false; fly = null;
  try {
    await build(entry); cur = entry[0]; if (location.hash.slice(1) !== cur && (saved || LIST[0][0] !== cur || location.hash)) try { history.replaceState(null, '', '#' + cur); } catch { location.hash = cur; }
    heading(); for (const a of $('groups').querySelectorAll('a')) a.id === 'm-' + cur ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); $('nowp').setAttribute('d', entry[3]);
    const Q = M.cut, B2 = M.bounds, sh = M.sun; $('cut').max = Q.max - Q.min; $('cut').step = (Q.max - Q.min) / 270; 
    ctl.minDistance = B2.near; ctl.maxDistance = B2.far; Object.assign(sun.shadow.camera, { left: sh.l, right: sh.r, top: sh.t, bottom: sh.b, near: sh.n ?? 20, far: sh.f ?? 380 }); sun.shadow.camera.updateProjectionMatrix(); const k = sh.k ?? 1; sun.target.position.set(...sh.at); sun.position.set(sh.at[0] + 70 * k, sh.at[1] + 120 * k, sh.at[2] + 150 * k); sun.shadow.normalBias = sh.bias ?? .12;
    if (!saved) { if (D.night && !S.night) { nightWas = false; setNight(true); } else if (!D.night && nightWas === false) { nightWas = null; setNight(false); } }   // a model may open at night, and gives the day back afterwards
    Object.assign(S, { cut: Q.def, cutNow: Q.max, deck: null, topNow: 999, t: 40, follow: null, sel: null, open: 0, tour: -1 }); fillDecks(); resize(); $('q').value = ''; fillList(); $('cut').value = Q.max - Q.def;
    if (saved?.cam) { S.open = 1; [U.uX0.value, U.uX1.value] = Q.x; S.cutNow = S.cut = saved.cut; $('cut').value = Q.max - saved.cut; cam.position.fromArray(saved.cam); ctl.target.fromArray(saved.tgt); if (saved.deck != null) setDeck(saved.deck, false); } else overview(0);
    update(.001); renderer.shadowMap.needsUpdate = true; renderer.compile(scene, cam); renderer.info.reset(); post.render(scene, cam); $('loadp').value = 100; L.classList.add('done'); setTimeout(() => { if (L.classList.contains('done')) L.hidden = true; }, 900); live = true; last = performance.now(); frames = 0;
  } catch (e) { console.error(e); cur = null; fail('Something went wrong while building this model. Reload the page to try again.'); }
  busy = false; if (want && want !== cur) { const w = want; want = null; open(w); } else want = null;
}
addEventListener('hashchange', () => { const id = location.hash.slice(1); if (LIST.some(l => l[0] === id)) open(id); });
{
  const h = window.claude?.hot, start = d => { if (d?.cam) { setNight(d.night); S.nightNow = d.night ? 1 : 0; setPause(d.paused); } const id = d?.id || location.hash.slice(1); open(LIST.some(l => l[0] === id) ? id : LIST[0][0], d); };
  h?.snapshot(() => ({ id: cur, cut: S.cut, deck: S.deck, night: S.night, paused: S.paused, cam: cam.position.toArray(), tgt: ctl.target.toArray() }));
  requestAnimationFrame(frame); if (h?.ready) h.ready(start); else start(h?.data);
}

// for anyone tinkering in the console
window.app = { ctl, S, U, E, M, scene, cam, ctl, people, rooms, groups, stats, report, count, renderer, post, setCut, setDeck, setNight, setPause, open, go: n => go(ALL.find(p => p.name === n)), goRoom: n => goRoom(rooms.find(r => r.name === n)), meet, flyTo: (x, y, z, d, az, el, s) => flyTo(V(x, y, z), d, az, el, s), update, get D() { return D; }, get places() { return ALL; } };
