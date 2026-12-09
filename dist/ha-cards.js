/*
 * ha-cards – Dashboard-Karten für Home Assistant im Stil der Growatt-SPH-Karte.
 *
 *   custom:hc-weather-station-card   Wetterstation (Homematic HM-WDS100 u. ä.)
 *   custom:hc-diskstation-card       Synology DiskStation (Integration synology_dsm)
 *   custom:hc-dishwasher-card        Geschirrspüler (Integration home_connect)
 *   custom:hc-wallbox-card           Tesla Wall Connector (Integration tesla_wall_connector)
 *   custom:hc-printer-card           Drucker (Integration ipp)
 *   custom:hc-vacuum-card            Saugroboter (eufy_clean_local, robovac_mqtt u. a.)
 *   custom:hc-light-card             Licht / Hue-Raum, kompakt
 *   custom:hc-tv-card                Fernseher (Philips TV) mit Ambilight und Fernbedienung
 *   custom:hc-receiver-card          AV-Receiver (Onkyo)
 *   custom:hc-appletv-card           Apple TV
 *
 * Beide Karten finden ihre Entitäten selbst; die minimale Konfiguration ist nur der Typ.
 * Gestaltung angelehnt an die Karten von BavarianData (Chris Krammer, MIT),
 * https://github.com/JustChr/BavarianData – eigener Code, keine Grafiken übernommen.
 * MIT-Lizenz, Nutzung auf eigene Verantwortung.
 */

const HC_VERSION = "0.14.1";

// Material-Design-Icons (Apache 2.0, Pictogrammers) als Inline-SVG
const HC_ICONS = {
  sun: "M12,7A5,5 0 0,1 17,12A5,5 0 0,1 12,17A5,5 0 0,1 7,12A5,5 0 0,1 12,7M12,9A3,3 0 0,0 9,12A3,3 0 0,0 12,15A3,3 0 0,0 15,12A3,3 0 0,0 12,9M12,2L14.39,5.42C13.65,5.15 12.84,5 12,5C11.16,5 10.35,5.15 9.61,5.42L12,2M3.34,7L7.5,6.65C6.9,7.16 6.36,7.78 5.94,8.5C5.5,9.24 5.25,10 5.11,10.79L3.34,7M3.36,17L5.12,13.23C5.26,14 5.53,14.78 5.95,15.5C6.37,16.24 6.91,16.86 7.5,17.37L3.36,17M20.65,7L18.88,10.79C18.74,10 18.47,9.23 18.05,8.5C17.63,7.78 17.1,7.15 16.5,6.64L20.65,7M20.64,17L16.5,17.36C17.09,16.85 17.62,16.22 18.04,15.5C18.46,14.77 18.73,14 18.87,13.21L20.64,17M12,22L9.59,18.56C10.33,18.83 11.14,19 12,19C12.82,19 13.63,18.83 14.37,18.56L12,22Z",
  drop: "M12,20A6,6 0 0,1 6,14C6,10 12,3.25 12,3.25C12,3.25 18,10 18,14A6,6 0 0,1 12,20Z",
  humidity: "M12,3.25C12,3.25 6,10 6,14C6,17.32 8.69,20 12,20A6,6 0 0,0 18,14C18,10 12,3.25 12,3.25M14.47,9.97L15.53,11.03L9.53,17.03L8.47,15.97M10,10A1,1 0 0,1 11,11A1,1 0 0,1 10,12A1,1 0 0,1 9,11A1,1 0 0,1 10,10M14,14A1,1 0 0,1 15,15A1,1 0 0,1 14,16A1,1 0 0,1 13,15A1,1 0 0,1 14,14Z",
  wind: "M4,10A1,1 0 0,1 3,9A1,1 0 0,1 4,8H12A2,2 0 0,0 14,6A2,2 0 0,0 12,4C11.45,4 10.95,4.22 10.59,4.59C10.2,5 9.56,5 9.17,4.59C8.78,4.2 8.78,3.56 9.17,3.17C9.9,2.45 10.9,2 12,2A4,4 0 0,1 16,6A4,4 0 0,1 12,10H4M19,12A1,1 0 0,0 20,11A1,1 0 0,0 19,10C18.72,10 18.47,10.11 18.29,10.29C17.9,10.68 17.27,10.68 16.88,10.29C16.5,9.9 16.5,9.27 16.88,8.88C17.42,8.34 18.17,8 19,8A3,3 0 0,1 22,11A3,3 0 0,1 19,14H5A1,1 0 0,1 4,13A1,1 0 0,1 5,12H19M18,18H4A1,1 0 0,1 3,17A1,1 0 0,1 4,16H18A3,3 0 0,1 21,19A3,3 0 0,1 18,22C17.17,22 16.42,21.66 15.88,21.12C15.5,20.73 15.5,20.1 15.88,19.71C16.27,19.32 16.9,19.32 17.29,19.71C17.47,19.89 17.72,20 18,20A1,1 0 0,0 19,19A1,1 0 0,0 18,18Z",
  cloud: "M6.5,20Q4.22,20 2.61,18.43Q1,16.85 1,14.58Q1,12.63 2.17,11.1Q3.35,9.57 5.25,9.15Q5.88,6.85 7.75,5.43Q9.63,4 12,4Q14.93,4 16.96,6.04Q19,8.07 19,11Q20.73,11.2 21.86,12.5Q23,13.78 23,15.5Q23,17.38 21.69,18.69Q20.38,20 18.5,20Z",
  thermo: "M15,13V5A3,3 0 0,0 9,5V13A5,5 0 1,0 15,13M12,4A1,1 0 0,1 13,5V8H11V5A1,1 0 0,1 12,4Z",
  battery: "M16,20H8V6H16M16.67,4H15V2H9V4H7.33A1.33,1.33 0 0,0 6,5.33V20.67C6,21.4 6.6,22 7.33,22H16.67A1.33,1.33 0 0,0 18,20.67V5.33C18,4.6 17.4,4 16.67,4Z",
  cpu: "M17,17H7V7H17M21,11V9H19V7C19,5.89 18.1,5 17,5H15V3H13V5H11V3H9V5H7C5.89,5 5,5.89 5,7V9H3V11H5V13H3V15H5V17A2,2 0 0,0 7,19H9V21H11V19H13V21H15V19H17A2,2 0 0,0 19,17V15H21V13H19V11M13,13H11V11H13M15,9H9V15H15V9Z",
  memory: "M6,4H18V5H21V7H18V9H21V11H18V13H21V15H18V17H21V19H18V20H6V19H3V17H6V15H3V13H6V11H3V9H6V7H3V5H6V4M11,15V18H12V15H11M13,15V18H14V15H13M15,15V18H16V15H15Z",
  upload: "M9,16V10H5L12,3L19,10H15V16H9M5,20V18H19V20H5Z",
  download: "M5,20H19V18H5M19,9H15V3H9V9H5L12,16L19,9Z",
  disk: "M6,2H18A2,2 0 0,1 20,4V20A2,2 0 0,1 18,22H6A2,2 0 0,1 4,20V4A2,2 0 0,1 6,2M12,4A6,6 0 0,0 6,10C6,13.31 8.69,16 12.1,16L11.22,13.77C10.95,13.29 11.11,12.68 11.59,12.4L12.45,11.9C12.93,11.63 13.54,11.79 13.82,12.27L15.74,14.69C17.12,13.59 18,11.9 18,10A6,6 0 0,0 12,4M12,9A1,1 0 0,1 13,10A1,1 0 0,1 12,11A1,1 0 0,1 11,10A1,1 0 0,1 12,9M7,18A1,1 0 0,0 6,19A1,1 0 0,0 7,20A1,1 0 0,0 8,19A1,1 0 0,0 7,18M12.09,13.27L14.58,19.58L17.17,18.08L12.95,12.77L12.09,13.27Z",
  shield: "M10,17L6,13L7.41,11.59L10,14.17L16.59,7.58L18,9M12,1L3,5V11C3,16.55 6.84,21.74 12,23C17.16,21.74 21,16.55 21,11V5L12,1Z",
  alert: "M13,14H11V9H13M13,18H11V16H13M1,21H23L12,2L1,21Z",
  printer: "M18,3H6V7H18M19,12A1,1 0 0,1 18,11A1,1 0 0,1 19,10A1,1 0 0,1 20,11A1,1 0 0,1 19,12M16,19H8V14H16M19,8H5A3,3 0 0,0 2,11V17H6V21H18V17H22V11A3,3 0 0,0 19,8Z",
  ev: "M19.77,7.23L19.78,7.22L16.06,3.5L15,4.56L17.11,6.67C16.17,7.03 15.5,7.93 15.5,9A2.5,2.5 0 0,0 18,11.5C18.36,11.5 18.69,11.42 19,11.29V18.5A1,1 0 0,1 18,19.5A1,1 0 0,1 17,18.5V14A2,2 0 0,0 15,12H14V5A2,2 0 0,0 12,3H6A2,2 0 0,0 4,5V21H14V13.5H15.5V18.5A2.5,2.5 0 0,0 18,21A2.5,2.5 0 0,0 20.5,18.5V9C20.5,8.31 20.22,7.68 19.77,7.23M18,10A1,1 0 0,1 17,9A1,1 0 0,1 18,8A1,1 0 0,1 19,9A1,1 0 0,1 18,10M8,18V13.5H6L10,6V11H12L8,18Z",
  clock: "M12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22C6.47,22 2,17.5 2,12A10,10 0 0,1 12,2M12.5,7V12.25L17,14.92L16.25,16.15L11,13V7H12.5Z",
  door: "M8,3C6.89,3 6,3.89 6,5V21H18V5C18,3.89 17.11,3 16,3H8M8,5H16V19H8V5M13,11V13H15V11H13Z",
  bolt: "M11,15H6L13,1V9H18L11,23V15Z",
  chart: "M22,21H2V3H4V19H6V10H10V19H12V6H16V19H18V14H22V21Z",
  play: "M8,5.14V19.14L19,12.14L8,5.14Z",
  stop: "M18,18H6V6H18V18Z",
  salt: "M12,2L9,9H15L12,2M7,10A2,2 0 0,0 5,12V20A2,2 0 0,0 7,22H17A2,2 0 0,0 19,20V12A2,2 0 0,0 17,10H7Z",
  wifi: "M12,21L15.6,16.2C14.6,15.45 13.35,15 12,15C10.65,15 9.4,15.45 8.4,16.2L12,21M12,3C7.95,3 4.21,4.34 1.2,6.6L3,9C5.5,7.12 8.62,6 12,6C15.38,6 18.5,7.12 21,9L22.8,6.6C19.79,4.34 16.05,3 12,3M12,9C9.3,9 6.81,9.89 4.8,11.4L6.6,13.8C8.1,12.67 9.97,12 12,12C14.03,12 15.9,12.67 17.4,13.8L19.2,11.4C17.19,9.89 14.7,9 12,9Z",
  qrcode: "M3,11H5V13H3V11M11,5H13V9H11V5M9,11H13V15H11V13H9V11M15,11H17V13H19V11H21V13H19V15H21V19H19V21H17V19H13V21H11V17H15V15H17V13H15V11M19,19V15H17V19H19M15,3H21V9H15V3M17,5V7H19V5H17M3,3H9V9H3V3M5,5V7H7V5H5M3,15H9V21H3V15M5,17V19H7V17H5Z",
  lan: "M10,2C8.89,2 8,2.89 8,4V7C8,8.11 8.89,9 10,9H11V11H2V13H6V15H5C3.89,15 3,15.89 3,17V20C3,21.11 3.89,22 5,22H9C10.11,22 11,21.11 11,20V17C11,15.89 10.11,15 9,15H8V13H16V15H15C13.89,15 13,15.89 13,17V20C13,21.11 13.89,22 15,22H19C20.11,22 21,21.11 21,20V17C21,15.89 20.11,15 19,15H18V13H22V11H13V9H14C15.11,9 16,8.11 16,7V4C16,2.89 15.11,2 14,2H10M10,4H14V7H10V4M5,17H9V20H5V17M15,17H19V20H15V17Z",
  fan: "M12,11A1,1 0 0,0 11,12A1,1 0 0,0 12,13A1,1 0 0,0 13,12A1,1 0 0,0 12,11M12.5,2C17,2 17.11,5.57 14.75,6.75C13.76,7.24 13.32,8.29 13.13,9.22C13.61,9.42 14.03,9.73 14.35,10.13C18.05,8.13 22.03,8.92 22.03,12.5C22.03,17 18.46,17.1 17.28,14.73C16.78,13.74 15.72,13.3 14.79,13.11C14.59,13.59 14.28,14 13.88,14.34C15.87,18.03 15.08,22 11.5,22C7,22 6.91,18.42 9.27,17.24C10.25,16.75 10.69,15.71 10.89,14.79C10.4,14.59 9.97,14.27 9.65,13.87C5.96,15.85 2,15.07 2,11.5C2,7 5.56,6.89 6.74,9.26C7.24,10.25 8.29,10.68 9.22,10.87C9.41,10.39 9.73,9.97 10.14,9.65C8.15,5.96 8.94,2 12.5,2Z",
  bulb: "M12,2A7,7 0 0,0 5,9C5,11.38 6.19,13.47 8,14.74V17A1,1 0 0,0 9,18H15A1,1 0 0,0 16,17V14.74C17.81,13.47 19,11.38 19,9A7,7 0 0,0 12,2M9,21A1,1 0 0,0 10,22H14A1,1 0 0,0 15,21V20H9V21Z",
  trash: "M9,3V4H4V6H5V19A2,2 0 0,0 7,21H17A2,2 0 0,0 19,19V6H20V4H15V3H9M7,6H17V19H7V6M9,8V17H11V8H9M13,8V17H15V8H13Z",
  power: "M16.56,5.44L15.11,6.89C16.84,7.94 18,9.83 18,12A6,6 0 0,1 12,18A6,6 0 0,1 6,12C6,9.83 7.16,7.94 8.88,6.88L7.44,5.44C5.36,6.88 4,9.28 4,12A8,8 0 0,0 12,20A8,8 0 0,0 20,12C20,9.28 18.64,6.88 16.56,5.44M13,3H11V13H13",
  tv: "M21,17H3V5H21M21,3H3A2,2 0 0,0 1,5V17A2,2 0 0,0 3,19H8V21H16V19H21A2,2 0 0,0 23,17V5A2,2 0 0,0 21,3Z",
  speaker: "M12,12A3,3 0 0,0 9,15A3,3 0 0,0 12,18A3,3 0 0,0 15,15A3,3 0 0,0 12,12M12,20A5,5 0 0,1 7,15A5,5 0 0,1 12,10A5,5 0 0,1 17,15A5,5 0 0,1 12,20M12,4A2,2 0 0,1 14,6A2,2 0 0,1 12,8C10.89,8 10,7.1 10,6C10,4.89 10.89,4 12,4M17,2H7C5.89,2 5,2.89 5,4V20A2,2 0 0,0 7,22H17A2,2 0 0,0 19,20V4C19,2.89 18.1,2 17,2Z",
  moon: "M17.75,4.09L15.22,6.03L16.13,9.09L13.5,7.28L10.87,9.09L11.78,6.03L9.25,4.09L12.44,4L13.5,1L14.56,4L17.75,4.09M21.25,11L19.61,12.25L20.2,14.23L18.5,13.06L16.8,14.23L17.39,12.25L15.75,11L17.81,10.95L18.5,9L19.19,10.95L21.25,11M18.97,15.95C19.8,15.87 20.69,17.05 20.16,17.8C19.84,18.25 19.5,18.67 19.08,19.07C15.17,23 8.84,23 4.94,19.07C1.03,15.17 1.03,8.83 4.94,4.93C5.34,4.53 5.76,4.17 6.21,3.85C6.96,3.32 8.14,4.21 8.06,5.04C7.79,7.9 8.75,10.87 10.95,13.06C13.14,15.26 16.1,16.22 18.97,15.95M17.33,17.97C14.5,17.81 11.7,16.64 9.53,14.5C7.36,12.31 6.2,9.5 6.04,6.68C3.23,9.82 3.34,14.64 6.35,17.66C9.37,20.67 14.19,20.78 17.33,17.97Z",
  carside: "M16,6L19,10H21C22.11,10 23,10.89 23,12V15H21A3,3 0 0,1 18,18A3,3 0 0,1 15,15H9A3,3 0 0,1 6,18A3,3 0 0,1 3,15H1V12C1,10.89 1.89,10 3,10L6,6H16M10.5,7.5H6.75L4.86,10H10.5V7.5M12,7.5V10H17.14L15.25,7.5H12M6,13.5A1.5,1.5 0 0,0 4.5,15A1.5,1.5 0 0,0 6,16.5A1.5,1.5 0 0,0 7.5,15A1.5,1.5 0 0,0 6,13.5M18,13.5A1.5,1.5 0 0,0 16.5,15A1.5,1.5 0 0,0 18,16.5A1.5,1.5 0 0,0 19.5,15A1.5,1.5 0 0,0 18,13.5Z",
  star: "M12,17.27L18.18,21L16.54,13.97L22,9.24L14.81,8.62L12,2L9.19,8.62L2,9.24L7.45,13.97L5.82,21L12,17.27Z",
  cctv: "M18.15,4.94C17.77,4.91 17.37,5 17,5.2L8.35,10.2C7.39,10.76 7.07,12 7.62,12.94L9.12,15.53C9.67,16.5 10.89,16.82 11.85,16.27L13.65,15.23C13.92,15.69 14.32,16.06 14.81,16.27V18.04C14.81,19.13 15.7,20 16.81,20H22V18.04H16.81V16.27C17.72,15.87 18.31,14.97 18.31,14C18.31,13.54 18.19,13.11 17.97,12.73L20.5,11.27C21.47,10.71 21.8,9.5 21.24,8.53L19.74,5.94C19.4,5.34 18.79,5 18.15,4.94M6.22,13.17L2,13.87L2.75,15.17L4.75,18.63L5.5,19.93L8.22,16.63L6.22,13.17Z",
  account: "M12,4A4,4 0 0,1 16,8A4,4 0 0,1 12,12A4,4 0 0,1 8,8A4,4 0 0,1 12,4M12,14C16.42,14 20,15.79 20,18V20H4V18C4,15.79 7.58,14 12,14Z",
  motion: "M13.5,5.5C14.59,5.5 15.5,4.58 15.5,3.5C15.5,2.38 14.59,1.5 13.5,1.5C12.39,1.5 11.5,2.38 11.5,3.5C11.5,4.58 12.39,5.5 13.5,5.5M9.89,19.38L10.89,15L13,17V23H15V15.5L12.89,13.5L13.5,10.5C14.79,12 16.79,13 19,13V11C17.09,11 15.5,10 14.69,8.58L13.69,7C13.29,6.38 12.69,6 12,6C11.69,6 11.5,6.08 11.19,6.08L6,8.28V13H8V9.58L9.79,8.88L8.19,17L3.29,16L2.89,18L9.89,19.38Z",
  home: "M10,20V14H14V20H19V12H22L12,3L2,12H5V20H10Z",
  shieldoff: "M1,4.27L2.28,3L21,21.72L19.73,23L17.08,20.35C15.65,21.5 13.9,22.43 12,23C6.84,21.74 3,16.55 3,11V5.27L1,4.27M12,1L21,5V11C21,13.13 20.43,15.18 19.46,16.97L5.84,3.35L12,1Z",
  router: "M20.2,5.9L21,5.1C19.6,3.7 17.8,3 16,3C14.2,3 12.4,3.7 11,5.1L11.8,5.9C13,4.8 14.5,4.2 16,4.2C17.5,4.2 19,4.8 20.2,5.9M19.3,6.7C18.4,5.8 17.2,5.3 16,5.3C14.8,5.3 13.6,5.8 12.7,6.7L13.5,7.5C14.2,6.8 15.1,6.5 16,6.5C16.9,6.5 17.8,6.8 18.5,7.5L19.3,6.7M19,13H17V9H15V13H5A2,2 0 0,0 3,15V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V15A2,2 0 0,0 19,13M8,18H6V16H8V18M11.5,18H9.5V16H11.5V18M15,18H13V16H15V18Z",
  pause: "M14,19H18V5H14M6,19H10V5H6V19Z",
  bell: "M21,19V20H3V19L5,17V11C5,7.9 7.03,5.17 10,4.29C10,4.19 10,4.1 10,4A2,2 0 0,1 12,2A2,2 0 0,1 14,4C14,4.1 14,4.19 14,4.29C16.97,5.17 19,7.9 19,11V17L21,19M14,21A2,2 0 0,1 12,23A2,2 0 0,1 10,21",
  map: "M15,19L9,16.89V5L15,7.11M20.5,3C20.44,3 20.39,3 20.34,3L15,5.1L9,3L3.36,4.9C3.15,4.97 3,5.15 3,5.38V20.5A0.5,0.5 0 0,0 3.5,21C3.55,21 3.61,21 3.66,20.97L9,18.9L15,21L20.64,19.1C20.85,19 21,18.85 21,18.62V3.5A0.5,0.5 0 0,0 20.5,3Z",
  dock: "M10,20V14H14V20H19V12H22L12,3L2,12H5V20H10Z",
  images: "M22,16V4A2,2 0 0,0 20,2H8A2,2 0 0,0 6,4V16A2,2 0 0,0 8,18H20A2,2 0 0,0 22,16M11,12L13.03,14.71L16,11L20,16H8M2,6V20A2,2 0 0,0 4,22H18V20H4V6",
  close: "M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z",
  left: "M15.41,16.58L10.83,12L15.41,7.41L14,6L8,12L14,18L15.41,16.58Z",
  right: "M8.59,16.58L13.17,12L8.59,7.41L10,6L16,12L10,18L8.59,16.58Z",
  volume: "M14,3.23V5.29C16.89,6.15 19,8.83 19,12C19,15.17 16.89,17.84 14,18.7V20.77C18,19.86 21,16.28 21,12C21,7.72 18,4.14 14,3.23M16.5,12C16.5,10.23 15.5,8.71 14,7.97V16C15.5,15.29 16.5,13.76 16.5,12M3,9V15H7L12,20V4L7,9H3Z",
  mute: "M12,4L9.91,6.09L12,8.18M4.27,3L3,4.27L7.73,9H3V15H7L12,20V13.27L16.25,17.53C15.58,18.04 14.83,18.46 14,18.7V20.77C15.38,20.45 16.63,19.82 17.68,18.96L19.73,21L21,19.73L12,10.73M19,12C19,12.94 18.8,13.82 18.46,14.64L19.97,16.15C20.62,14.91 21,13.5 21,12C21,7.72 18,4.14 14,3.23V5.29C16.89,6.15 19,8.83 19,12M16.5,12C16.5,10.23 15.5,8.71 14,7.97V10.18L16.45,12.63C16.5,12.43 16.5,12.21 16.5,12Z",
};

const hcIcon = (name, cls = "") =>
  `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${HC_ICONS[name]}"/></svg>`;
const hcEsc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// ---------------------------------------------------------------------------
// Gemeinsame Basis: Rendering, Formatierung, Detaildialog, Statistikabruf
// ---------------------------------------------------------------------------
class HcBaseCard extends HTMLElement {
  setConfig(config) {
    this._config = { ...(config || {}) };
    if (!this.shadowRoot) {
      this.attachShadow({ mode: "open" });
      this.shadowRoot.addEventListener("click", (ev) => this._onClick(ev));
    }
    this._map = null;
    this._last = "";
    this._paint();
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._map) this._discover();
    if (this._raf) return;
    this._raf = requestAnimationFrame(() => {
      this._raf = null;
      this._paint();
    });
  }

  getCardSize() {
    return 7;
  }

  getGridOptions() {
    return { columns: 12, min_columns: 6 };
  }

  // ---- Zugriff ----
  _st(key) {
    const id = this._map?.[key];
    return id ? this._hass.states[id] : undefined;
  }

  _num(key) {
    const s = this._st(key);
    if (!s) return null;
    const v = parseFloat(s.state);
    return Number.isFinite(v) ? v : null;
  }

  _on(key) {
    const s = this._st(key);
    return s ? s.state === "on" : null;
  }

  // Zustand als Text in der Sprache von HA (Übersetzungen der Integration), sonst eigene Tabelle
  _stateText(key, fallback = {}) {
    const st = this._st(key);
    if (!st) return "–";
    if (fallback[st.state]) return fallback[st.state];
    try {
      if (this._hass.formatEntityState) return this._hass.formatEntityState(st);
    } catch (e) { /* ältere Frontends */ }
    return st.state;
  }

  // Entitäten einer Integration nach Rollen zuordnen: {rolle: [[translation_keys], /muster in entity_id/]}
  _discoverPlatform(platform, roles, anchorRole) {
    const hass = this._hass;
    if (!hass?.entities) return null;
    const ents = Object.values(hass.entities).filter((e) => e.platform === platform);
    if (!ents.length) return null;
    const match = (e, [keys, re]) => keys.includes(e.translation_key) || (re && re.test(e.entity_id));
    let device = this._config.device_id;
    if (!device) device = (ents.find((e) => match(e, roles[anchorRole])) || ents[0]).device_id;
    const own = ents.filter((e) => e.device_id === device);
    const map = {};
    for (const [role, spec] of Object.entries(roles)) {
      const hit = own.find((e) => spec[0].includes(e.translation_key)) || own.find((e) => spec[1] && spec[1].test(e.entity_id));
      if (hit) map[role] = hit.entity_id;
    }
    for (const [role, id] of Object.entries(this._config.entities || {})) if (id) map[role] = id;
    this._deviceId = device;
    return { map, own };
  }

  _devName(fallback) {
    const d = this._hass.devices?.[this._deviceId];
    return d?.name_by_user || d?.name || fallback;
  }

  _clock(t) {
    return new Date(t).toLocaleTimeString(this._lang, { hour: "2-digit", minute: "2-digit" });
  }

  _confirmCall(question, domain, service, data) {
    if (!window.confirm(question)) return;
    this._hass.callService(domain, service, data).catch((err) => {
      this.dispatchEvent(new CustomEvent("hass-notification", { detail: { message: err?.message || String(err) }, bubbles: true, composed: true }));
    });
  }

  // ---- Formatierung ----
  get _lang() {
    return this._hass?.locale?.language || this._hass?.language || "de";
  }

  _fmt(v, digits = 0) {
    if (v === null || v === undefined || !Number.isFinite(v)) return "–";
    return v.toLocaleString(this._lang, { minimumFractionDigits: digits, maximumFractionDigits: digits });
  }

  _freshest() {
    let best = null;
    for (const id of Object.values(this._map || {})) {
      const st = this._hass.states[id];
      if (!st || st.state === "unavailable") continue;
      const t = Date.parse(st.last_reported || st.last_updated || "");
      if (Number.isFinite(t) && (best === null || t > best)) best = t;
    }
    return best;
  }

  _ago(t) {
    if (t === null || t === undefined) return "";
    const s = Math.max(0, Math.round((Date.now() - t) / 1000));
    if (s < 60) return `vor ${s} s`;
    const m = Math.round(s / 60);
    return m < 60 ? `vor ${m} min` : `vor ${Math.round(m / 60)} h`;
  }

  _pill(staleAfterMs, bad = false) {
    const fresh = this._freshest();
    const stale = fresh !== null && Date.now() - fresh > staleAfterMs;
    return `<div class="pill" title="Letzte Daten"><span class="dot ${bad || stale ? "bad" : ""}"></span>${hcEsc(this._ago(fresh))}</div>`;
  }

  // ---- Bausteine ----
  _tile(icon, value, label, cls = "", key = null) {
    const inner = `${hcIcon(icon, cls)}<div><div class="tv">${value}</div><div class="tl">${hcEsc(label)}</div></div>`;
    return key && this._map?.[key]
      ? `<button class="tile click" data-more="${key}" aria-label="${hcEsc(label)}: Verlauf anzeigen">${inner}</button>`
      : `<div class="tile">${inner}</div>`;
  }

  _paint() {
    if (!this.shadowRoot || !this._config) return;
    let body = "";
    if (this._hass) body = this._map ? this._render() : `<div class="empty">${hcEsc(this._emptyText())}</div>`;
    const html = `<style>${HC_STYLES}${this._styles ? this._styles() : ""}</style><ha-card>${body}</ha-card>`;
    if (html === this._last) return;
    this._last = html;
    this.shadowRoot.innerHTML = html;
  }

  _onClick(ev) {
    const act = ev.composedPath().find((n) => n.dataset && n.dataset.action);
    if (act && this._action) { this._action(act.dataset.action); return; }
    const el = ev.composedPath().find((n) => n.dataset && n.dataset.more);
    if (!el) return;
    const entityId = this._map?.[el.dataset.more];
    if (entityId) {
      this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }));
    }
  }

  // Stündliche Langzeitstatistik ab gestern 23:00 holen (alle 10 min), Ergebnis in this._stats
  _ensureStats(keys) {
    const ids = keys.map((k) => this._map?.[k]).filter(Boolean);
    if (!ids.length || this._statsLoading) return;
    const now = Date.now();
    const midnight = new Date(); midnight.setHours(0, 0, 0, 0);
    if (this._statsAt && now - this._statsAt < 600000 && this._statsDay === midnight.getTime()) return;
    if (this._statsFailedAt && now - this._statsFailedAt < 60000) return;
    this._statsLoading = true;
    this._hass.callWS({
      type: "recorder/statistics_during_period",
      start_time: new Date(midnight.getTime() - 3600e3).toISOString(),
      statistic_ids: ids,
      period: "hour",
      types: ["state", "min", "max", "change"],
    }).then((res) => {
      this._stats = { res, midnight: midnight.getTime() };
      this._statsAt = Date.now();
      this._statsDay = midnight.getTime();
      this._statsLoading = false;
      this._last = "";
      this._paint();
    }).catch(() => {
      this._statsLoading = false;
      this._statsFailedAt = Date.now();
    });
  }

  _rows(key) {
    const id = this._map?.[key];
    return (id && this._stats?.res?.[id]) || [];
  }

  // Zuwachs eines Zählers seit Mitternacht (Stand jetzt − Stand um 0 Uhr; bei Rücksetzen Summe der Änderungen)
  _sinceMidnight(key) {
    const rows = this._rows(key);
    const cur = this._num(key);
    if (!rows.length || cur === null) return null;
    const mid = this._stats.midnight;
    const start = (r) => (typeof r.start === "number" ? r.start : Date.parse(r.start));
    const before = rows.filter((r) => start(r) < mid).pop();
    if (before && before.state !== null && before.state !== undefined && cur >= before.state) return cur - before.state;
    return rows.filter((r) => start(r) >= mid).reduce((a, r) => a + Math.max(0, r.change ?? 0), 0);
  }

  _minMaxToday(key) {
    const mid = this._stats?.midnight;
    const start = (r) => (typeof r.start === "number" ? r.start : Date.parse(r.start));
    const rows = this._rows(key).filter((r) => start(r) >= mid);
    const cur = this._num(key);
    const mins = rows.map((r) => r.min).filter((v) => v !== null && v !== undefined);
    const maxs = rows.map((r) => r.max).filter((v) => v !== null && v !== undefined);
    if (cur !== null) { mins.push(cur); maxs.push(cur); }
    if (!mins.length) return { min: null, max: null };
    return { min: Math.min(...mins), max: Math.max(...maxs) };
  }
}

// ---------------------------------------------------------------------------
// Wetterstation
// ---------------------------------------------------------------------------
// Homematic-Parameter -> Rolle; andere Stationen über device_class bzw. Konfiguration
const HC_WX_PARAMS = {
  TEMPERATURE: "temperature", HUMIDITY: "humidity", WIND_SPEED: "wind_speed",
  WIND_DIRECTION: "wind_direction", WIND_DIRECTION_RANGE: "wind_range", RAIN_COUNTER: "rain_total",
  RAINING: "raining", SUNSHINEDURATION: "sunshine", BRIGHTNESS: "brightness", LOWBAT: "battery_low",
};
const HC_WX_KEYS = Object.values(HC_WX_PARAMS);
const HC_DIRS = ["Nord", "Nordost", "Ost", "Südost", "Süd", "Südwest", "West", "Nordwest"];

class HcWeatherStationCard extends HcBaseCard {
  static getStubConfig() {
    return {};
  }

  static getConfigElement() {
    return document.createElement("hc-weather-station-card-editor");
  }

  _emptyText() {
    return "Keine Wetterstation gefunden. In der Kartenkonfiguration unter entities zuordnen (temperature, humidity, wind_speed, …).";
  }

  _discover() {
    const hass = this._hass;
    if (!hass?.states) return;
    const map = {};
    // 1) Gerät mit Regenzähler/Windmesser suchen (Homematic: Attribut "parameter")
    let device = this._config.device_id;
    if (!device && hass.entities) {
      for (const ent of Object.values(hass.entities)) {
        const p = hass.states[ent.entity_id]?.attributes?.parameter;
        if (p === "RAIN_COUNTER" || p === "WIND_SPEED") { device = ent.device_id; break; }
      }
    }
    if (device && hass.entities) {
      for (const ent of Object.values(hass.entities)) {
        if (ent.device_id !== device) continue;
        const role = HC_WX_PARAMS[hass.states[ent.entity_id]?.attributes?.parameter];
        if (role && !map[role]) map[role] = ent.entity_id;
      }
      this._deviceId = device;
    }
    // 2) Ausdrückliche Zuordnung aus der Konfiguration gewinnt
    for (const [role, id] of Object.entries(this._config.entities || {})) {
      if (HC_WX_KEYS.includes(role) && id) map[role] = id;
    }
    if (map.temperature) this._map = map;
  }

  _model() {
    const raining = this._on("raining") === true;
    const sun = this._hass.states["sun.sun"];
    const brightness = this._num("brightness");
    const night = sun ? sun.state === "below_horizon" : brightness !== null && brightness < 15;
    const sunSt = this._st("sunshine");
    const sunny = !night && !raining && sunSt && Date.now() - Date.parse(sunSt.last_changed) < 20 * 60000;
    const wind = this._num("wind_speed");
    return {
      temp: this._num("temperature"), hum: this._num("humidity"), wind, dir: this._num("wind_direction"),
      range: this._num("wind_range"), raining, night, sunny, windy: (wind ?? 0) >= 20, calm: (wind ?? 0) < 2,
      rainToday: this._sinceMidnight("rain_total"), sunToday: this._sinceMidnight("sunshine"),
      mm: this._minMaxToday("temperature"), lowbat: this._on("battery_low") === true,
    };
  }

  _dirName(deg) {
    if (deg === null) return "";
    return HC_DIRS[Math.round((((deg % 360) + 360) % 360) / 45) % 8];
  }

  _hero(m) {
    const scene = m.raining ? "rain" : m.night ? "night" : m.sunny ? "sunny" : "cloudy";
    const drops = m.raining
      ? Array.from({ length: 11 }, (_, i) => `<line class="drop" x1="${136 + i * 14}" y1="136" x2="${130 + i * 14}" y2="150" style="animation-delay:${(i % 5) * 0.18}s"/>`).join("")
      : "";
    const windLines = m.windy
      ? `<path class="gust" d="M20 140 H120 a10 10 0 1 0 -10 -10"/><path class="gust g2" d="M40 160 H180"/>` : "";
    return `
      <div class="hero wx ${scene}">
        <div class="hero__top"><div class="hero__title">${hcEsc(this._config.title || "Wetterstation")}</div>${this._pill(15 * 60000, m.lowbat)}</div>
        <svg class="scene" viewBox="0 0 400 190" role="img" aria-label="Wetter">
          ${scene === "night" || (m.night && m.raining) ? `<path class="moon" d="M318 44a20 20 0 1 0 16 33a17 17 0 0 1-16-33z"/><circle class="star" cx="250" cy="40" r="1.6"/><circle class="star" cx="280" cy="70" r="1.2"/><circle class="star" cx="360" cy="96" r="1.4"/>` : ""}
          ${scene === "sunny" ? `<g class="sunrays"><circle class="sunc" cx="300" cy="70" r="26"/></g>` : ""}
          ${scene === "cloudy" ? `<circle class="sunc dim" cx="300" cy="66" r="22"/>` : ""}
          <g class="clouds ${m.windy ? "fast" : ""}">
            ${scene !== "sunny" ? `<path class="cloud big" d="M120 96 a26 26 0 0 1 50 -12 a32 32 0 0 1 60 12 a20 20 0 0 1 0 36 h-110 a18 18 0 0 1 0 -36z"/>` : ""}
            <path class="cloud small" d="M250 120 a16 16 0 0 1 30 -8 a20 20 0 0 1 38 8 a12 12 0 0 1 0 22 h-68 a11 11 0 0 1 0 -22z"/>
          </g>
          ${drops}
          ${windLines}
          <path class="hill" d="M0 170 Q100 150 200 166 T400 160 V190 H0 Z"/>
        </svg>
      </div>`;
  }

  _compass(m) {
    const deg = m.dir ?? 0;
    const range = Math.max(0, Math.min(180, m.range ?? 0));
    // Fächer = Schwankungsbereich der Richtung
    const arc = (a) => {
      const r = 38, rad = ((a - 90) * Math.PI) / 180;
      return [50 + r * Math.cos(rad), 50 + r * Math.sin(rad)];
    };
    const [x1, y1] = arc(deg - range / 2);
    const [x2, y2] = arc(deg + range / 2);
    const fan = range > 4 ? `<path class="fan" d="M50 50 L${x1} ${y1} A38 38 0 ${range > 180 ? 1 : 0} 1 ${x2} ${y2} Z"/>` : "";
    return `<svg class="compass" viewBox="0 0 100 100" aria-hidden="true">
      <circle class="ring" cx="50" cy="50" r="44"/>
      ${["N", "O", "S", "W"].map((t, i) => {
        const [x, y] = [[50, 15], [87, 54], [50, 93], [13, 54]][i];
        return `<text x="${x}" y="${y}">${t}</text>`;
      }).join("")}
      ${m.dir !== null && !m.calm ? fan : ""}
      ${m.dir !== null && !m.calm ? `<g transform="rotate(${deg + 180} 50 50)"><path class="arrow" d="M50 18 L58 40 L50 35 L42 40 Z"/><line class="shaft" x1="50" y1="35" x2="50" y2="74"/></g>` : ""}
    </svg>`;
  }

  _render() {
    this._ensureStats(["temperature", "rain_total", "sunshine"]);
    const m = this._model();
    const calm = m.calm;
    const windTxt = calm ? "Windstill" : `Wind ${this._fmt(m.wind, 0)} km/h aus ${this._dirName(m.dir)}`;
    let title;
    if (m.raining) title = `Es regnet${m.rainToday ? ` · ${this._fmt(m.rainToday, 1)} mm heute` : ""}`;
    else if (m.sunny) title = "Sonnig";
    else if (m.night) title = "Trockene Nacht";
    else title = (m.rainToday ?? 0) > 0.2 ? "Trocken – heute schon Regen" : "Bewölkt, trocken";
    const sunH = m.sunToday === null ? null : m.sunToday / 60;
    return `
      ${this._hero(m)}
      <div class="main">
        <div class="head">${hcEsc(title)}</div>
        <div class="sub">${hcEsc(windTxt)}</div>
        <div class="big">
          <button class="soc click" data-more="temperature" aria-label="Temperatur: Verlauf anzeigen">
            <span class="bn">${this._fmt(m.temp, 1)}</span><span class="bu">°C</span><div class="bl">jetzt</div></button>
          <div class="right"><div class="hilo"><span>↑ ${this._fmt(m.mm.max, 1)}°</span><span>↓ ${this._fmt(m.mm.min, 1)}°</span></div><div class="bl">heute</div></div>
        </div>
        <div class="windrow">
          ${this._compass(m)}
          <div class="windinfo"><div class="tv">${calm ? "Windstill" : `${this._fmt(m.wind, 0)} km/h`}</div>
            <div class="tl">${calm || m.dir === null ? "keine Windrichtung" : `aus ${hcEsc(this._dirName(m.dir))} (${this._fmt(m.dir, 0)}°)${m.range ? ` · schwankt ±${this._fmt(m.range / 2, 0)}°` : ""}`}</div></div>
        </div>
        <div class="tiles">
          ${this._tile("humidity", `${this._fmt(m.hum, 0)} %`, "Luftfeuchte", "blue", "humidity")}
          ${this._tile("wind", calm ? "0 km/h" : `${this._fmt(m.wind, 0)} km/h`, "Wind", "", "wind_speed")}
          ${this._tile("drop", `${this._fmt(m.rainToday, 1)} mm`, "Regen heute", m.raining ? "blue" : "", "rain_total")}
          ${this._tile("sun", sunH === null ? "–" : `${this._fmt(sunH, 1)} h`, "Sonne heute", "amber", "sunshine")}
        </div>
      </div>
      <div class="foot">
        ${m.lowbat ? `<span class="warn">${hcIcon("alert")}Batterie der Wetterstation schwach</span>` : `<span>${hcIcon("battery")}Batterie in Ordnung</span>`}
        <span>${hcIcon("sun")}Helligkeit ${this._fmt(this._num("brightness"), 0)} · Regen gesamt ${this._fmt(this._num("rain_total"), 1)} mm</span>
      </div>`;
  }

  _styles() {
    return `
      .hero.wx.sunny { background: linear-gradient(180deg, #4f97e3 0%, #8ec1f2 55%, #cfe6fb 100%); }
      .hero.wx.cloudy { background: linear-gradient(180deg, #8a99ab 0%, #b7c3d1 55%, #dde4ec 100%); }
      .hero.wx.rain { background: linear-gradient(180deg, #5d6b7c 0%, #7f8c9b 55%, #aab5c1 100%); }
      .hero.wx.night { background: linear-gradient(180deg, #172238 0%, #2c3d5c 55%, #455877 100%); }
      .scene .cloud { fill: #f4f6f9; } .rain .scene .cloud, .cloudy .scene .cloud.big { fill: #e3e8ee; }
      .night .scene .cloud { fill: #6f7f99; opacity: .8; }
      .scene .clouds { animation: hc-drift 18s ease-in-out infinite alternate; }
      .scene .clouds.fast { animation-duration: 5s; }
      @keyframes hc-drift { from { transform: translateX(-10px); } to { transform: translateX(14px); } }
      .scene .sunc { fill: #ffd34a; filter: drop-shadow(0 0 12px rgba(255,210,60,.9)); }
      .scene .sunc.dim { fill: #f3e2a6; filter: none; opacity: .8; }
      .scene .moon { fill: #f1f3f8; } .scene .star { fill: #fff; }
      .scene .drop { stroke: #3b82d6; stroke-width: 2.4; stroke-linecap: round; animation: hc-rain .9s linear infinite; }
      @keyframes hc-rain { from { transform: translateY(-6px); opacity: 0; } 30% { opacity: 1; } to { transform: translateY(40px); opacity: 0; } }
      .scene .gust { fill: none; stroke: rgba(255,255,255,.85); stroke-width: 3; stroke-linecap: round; stroke-dasharray: 60 200; animation: hc-gust 2.2s linear infinite; }
      .scene .gust.g2 { animation-delay: .8s; }
      @keyframes hc-gust { from { stroke-dashoffset: 260; } to { stroke-dashoffset: 0; } }
      .scene .hill { fill: rgba(70,120,70,.35); } .night .scene .hill { fill: rgba(20,30,45,.6); }
      .hilo { display: flex; flex-direction: column; align-items: flex-end; font-size: 20px; font-weight: 800; line-height: 1.25; }
      .windrow { display: flex; align-items: center; gap: 16px; margin: 16px 0 4px; }
      .compass { width: 96px; height: 96px; flex: none; }
      .compass .ring { fill: var(--hc-tile); stroke: var(--hc-track); stroke-width: 2; }
      .compass text { font-size: 10px; font-weight: 700; fill: var(--hc-fg2); text-anchor: middle; dominant-baseline: middle; }
      .compass .fan { fill: color-mix(in srgb, var(--hc-blue) 22%, transparent); }
      .compass .arrow { fill: var(--hc-blue); } .compass .shaft { stroke: var(--hc-blue); stroke-width: 3; stroke-linecap: round; }
      @media (prefers-reduced-motion: reduce) { .scene .clouds, .scene .drop, .scene .gust { animation: none; } }`;
  }
}

// ---------------------------------------------------------------------------
// Synology DiskStation
// ---------------------------------------------------------------------------
// translation_key (Integration synology_dsm) -> Rolle, mit Ausweichmuster auf die entity_id
const HC_NAS_MAIN = {
  cpu: [["cpu_total_load"], /cpu.*(gesamt|total)/],
  ram: [["memory_real_usage"], /speichernutzung|memory_real_usage|memory_usage/],
  up: [["network_up"], /upload|network_up/],
  down: [["network_down"], /download|network_down/],
  temp: [["temperature"], /^sensor\.[a-z0-9_]+_(temperatur|temperature)$/],
  security: [["status"], /sicherheit|security/],
  uptime: [["uptime"], /uptime|letzter_start|betriebszeit/],
};

class HcDiskStationCard extends HcBaseCard {
  static getStubConfig() {
    return {};
  }

  static getConfigElement() {
    return document.createElement("hc-diskstation-card-editor");
  }

  _emptyText() {
    return "Keine Synology DiskStation gefunden (Integration „Synology DSM“).";
  }

  _discover() {
    const hass = this._hass;
    if (!hass?.entities) return;
    const ents = Object.values(hass.entities).filter((e) => e.platform === "synology_dsm");
    if (!ents.length) return;
    const devName = (id) => {
      const d = hass.devices?.[id];
      return d?.name_by_user || d?.name || "";
    };
    // Hauptgerät: das, über das die Platten angebunden sind; sonst das mit CPU-Wert
    let main = this._config.device_id;
    if (!main) {
      const drive = ents.find((e) => /\(Drive \d+\)|disk_/.test(devName(e.device_id) + (e.translation_key || "")));
      main = drive && hass.devices?.[drive.device_id]?.via_device_id;
      if (!main) main = ents.find((e) => e.translation_key === "cpu_total_load" || /cpu/.test(e.entity_id))?.device_id;
    }
    if (!main) return;
    const map = {};
    const mainEnts = ents.filter((e) => e.device_id === main);
    for (const [role, [keys, re]] of Object.entries(HC_NAS_MAIN)) {
      const hit = mainEnts.find((e) => keys.includes(e.translation_key)) || mainEnts.find((e) => re.test(e.entity_id));
      if (hit) map[role] = hit.entity_id;
    }
    const upd = mainEnts.find((e) => e.entity_id.startsWith("update."));
    if (upd) map.update = upd.entity_id;
    // Platten und Volumes über ihre Untergeräte
    const drives = [], volumes = [];
    for (const [id, d] of Object.entries(hass.devices || {})) {
      if (d.via_device_id !== main) continue;
      const name = d.name_by_user || d.name || "";
      const own = ents.filter((e) => e.device_id === id);
      const pick = (keys, re) => (own.find((e) => keys.includes(e.translation_key)) || own.find((e) => re.test(e.entity_id)))?.entity_id;
      const dm = name.match(/Drive (\d+)/i);
      const vm = name.match(/Volume (\d+)/i);
      if (dm || own.some((e) => e.translation_key === "disk_status")) {
        const n = dm ? parseInt(dm[1], 10) : drives.length + 1;
        drives.push({
          n, model: d.model, status: pick(["disk_status"], /_status$/),
          temp: pick(["disk_temp"], /temp/), bad: pick(["disk_exceed_bad_sector_thr"], /sektor|sector/),
          life: pick(["disk_below_remain_life_thr"], /lebensdauer|remain_life/),
        });
      } else if (vm || own.some((e) => e.translation_key === "volume_status")) {
        volumes.push({
          n: vm ? parseInt(vm[1], 10) : volumes.length + 1, status: pick(["volume_status"], /_status$/),
          pct: pick(["volume_percentage_used"], /nutzung|percentage|verwendet/),
          used: pick(["volume_size_used"], /belegt|size_used/),
          tmax: pick(["volume_disk_temp_max"], /maximal|temp_max/),
        });
      }
    }
    drives.sort((a, b) => a.n - b.n);
    volumes.sort((a, b) => a.n - b.n);
    drives.forEach((dr) => {
      for (const k of ["status", "temp", "bad", "life"]) if (dr[k]) map[`drive${dr.n}_${k}`] = dr[k];
    });
    volumes.forEach((v) => {
      for (const k of ["status", "pct", "used", "tmax"]) if (v[k]) map[`vol${v.n}_${k}`] = v[k];
    });
    this._drives = drives;
    this._volumes = volumes;
    this._deviceId = main;
    this._map = map;
  }

  _rate(key) {
    const st = this._st(key);
    const v = st ? parseFloat(st.state) : NaN;
    if (!Number.isFinite(v)) return { text: "–", bps: 0 };
    const unit = st.attributes.unit_of_measurement || "kB/s";
    const factor = { "B/s": 1, "kB/s": 1e3, "KiB/s": 1024, "MB/s": 1e6, "MiB/s": 1048576, "GB/s": 1e9, "kbit/s": 125, "Mbit/s": 125000 }[unit] ?? 1e3;
    const bps = v * factor;
    const text = bps >= 1e6 ? `${this._fmt(bps / 1e6, 1)} MB/s` : `${this._fmt(bps / 1e3, 0)} kB/s`;
    return { text, bps };
  }

  _diskState(dr) {
    const s = this._st(`drive${dr.n}_status`)?.state;
    const bad = this._on(`drive${dr.n}_bad`) === true;
    const life = this._on(`drive${dr.n}_life`) === true;
    if (s === undefined || s === "unavailable") return { cls: "off", text: "nicht erreichbar" };
    if (bad) return { cls: "bad", text: "zu viele fehlerhafte Sektoren" };
    if (life) return { cls: "warn", text: "Restlebensdauer gering" };
    if (s === "normal") return { cls: "ok", text: "in Ordnung" };
    if (s === "not_use" || s === "not_initialized") return { cls: "off", text: "nicht genutzt" };
    const de = { crashed: "defekt", failing: "fällt aus", warning: "Warnung", abnormal: "auffällig", initialized: "wird eingerichtet" };
    return { cls: s === "crashed" || s === "failing" ? "bad" : "warn", text: de[s] || s };
  }

  _security() {
    const st = this._st("security");
    if (!st || st.state !== "on") return [];
    const names = { malware: "Malware", network: "Netzwerk", securitySetting: "Sicherheitseinstellungen",
      systemCheck: "Systemprüfung", update: "Updates", userInfo: "Benutzerkonten" };
    return Object.entries(names).filter(([k]) => st.attributes[k] && st.attributes[k] !== "safe").map(([, n]) => n);
  }

  _hero(drives, up, down) {
    const n = Math.max(2, Math.min(8, drives.length || 4));
    const w = 150, x0 = 125, bayW = (w - 24) / n;
    const bays = Array.from({ length: n }, (_, i) => {
      const dr = drives[i];
      const cls = dr ? this._diskState(dr).cls : "off";
      const x = x0 + 12 + i * bayW;
      return `<rect class="bay" x="${x + 2}" y="58" width="${bayW - 4}" height="96" rx="3"/>
        <circle class="led ${cls}" cx="${x + bayW / 2}" cy="70" r="3.4"/>
        <line class="grip" x1="${x + 8}" y1="138" x2="${x + bayW - 8}" y2="138"/>`;
    }).join("");
    const flow = (on, cls, d) => `<path class="flow ${on ? "on" : ""} ${cls}" d="${d}"/>`;
    return `
      <div class="hero nas">
        <div class="hero__top"><div class="hero__title">${hcEsc(this._config.title || this._devName())}</div>${this._pill(5 * 60000)}</div>
        <svg class="scene" viewBox="0 0 400 190" role="img" aria-label="DiskStation">
          <rect class="box" x="${x0}" y="40" width="${w}" height="128" rx="10"/>
          ${bays}
          <circle class="pwr" cx="${x0 + w - 14}" cy="50" r="3"/>
          ${flow(up.bps > 5000, "up", `M${x0 + w + 6} 90 C ${x0 + w + 40} 90 330 80 370 70`)}
          ${flow(down.bps > 5000, "down", `M370 120 C 330 110 ${x0 + w + 40} 120 ${x0 + w + 6} 120`)}
          <g class="cloudicon" transform="translate(352 84) scale(1.4)"><path d="${HC_ICONS.cloud}"/></g>
          <line class="ground" x1="20" y1="169" x2="380" y2="169"/>
        </svg>
      </div>`;
  }

  _devName() {
    const d = this._hass.devices?.[this._deviceId];
    return d?.name_by_user || d?.name || "DiskStation";
  }

  _render() {
    const drives = this._drives || [];
    const vol = (this._volumes || [])[0];
    const dev = this._hass.devices?.[this._deviceId] || {};
    const up = this._rate("up"), down = this._rate("down");
    const pct = vol ? this._num(`vol${vol.n}_pct`) : null;
    const used = vol ? this._num(`vol${vol.n}_used`) : null;
    const usedUnit = vol ? this._st(`vol${vol.n}_used`)?.attributes.unit_of_measurement || "TB" : "TB";
    const free = pct && used !== null && pct > 0 ? (used / pct) * (100 - pct) : null;
    const volState = vol ? this._st(`vol${vol.n}_status`)?.state : null;
    // Statuszeile: das Wichtigste zuerst
    const badDisks = drives.map((d) => ({ d, s: this._diskState(d) })).filter((x) => x.s.cls === "bad" || x.s.cls === "warn");
    const sec = this._security();
    const updateOn = this._st("update")?.state === "on";
    let title, sub, level = "ok";
    if (badDisks.length) {
      level = badDisks.some((x) => x.s.cls === "bad") ? "bad" : "warn";
      title = `Platte ${badDisks.map((x) => x.d.n).join(", ")}: ${badDisks[0].s.text}`;
      sub = "Datensicherung prüfen";
    } else if (volState && volState !== "normal") {
      const vde = { degraded: "eingeschränkt", crashed: "defekt", attention: "Achtung", repairing: "wird repariert", expanding: "wird erweitert" };
      level = volState === "crashed" ? "bad" : "warn"; title = `Volume ${vol.n}: ${vde[volState] || volState}`; sub = "Speicher-Manager in DSM prüfen";
    } else if (updateOn) {
      level = "warn"; title = "DSM-Update verfügbar"; sub = this._st("update").attributes.latest_version || "";
    } else if (sec.length) {
      level = "warn"; title = "Sicherheitsberater: Hinweise"; sub = sec.join(" · ");
    } else {
      title = "Alles in Ordnung"; sub = [dev.model, dev.sw_version].filter(Boolean).join(" · ");
    }
    const fill = pct === null ? 0 : Math.max(0, Math.min(100, pct));
    const barCls = fill >= 90 ? "bad" : fill >= 80 ? "warn" : "ok";
    const diskRows = drives.map((dr) => {
      const s = this._diskState(dr);
      const t = this._num(`drive${dr.n}_temp`);
      return `<button class="disk click" data-more="drive${dr.n}_temp" aria-label="Platte ${dr.n}: Temperaturverlauf">
        <span class="led2 ${s.cls}"></span><span class="dn">Platte ${dr.n}</span>
        <span class="dm">${hcEsc((dr.model || "").trim())}</span>
        <span class="ds ${s.cls}">${hcEsc(s.text)}</span><span class="dt">${this._fmt(t, 0)} °C</span></button>`;
    }).join("");
    return `
      ${this._hero(drives, up, down)}
      <div class="main">
        <div class="head ${level}">${hcEsc(title)}</div>
        <div class="sub">${hcEsc(sub)}</div>
        <div class="big">
          <button class="soc click" data-more="${vol ? `vol${vol.n}_pct` : ""}" aria-label="Belegung: Verlauf anzeigen">
            <span class="bn">${this._fmt(pct, 0)}</span><span class="bu">%</span><div class="bl">belegt${vol ? ` · Volume ${vol.n}` : ""}</div></button>
          <div class="right"><span class="bn2">${free === null ? "–" : `${this._fmt(free, 1)} ${hcEsc(usedUnit)}`}</span><div class="bl">frei</div></div>
        </div>
        <div class="bar"><span class="fill ${barCls}" style="width:${fill}%"></span></div>
        <div class="barlbl"><span>${used === null ? "" : `${this._fmt(used, 2)} ${hcEsc(usedUnit)} belegt`}</span><span>${free === null || pct === null ? "" : `${this._fmt(used + free, 1)} ${hcEsc(usedUnit)} gesamt`}</span></div>
        <div class="tiles">
          ${this._tile("cpu", `${this._fmt(this._num("cpu"), 0)} %`, "CPU", "", "cpu")}
          ${this._tile("memory", `${this._fmt(this._num("ram"), 0)} %`, "Arbeitsspeicher", "", "ram")}
          ${this._tile("upload", up.text, "Upload", up.bps > 5000 ? "green" : "", "up")}
          ${this._tile("download", down.text, "Download", down.bps > 5000 ? "blue" : "", "down")}
        </div>
      </div>
      <div class="disks">${diskRows}</div>
      <div class="foot">
        <span>${hcIcon("thermo")}System ${this._fmt(this._num("temp"), 0)} °C${vol && this._num(`vol${vol.n}_tmax`) !== null ? ` · Platten max. ${this._fmt(this._num(`vol${vol.n}_tmax`), 0)} °C` : ""}</span>
        <span>${hcIcon("shield")}${sec.length ? `Sicherheitsberater: ${hcEsc(sec.join(", "))}` : "Sicherheitsberater: keine Hinweise"}</span>
      </div>`;
  }

  _styles() {
    return `
      .hero.nas { background: linear-gradient(180deg, #5f6f86 0%, #93a3b8 55%, #d6dee8 100%); }
      .scene .box { fill: #2b2f36; stroke: #1b1e23; stroke-width: 2; }
      .scene .bay { fill: #3a3f48; stroke: #4b515c; }
      .scene .grip { stroke: #5b626e; stroke-width: 2; stroke-linecap: round; }
      .scene .pwr { fill: #4aa3ff; filter: drop-shadow(0 0 4px #4aa3ff); }
      .scene .led.ok { fill: #3ddc84; filter: drop-shadow(0 0 3px #3ddc84); }
      .scene .led.warn { fill: #f0b429; filter: drop-shadow(0 0 3px #f0b429); }
      .scene .led.bad { fill: #ff5f57; filter: drop-shadow(0 0 4px #ff5f57); animation: hc-blink 1s steps(2) infinite; }
      .scene .led.off { fill: #555b66; }
      @keyframes hc-blink { 50% { opacity: .25; } }
      .scene .cloudicon path { fill: #eef3f8; }
      .scene .flow.up { --c: #3ddc84; } .scene .flow.down { --c: #4aa3ff; }
      .head.warn { color: #b7791f; } .head.bad { color: var(--hc-red); }
      .fill.ok { background: var(--hc-blue); } .fill.warn { background: var(--hc-amber); } .fill.bad { background: var(--hc-red); }
      .disks { border-top: 1px solid var(--divider-color, #e1e6ee); padding: 6px 8px; }
      .disk { display: grid; grid-template-columns: 14px auto 1fr auto auto; align-items: center; gap: 10px; width: 100%; padding: 9px 12px; border-radius: 12px; text-align: left; }
      .led2 { width: 10px; height: 10px; border-radius: 50%; background: #9aa3ad; }
      .led2.ok { background: var(--hc-green); } .led2.warn { background: var(--hc-amber); } .led2.bad { background: var(--hc-red); }
      .dn { font-weight: 700; } .dm { color: var(--hc-fg2); font-size: 13px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .ds { font-size: 14px; } .ds.ok { color: var(--hc-green); } .ds.warn { color: #b7791f; } .ds.bad { color: var(--hc-red); }
      .dt { color: var(--hc-fg2); font-size: 14px; min-width: 44px; text-align: right; }`;
  }
}

// ---------------------------------------------------------------------------
// Geschirrspüler (Integration home_connect)
// ---------------------------------------------------------------------------
const HC_DW_ROLES = {
  state: [["operation_state"], /betriebszustand|operation_state/],
  progress: [["program_progress"], /fortschritt|program_progress/],
  finish: [["program_finish_time", "finish_time"], /endzeit|finish_time/],
  door: [["door"], /_tur$|_door$/],
  salt: [["salt_nearly_empty"], /salz_fast_leer|salt_nearly_empty/],
  rinse: [["rinse_aid_nearly_empty"], /klarspuler_fast_leer|rinse_aid_nearly_empty/],
  finished: [["program_finished"], /programm_beendet|program_finished/],
  active: [["active_program"], /aktives_programm|active_program/],
  selected: [["selected_program"], /ausgewahltes_programm|selected_program/],
  stop: [["stop_program"], /programm_stoppen|stop_program/],
  remote_start: [["remote_start"], /fernstart|remote_start/],
  care: [["machine_care_reminder"], /erinnerung_zur_maschinenpflege$|machine_care_reminder/],
};
const HC_DW_STATE = {
  inactive: "Aus", ready: "Bereit", delayedstart: "Startvorwahl", run: "Läuft", pause: "Pause",
  actionrequired: "Aktion erforderlich", finished: "Fertig", error: "Störung", aborting: "Wird abgebrochen",
};
const HC_DW_PROGRAMS = {
  intensiv_70: "Intensiv 70°", auto_2: "Auto 45–65°", eco_50: "Eco 50°", pre_rinse: "Vorspülen",
  night_wash: "Nachtprogramm", kurz_60: "Kurz 60°", machine_care: "Maschinenpflege", super_60: "Super 60°",
  quick_45: "Schnell 45°", mixed_load: "Gemischte Beladung", intensiv_power: "Intensiv Power",
};

class HcDishwasherCard extends HcBaseCard {
  static getStubConfig() { return {}; }
  static getConfigElement() { return document.createElement("hc-generic-card-editor"); }
  _emptyText() { return "Kein Geschirrspüler gefunden (Integration „Home Connect“)."; }

  _discover() {
    const r = this._discoverPlatform("home_connect", HC_DW_ROLES, "state");
    if (r && r.map.state) this._map = r.map;
  }

  _program(key) {
    const st = this._st(key);
    if (!st || ["unknown", "unavailable", ""].includes(st.state)) return null;
    const short = st.state.replace(/^.*_program_/, "");
    if (HC_DW_PROGRAMS[short]) return HC_DW_PROGRAMS[short];
    try { if (this._hass.formatEntityState) return this._hass.formatEntityState(st); } catch (e) { /* */ }
    return short;
  }

  _flag(key) {
    const s = this._st(key)?.state;
    return s === "present" || s === "on";
  }

  _render() {
    const state = this._st("state")?.state;
    const running = state === "run" || state === "pause";
    const delayed = state === "delayedstart";
    const progress = this._num("progress");
    const finishSt = this._st("finish");
    const finish = finishSt && !["unknown", "unavailable"].includes(finishSt.state) ? Date.parse(finishSt.state) : null;
    const remainMin = finish ? Math.max(0, Math.round((finish - Date.now()) / 60000)) : null;
    const prog = this._program(running || delayed ? "active" : "selected") || this._program("selected");
    const doorOpen = this._st("door")?.state === "open";
    const salt = this._flag("salt"), rinse = this._flag("rinse"), care = this._flag("care");
    const done = state === "finished" || this._flag("finished");
    let title, sub, level = "";
    if (state === "error" || state === "actionrequired") { title = HC_DW_STATE[state]; sub = "Bitte am Gerät nachsehen"; level = "bad"; }
    else if (running) { title = `${state === "pause" ? "Pausiert" : "Läuft"}${finish ? ` · fertig um ${this._clock(finish)}` : ""}`; sub = prog || ""; }
    else if (delayed) { title = `Startvorwahl${finish ? ` · fertig um ${this._clock(finish)}` : ""}`; sub = prog || ""; }
    else if (done) { title = "Fertig – bitte ausräumen"; sub = prog || ""; level = "ok"; }
    else if (doorOpen) { title = "Tür offen"; sub = prog ? `Ausgewählt: ${prog}` : ""; }
    else { title = HC_DW_STATE[state] || this._stateText("state"); sub = prog ? `Ausgewählt: ${prog}` : ""; }
    const hint = [salt && "Salz nachfüllen", rinse && "Klarspüler nachfüllen", care && "Maschinenpflege fällig"].filter(Boolean);
    const remainTxt = remainMin === null ? "–" : remainMin >= 60 ? `${Math.floor(remainMin / 60)}:${String(remainMin % 60).padStart(2, "0")} h` : `${remainMin} min`;
    const canStart = state === "ready" && this._on("remote_start") === true && this._map.active && this._program("selected");
    const actions = running && this._map.stop
      ? `<button class="act stop" data-action="stop">${hcIcon("stop")}Programm stoppen</button>`
      : canStart ? `<button class="act" data-action="start">${hcIcon("play")}${hcEsc(this._program("selected"))} starten</button>` : "";
    return `
      ${this._heroDw(state, running, doorOpen, done, remainTxt, progress)}
      <div class="main">
        <div class="head ${level}">${hcEsc(title)}</div>
        <div class="sub">${hcEsc(sub)}</div>
        ${running || delayed ? `
        <div class="big">
          <button class="soc click" data-more="progress" aria-label="Fortschritt"><span class="bn">${this._fmt(progress, 0)}</span><span class="bu">%</span><div class="bl">Fortschritt</div></button>
          <div class="right"><span class="bn2">${remainTxt}</span><div class="bl">verbleibend</div></div>
        </div>
        <div class="bar"><span class="fill run" style="width:${Math.max(0, Math.min(100, progress ?? 0))}%"></span></div>` : ""}
        <div class="tiles">
          ${this._tile("play", hcEsc(prog || "–"), running ? "Programm" : "Ausgewählt", "", running ? "active" : "selected")}
          ${this._tile("door", doorOpen ? "offen" : this._st("door")?.state === "locked" ? "verriegelt" : "zu", "Tür", doorOpen ? "amber" : "", "door")}
          ${this._tile("salt", salt ? "nachfüllen" : "ok", "Salz", salt ? "amber" : "green", "salt")}
          ${this._tile("drop", rinse ? "nachfüllen" : "ok", "Klarspüler", rinse ? "amber" : "green", "rinse")}
        </div>
        ${actions ? `<div class="acts">${actions}</div>` : ""}
      </div>
      ${hint.length ? `<div class="foot"><span class="warn">${hcIcon("alert")}${hcEsc(hint.join(" · "))}</span></div>` : ""}`;
  }

  _heroDw(state, running, doorOpen, done, remainTxt, progress) {
    const bubbles = running ? Array.from({ length: 7 }, (_, i) =>
      `<circle class="bub" cx="${160 + i * 13}" cy="150" r="${3 + (i % 3)}" style="animation-delay:${i * 0.35}s"/>`).join("") : "";
    const light = running || state === "delayedstart" ? `<ellipse class="infolight ${state === "delayedstart" ? "wait" : ""}" cx="200" cy="181" rx="46" ry="4"/>` : "";
    return `
      <div class="hero dw light">
        <div class="hero__top"><div class="hero__title">${hcEsc(this._config.title || this._devName("Geschirrspüler"))}</div>${this._pill(30 * 60000, state === "error")}</div>
        <svg class="scene" viewBox="0 0 400 190" role="img" aria-label="Geschirrspüler">
          <rect class="counter" x="40" y="40" width="320" height="12" rx="3"/>
          <rect class="cab" x="60" y="52" width="70" height="124"/><rect class="cab" x="270" y="52" width="70" height="124"/>
          <line class="cabline" x1="95" y1="62" x2="95" y2="100"/><line class="cabline" x1="305" y1="62" x2="305" y2="100"/>
          ${doorOpen
            ? `<rect class="tub" x="134" y="54" width="132" height="122" rx="2"/>
               <path class="rack" d="M146 84 H254 M146 120 H254 M152 74 v10 M168 74 v10 M184 74 v10 M200 74 v10 M216 74 v10 M232 74 v10 M248 74 v10"/>
               <path class="door open" d="M134 176 L266 176 L282 186 L118 186 Z"/>`
            : `<rect class="door" x="134" y="54" width="132" height="122" rx="2"/>
               <rect class="strip" x="134" y="54" width="132" height="14"/>
               <text class="disp" x="200" y="64.5">${running || state === "delayedstart" ? hcEsc(remainTxt) : done ? "fertig" : ""}</text>
               <rect class="handle" x="170" y="74" width="60" height="4" rx="2"/>
               ${running ? `<rect class="progress" x="134" y="174" width="${1.32 * Math.max(0, Math.min(100, progress ?? 0))}" height="2"/>` : ""}`}
          ${bubbles}
          ${done && !doorOpen ? `<g class="sparkle"><path d="M300 30 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z"/><path d="M330 56 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z"/></g>` : ""}
          ${light}
          <line class="ground" x1="20" y1="177" x2="380" y2="177"/>
        </svg>
      </div>`;
  }

  _action(a) {
    if (a === "stop") this._confirmCall("Programm wirklich stoppen?", "button", "press", { entity_id: this._map.stop });
    if (a === "start") {
      const sel = this._st("selected")?.state;
      this._confirmCall(`${this._program("selected")} jetzt starten?`, "select", "select_option", { entity_id: this._map.active, option: sel });
    }
  }

  _styles() {
    return `
      .hero.dw { background: linear-gradient(180deg, #c9d3df 0%, #e4e9ef 60%, #eef1f5 100%); }
      .scene .counter { fill: #8b7a66; } .scene .cab { fill: #f4f5f7; stroke: #c6ccd5; } .scene .cabline { stroke: #aab3bf; stroke-width: 3; stroke-linecap: round; }
      .scene .door { fill: #e9ecf0; stroke: #b9c1cc; } .scene .door.open { fill: #d5dbe3; }
      .scene .strip { fill: #2b2f36; } .scene .disp { fill: #7fd0ff; font: 700 9px system-ui, sans-serif; text-anchor: middle; }
      .scene .handle { fill: #a7b0bc; } .scene .progress { fill: #2f7fe0; }
      .scene .tub { fill: #b9c3cf; } .scene .rack { stroke: #7d8896; stroke-width: 2; fill: none; }
      .scene .bub { fill: none; stroke: rgba(47,127,224,.55); stroke-width: 1.5; animation: hc-bub 2.4s ease-in infinite; }
      @keyframes hc-bub { from { transform: translateY(0); opacity: 0; } 20% { opacity: 1; } to { transform: translateY(-80px); opacity: 0; } }
      .scene .infolight { fill: #ff5a3c; opacity: .85; filter: blur(2px); } .scene .infolight.wait { fill: #4aa3ff; }
      .scene .sparkle path { fill: #f0b429; }
      .scene .ground { stroke: rgba(80,90,105,.25); }
      .head.ok { color: var(--hc-green); } .head.bad { color: var(--hc-red); }
      .fill.run { background: var(--hc-blue); }
      .acts { display: flex; gap: 10px; margin: 4px 0 14px; }
      .act { display: inline-flex; align-items: center; gap: 8px; padding: 10px 16px; border-radius: 999px; background: var(--hc-blue); color: #fff; font-weight: 600; }
      .act .ic { fill: #fff; width: 18px; height: 18px; } .act.stop { background: var(--hc-red); }
      @media (prefers-reduced-motion: reduce) { .scene .bub { animation: none; } }`;
  }
}

// ---------------------------------------------------------------------------
// Tesla Wall Connector (Integration tesla_wall_connector)
// ---------------------------------------------------------------------------
const HC_WB_ROLES = {
  status: [["status"], /_status$/],
  power: [["total_power_kw", "total_power"], /gesamtleistung|total_power/],
  session: [["session_energy_wh", "session_energy"], /sitzungsenergie|session_energy/],
  energy: [["energy_kWh", "energy_kwh", "energy"], /_energie$|_energy$/],
  connected: [["vehicle_connected"], /fahrzeug_verbunden|vehicle_connected/],
  contactor: [["contactor_closed"], /schutz_geschlossen|contactor/],
  ia: [["current_a_a", "phase_a_current"], /strom_der_phase_a|current_a/],
  ib: [["current_b_a", "phase_b_current"], /strom_der_phase_b|current_b/],
  ic: [["current_c_a", "phase_c_current"], /strom_der_phase_c|current_c/],
  handle: [["handle_temp_c", "handle_temperature"], /griff|handle/],
  grid_v: [["grid_v", "grid_voltage"], /netzspannung|grid_v/],
};
const HC_WB_STATE = {
  booting: "Startet", not_connected: "Kein Fahrzeug", connected: "Fahrzeug verbunden", ready: "Bereit",
  negotiating: "Verbindet", error: "Störung", charging_finished: "Laden beendet", waiting_car: "Wartet auf Fahrzeug",
  charging_reduced: "Lädt (reduziert)", charging: "Lädt",
};

class HcWallboxCard extends HcBaseCard {
  static getStubConfig() { return {}; }
  static getConfigElement() { return document.createElement("hc-wallbox-card-editor"); }
  _emptyText() { return "Keine Ladestation gefunden (Integration „Tesla Wall Connector“)."; }

  _discover() {
    const r = this._discoverPlatform("tesla_wall_connector", HC_WB_ROLES, "status");
    if (r && r.map.status) this._map = r.map;
  }

  // kWh heute und in diesem Monat aus dem Lebensdauerzähler (Tagesstatistik)
  _ensureEnergy() {
    const id = this._map.energy;
    if (!id || this._eLoading) return;
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    if (this._eAt && Date.now() - this._eAt < 600000) return;
    if (this._eFail && Date.now() - this._eFail < 60000) return;
    this._eLoading = true;
    this._hass.callWS({
      type: "recorder/statistics_during_period",
      start_time: new Date(monthStart.getTime() - 86400e3).toISOString(),
      statistic_ids: [id], period: "day", types: ["state"],
    }).then((res) => {
      const rows = res[id] || [];
      const t = (r) => (typeof r.start === "number" ? r.start : Date.parse(r.start));
      const today = new Date(); today.setHours(0, 0, 0, 0);
      this._eBase = {
        month: rows.filter((r) => t(r) < monthStart.getTime()).pop()?.state ?? null,
        today: rows.filter((r) => t(r) < today.getTime()).pop()?.state ?? null,
      };
      this._eAt = Date.now(); this._eLoading = false; this._last = ""; this._paint();
    }).catch(() => { this._eLoading = false; this._eFail = Date.now(); });
  }

  _kw() {
    const st = this._st("power");
    const v = st ? parseFloat(st.state) : NaN;
    if (!Number.isFinite(v)) return null;
    return (st.attributes.unit_of_measurement || "kW") === "W" ? v / 1000 : v;
  }

  _render() {
    this._ensureEnergy();
    const status = this._st("status")?.state;
    const kw = this._kw() ?? 0;
    const charging = status === "charging" || status === "charging_reduced" || (this._on("contactor") && kw > 0.2);
    const connected = this._on("connected") === true || ["connected", "ready", "negotiating", "charging", "charging_reduced", "charging_finished", "waiting_car"].includes(status);
    const session = this._num("session");
    const total = this._num("energy");
    const today = this._eBase?.today !== null && this._eBase?.today !== undefined && total !== null ? Math.max(0, total - this._eBase.today) : null;
    const month = this._eBase?.month !== null && this._eBase?.month !== undefined && total !== null ? Math.max(0, total - this._eBase.month) : null;
    const amps = ["ia", "ib", "ic"].map((k) => this._num(k));
    const phases = amps.filter((a) => (a ?? 0) > 1).length;
    let title, sub, level = "";
    if (status === "error") { title = "Störung"; sub = "Ladestation prüfen"; level = "bad"; }
    else if (charging) { title = `Lädt · ${this._fmt(kw, 1)} kW`; sub = phases ? `${phases}-phasig · ${this._fmt(Math.max(...amps.map((a) => a ?? 0)), 1)} A` : ""; }
    else if (status === "charging_finished") { title = "Laden beendet"; sub = session !== null ? `${this._fmt(session, 1)} kWh geladen` : ""; level = "ok"; }
    else if (connected) { title = "Auto verbunden"; sub = "lädt gerade nicht"; }
    else { title = "Kein Auto angeschlossen"; sub = session !== null ? `Letzter Ladevorgang: ${this._fmt(session, 1)} kWh` : ""; }
    const phaseBars = ["L1", "L2", "L3"].map((n, i) => {
      const a = amps[i];
      return `<div class="ph"><span class="pn">${n}</span><span class="pbar"><span style="width:${Math.max(0, Math.min(100, ((a ?? 0) / 16) * 100))}%"></span></span><span class="pa">${this._fmt(a, 1)} A</span></div>`;
    }).join("");
    return `
      ${this._heroWb(status, connected, charging)}
      <div class="main">
        <div class="head ${level}">${hcEsc(title)}</div>
        <div class="sub">${hcEsc(sub)}</div>
        <div class="big">
          <button class="soc click" data-more="session" aria-label="Ladevorgang"><span class="bn">${this._fmt(session, 1)}</span><span class="bu">kWh</span><div class="bl">${charging ? "dieser Ladevorgang" : "letzter Ladevorgang"}</div></button>
          <div class="right"><span class="bn2">${this._fmt(kw, 1)} kW</span><div class="bl">Leistung</div></div>
        </div>
        <div class="phases">${phaseBars}</div>
        <div class="tiles">
          ${this._tile("bolt", today === null ? "–" : `${this._fmt(today, 1)} kWh`, "Heute", "", "energy")}
          ${this._tile("chart", month === null ? "–" : `${this._fmt(month, 0)} kWh`, "Dieser Monat", "", "energy")}
          ${this._tile("ev", total === null ? "–" : `${this._fmt(total, 0)} kWh`, "Gesamt", "", "energy")}
          ${this._tile("thermo", `${this._fmt(this._num("handle"), 0)} °C`, "Griff", "", "handle")}
        </div>
      </div>
      <div class="foot"><span>${hcIcon("ev")}${hcEsc(HC_WB_STATE[status] || this._stateText("status"))} · Netz ${this._fmt(this._num("grid_v"), 0)} V</span></div>`;
  }

  _heroWb(status, connected, charging) {
    const led = status === "error" ? "bad" : charging ? "charge" : connected ? "conn" : "idle";
    return `
      <div class="hero wb light">
        <div class="hero__top"><div class="hero__title">${hcEsc(this._config.title || this._devName("Ladestation"))}</div>${this._pill(10 * 60000, status === "error")}</div>
        <svg class="scene" viewBox="0 0 400 190" role="img" aria-label="Ladestation">
          <rect class="wall" x="0" y="0" width="120" height="177"/>
          <rect class="wbox" x="44" y="62" width="40" height="64" rx="8"/>
          <circle class="ring ${led}" cx="64" cy="84" r="9"/>
          <path class="holster" d="M52 112 h24 v8 h-24z"/>
          ${(() => {
            const photo = this._carPhoto();
            const end = photo ? "168 138" : "226 131";
            const ctrl = photo ? "128 178" : "170 178";
            const cable = connected ? `
            <path class="cable" d="M64 126 C 64 170, ${ctrl}, ${end}"/>
            <path class="flow ${charging ? "on" : ""}" d="M64 126 C 64 170, ${ctrl}, ${end}" style="--c:#3ddc84"/>` : `
            <path class="cable" d="M58 126 C 50 150, 78 150, 70 126"/>`;
            const car = photo
              ? `<g class="car photo ${connected ? "" : "away"}"><ellipse class="shadow" cx="276" cy="176" rx="122" ry="4"/>
                  <image href="${hcEsc(photo)}" x="108" y="22" width="320" height="192" preserveAspectRatio="xMidYMid meet"/>
                  ${charging ? `<path class="bolt" d="M176 98 l-7 10 h6 l-3 9 9 -12 h-6 l3 -7z"/>` : ""}</g>`
              : this._car(connected, charging);
            return photo ? car + cable : cable + car;
          })()}
          <line class="ground" x1="0" y1="177" x2="400" y2="177"/>
        </svg>
      </div>`;
  }

  // Foto des eigenen Autos: car_image (image.*-Entität, Entität mit Bild oder URL),
  // sonst automatisch das Fahrzeugbild der Integration BavarianData, falls vorhanden.
  _carPhoto() {
    const cfg = this._config.car_image;
    if (cfg === false || cfg === "none") return null;
    const fromEntity = (id) => this._hass.states[id]?.attributes?.entity_picture || null;
    if (typeof cfg === "string" && cfg) return /^(https?:)?\/|^data:/.test(cfg) ? cfg : fromEntity(cfg);
    const ent = Object.values(this._hass.entities || {}).find((e) => e.platform === "bavariandata" && e.entity_id.startsWith("image."));
    return ent ? fromEntity(ent.entity_id) : null;
  }

  // Eigene, neutrale Elektro-Limousine mit Fließheck (Seitenansicht, Front rechts)
  _car(connected, charging) {
    const wheel = (cx) => {
      const spokes = [0, 72, 144, 216, 288].map((a) =>
        `<line class="spoke" x1="${cx}" y1="159" x2="${cx}" y2="148.5" transform="rotate(${a} ${cx} 159)"/>`).join("");
      return `<circle class="tire" cx="${cx}" cy="159" r="17"/><circle class="rim" cx="${cx}" cy="159" r="11.5"/>${spokes}<circle class="hubcap" cx="${cx}" cy="159" r="3"/>`;
    };
    return `
      <g class="car ${connected ? "" : "away"}">
        <defs>
          <linearGradient id="hcCarBody" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#c3ccd7"/><stop offset=".5" stop-color="#8f9aa8"/><stop offset="1" stop-color="#6b7684"/>
          </linearGradient>
          <linearGradient id="hcCarGlass" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#4a5868"/><stop offset=".55" stop-color="#2c3643"/><stop offset="1" stop-color="#3b4756"/>
          </linearGradient>
        </defs>
        <ellipse class="shadow" cx="292" cy="177" rx="112" ry="5"/>
        <circle class="well" cx="232" cy="154" r="19.5"/><circle class="well" cx="346" cy="154" r="19.5"/>
        <path class="body" d="M204 153 C197 149 196 137 202 131 L214 126 C226 122 238 113 254 105 C266 99 290 96 312 97 C326 98 338 105 350 114 C360 119 374 121 383 125 C390 129 391 141 389 150 L387 153 L366 153 A20 20 0 0 0 326 153 L252 153 A20 20 0 0 0 212 153 Z"/>
        <path class="glass" d="M242 118 C252 110 264 103 280 101 L314 100 C325 101 334 107 342 115 Z"/>
        <path class="reflect" d="M262 108 L286 102 L292 102 L268 110 Z"/>
        <line class="pillar" x1="297" y1="99" x2="297" y2="118"/>
        <path class="shoulder" d="M206 134 C260 127 330 126 386 131"/>
        <path class="cut" d="M297 118 L295 150 M342 116 L337 146 M254 120 L252 148"/>
        <rect class="handle" x="272" y="124" width="10" height="2.4" rx="1.2"/><rect class="handle" x="316" y="123" width="10" height="2.4" rx="1.2"/>
        <path class="mirror" d="M336 112 l7 -1.5 l1.5 4.5 l-7 1.5z"/>
        <path class="headlight" d="M371 123 L387 127 L386 129.5 L370 125.5 Z"/>
        <path class="taillight" d="M203 131 L217 126.5 L217 129.5 L204 134 Z"/>
        <path class="skirt" d="M252 150 L326 150 L326 153.5 L252 153.5 Z"/>
        <rect class="port ${connected ? "on" : ""}" x="222" y="127" width="9" height="6" rx="1.5"/>
        ${wheel(232)}${wheel(346)}
        ${charging ? `<path class="bolt" d="M232 104 l-7 10 h6 l-3 9 9 -12 h-6 l3 -7z"/>` : ""}
      </g>`;
  }

  _styles() {
    return `
      .hero.wb { background: linear-gradient(180deg, #d8dee6 0%, #e9edf2 70%, #c9ced6 100%); }
      .scene .wall { fill: #eef0f3; } .scene .wbox { fill: #fafbfc; stroke: #b5bcc6; stroke-width: 2; }
      .scene .ring { fill: none; stroke-width: 4; } .scene .ring.idle { stroke: #b9c0ca; } .scene .ring.conn { stroke: #3ddc84; }
      .scene .ring.charge { stroke: #3ddc84; animation: hc-pulse 1.6s ease-in-out infinite; } .scene .ring.bad { stroke: #ff5f57; }
      @keyframes hc-pulse { 50% { opacity: .35; } }
      .scene .holster { fill: #c5cbd4; }
      .scene .cable { fill: none; stroke: #3a3f48; stroke-width: 5; stroke-linecap: round; }
      .scene .car .body { fill: url(#hcCarBody); stroke: #5f6a78; stroke-width: .8; }
      .scene .car .glass { fill: url(#hcCarGlass); } .scene .car .reflect { fill: rgba(255,255,255,.18); }
      .scene .car .pillar { stroke: #7c8796; stroke-width: 4; }
      .scene .car .shoulder { fill: none; stroke: rgba(255,255,255,.45); stroke-width: 1.2; }
      .scene .car .cut { fill: none; stroke: rgba(30,40,55,.28); stroke-width: .9; }
      .scene .car .handle { fill: #5f6a78; } .scene .car .mirror { fill: #6f7a88; }
      .scene .car .headlight { fill: #eef6ff; filter: drop-shadow(0 0 2px rgba(200,230,255,.9)); }
      .scene .car .taillight { fill: #d63b3b; } .scene .car .skirt { fill: rgba(20,25,32,.35); }
      .scene .car .port { fill: #4b5563; } .scene .car .port.on { fill: #2b2f36; }
      .scene .car .tire { fill: #1d2127; } .scene .car .rim { fill: #c9cfd7; stroke: #8d96a2; stroke-width: 1.2; }
      .scene .car .spoke { stroke: #7d8693; stroke-width: 2.6; stroke-linecap: round; } .scene .car .hubcap { fill: #5b636f; }
      .scene .car .shadow { fill: rgba(0,0,0,.18); } .scene .car .well { fill: #2a2f37; }
      .scene .car.away { opacity: .3; } .scene .car .bolt { fill: #3ddc84; }
      .scene .car.photo.away { opacity: .45; filter: grayscale(.6); }
      .scene .ground { stroke: #9aa3ad; }
      .head.ok { color: var(--hc-green); } .head.bad { color: var(--hc-red); }
      .phases { display: grid; gap: 8px; margin: 8px 0 4px; }
      .ph { display: grid; grid-template-columns: 26px 1fr 64px; align-items: center; gap: 10px; font-size: 14px; }
      .pn { color: var(--hc-fg2); font-weight: 700; } .pa { text-align: right; color: var(--hc-fg2); }
      .pbar { height: 10px; border-radius: 999px; background: var(--hc-track); overflow: hidden; }
      .pbar span { display: block; height: 100%; background: var(--hc-green); border-radius: 999px; }`;
  }
}

// ---------------------------------------------------------------------------
// Drucker (Integration ipp)
// ---------------------------------------------------------------------------
const HC_INK = [
  ["black", /black|schwarz|\bk\b/, "#2b2b2b", "Schwarz"], ["cyan", /cyan/, "#00a3d9", "Cyan"],
  ["magenta", /magenta/, "#d6338a", "Magenta"], ["yellow", /yellow|gelb/, "#f2c200", "Gelb"],
];

class HcPrinterCard extends HcBaseCard {
  static getStubConfig() { return {}; }
  static getConfigElement() { return document.createElement("hc-generic-card-editor"); }
  _emptyText() { return "Kein Drucker gefunden (Integration „Internet Printing Protocol (IPP)“)."; }

  _discover() {
    const hass = this._hass;
    if (!hass?.entities) return;
    const ents = Object.values(hass.entities).filter((e) => e.platform === "ipp");
    if (!ents.length) return;
    const isMain = (e) => {
      const a = hass.states[e.entity_id]?.attributes || {};
      return e.translation_key === "printer" || (a.options && a.options.includes("printing"));
    };
    const main = this._config.device_id ? ents.find((e) => e.device_id === this._config.device_id && isMain(e)) : ents.find(isMain);
    if (!main) return;
    this._deviceId = main.device_id;
    const map = { printer: main.entity_id };
    const inks = [];
    for (const e of ents.filter((x) => x.device_id === main.device_id && x.entity_id !== main.entity_id)) {
      const st = hass.states[e.entity_id];
      if (!st || st.attributes.marker_type === undefined) {
        if (/uptime|betriebszeit/.test(e.entity_id) || e.translation_key === "uptime") map.uptime = e.entity_id;
        continue;
      }
      const name = `${e.entity_id} ${st.attributes.friendly_name || ""}`.toLowerCase();
      const def = HC_INK.find(([, re]) => re.test(name));
      const key = `ink_${inks.length}`;
      map[key] = e.entity_id;
      inks.push({ key, color: def ? def[2] : "#8a94a3", label: def ? def[3] : (st.attributes.friendly_name || "Tinte"), order: def ? HC_INK.indexOf(def) : 9 });
    }
    inks.sort((a, b) => a.order - b.order);
    this._inks = inks;
    this._map = map;
  }

  _render() {
    const st = this._st("printer");
    const state = st?.state;
    const printing = state === "printing";
    const inks = (this._inks || []).map((ink) => {
      const s = this._st(ink.key);
      const v = this._num(ink.key);
      const low = s?.attributes.marker_low_level ?? 15;
      return { ...ink, v, low, isLow: v !== null && v <= low + 5, empty: v !== null && v <= low };
    });
    const lowest = inks.filter((i) => i.v !== null).sort((a, b) => a.v - b.v)[0];
    const lows = inks.filter((i) => i.isLow);
    let title, sub = "", level = "";
    if (state === "stopped") { title = "Gestoppt"; sub = st.attributes.state_message || st.attributes.state_reason || "Drucker prüfen"; level = "bad"; }
    else if (printing) { title = "Druckt …"; sub = st.attributes.state_message || ""; }
    else if (state === "unavailable") { title = "Nicht erreichbar"; sub = "ausgeschaltet oder im Ruhezustand"; }
    else if (lows.length) { title = `${lows.map((i) => i.label).join(", ")} bald nachfüllen`; level = lows.some((i) => i.empty) ? "bad" : "warn"; sub = "Tinte wird knapp"; }
    else { title = "Bereit"; sub = st?.attributes.info || ""; }
    const rows = inks.map((i) => `
      <button class="ink click" data-more="${i.key}" aria-label="${hcEsc(i.label)}: Verlauf">
        <span class="swatch" style="background:${i.color}"></span><span class="il">${hcEsc(i.label)}</span>
        <span class="ibar"><span style="width:${Math.max(0, Math.min(100, i.v ?? 0))}%;background:${i.color}"></span><span class="lowmark" style="left:${i.low}%"></span></span>
        <span class="iv ${i.isLow ? "low" : ""}">${this._fmt(i.v, 0)} %</span></button>`).join("");
    return `
      ${this._heroPr(state, inks)}
      <div class="main">
        <div class="head ${level}">${hcEsc(title)}</div>
        <div class="sub">${hcEsc(sub)}</div>
        ${lowest ? `<div class="big"><button class="soc click" data-more="${lowest.key}" aria-label="Füllstand"><span class="bn">${this._fmt(lowest.v, 0)}</span><span class="bu">%</span><div class="bl">niedrigster Tank · ${hcEsc(lowest.label)}</div></button></div>` : ""}
        <div class="inks">${rows}</div>
      </div>
      <div class="foot"><span>${hcIcon("printer")}${hcEsc(st?.attributes.info || "Drucker")}${st?.attributes.location ? ` · ${hcEsc(st.attributes.location)}` : ""}</span></div>`;
  }

  _heroPr(state, inks) {
    const printing = state === "printing";
    const tanks = inks.slice(0, 4).map((i, n) => {
      const x = 236 + n * 15, h = 26 * Math.max(0, Math.min(100, i.v ?? 0)) / 100;
      return `<rect class="tank" x="${x}" y="104" width="11" height="30" rx="2"/><rect x="${x + 1.5}" y="${132.5 - h}" width="8" height="${h}" rx="1" fill="${i.color}"/>`;
    }).join("");
    return `
      <div class="hero pr light">
        <div class="hero__top"><div class="hero__title">${hcEsc(this._config.title || this._devName("Drucker"))}</div>${this._pill(60 * 60000, state === "stopped")}</div>
        <svg class="scene" viewBox="0 0 400 190" role="img" aria-label="Drucker">
          <rect class="table" x="70" y="140" width="270" height="9" rx="2"/><path class="legs" d="M90 149 V174 M320 149 V174"/>
          <path class="paperin" d="M150 70 L156 40 L244 40 L250 70 Z"/>
          <rect class="body" x="120" y="66" width="190" height="74" rx="12"/>
          <rect class="lid" x="120" y="66" width="190" height="16" rx="8"/>
          <rect class="slot" x="146" y="128" width="108" height="6" rx="3"/>
          ${printing ? `<g class="sheet"><rect x="152" y="132" width="96" height="30" rx="1"/><path d="M162 142 h60 M162 148 h70 M162 154 h44"/></g>` : ""}
          <rect class="panel" x="134" y="92" width="34" height="18" rx="3"/>
          <circle class="led ${state === "stopped" ? "bad" : state === "unavailable" ? "off" : "ok"}" cx="176" cy="101" r="2.6"/>
          ${tanks}
          <line class="ground" x1="20" y1="174" x2="380" y2="174"/>
        </svg>
      </div>`;
  }

  _styles() {
    return `
      .hero.pr { background: linear-gradient(180deg, #cdd6e1 0%, #e6ebf1 70%, #eef1f5 100%); }
      .scene .table { fill: #b59b7f; } .scene .legs { stroke: #9c8268; stroke-width: 5; stroke-linecap: round; } .scene .paperin { fill: #ffffff; stroke: #c9d0d9; }
      .scene .body { fill: #f7f8fa; stroke: #b4bcc7; stroke-width: 2; } .scene .lid { fill: #e3e7ec; }
      .scene .slot { fill: #3a3f48; } .scene .panel { fill: #2b2f36; }
      .scene .tank { fill: rgba(255,255,255,.7); stroke: #9aa3ad; }
      .scene .sheet rect { fill: #fff; stroke: #c9d0d9; } .scene .sheet path { stroke: #9aa3ad; stroke-width: 2; stroke-linecap: round; }
      .scene .sheet { animation: hc-print 2.4s ease-in-out infinite; }
      @keyframes hc-print { from { transform: translateY(-26px); opacity: 0; } 30% { opacity: 1; } to { transform: translateY(4px); } }
      .scene .led.ok { fill: #3ddc84; } .scene .led.bad { fill: #ff5f57; } .scene .led.off { fill: #6b7380; }
      .scene .ground { stroke: rgba(80,90,105,.25); }
      .head.warn { color: #b7791f; } .head.bad { color: var(--hc-red); }
      .inks { display: grid; gap: 4px; margin: 10px 0 12px; }
      .ink { display: grid; grid-template-columns: 14px 82px 1fr 52px; align-items: center; gap: 10px; padding: 8px 6px; border-radius: 10px; text-align: left; }
      .swatch { width: 12px; height: 12px; border-radius: 50%; } .il { font-weight: 600; }
      .ibar { position: relative; height: 12px; border-radius: 999px; background: var(--hc-track); overflow: hidden; }
      .ibar > span:first-child { display: block; height: 100%; border-radius: 999px; }
      .lowmark { position: absolute; top: 0; bottom: 0; width: 2px; background: var(--hc-fg2); opacity: .6; }
      .iv { text-align: right; font-weight: 700; } .iv.low { color: var(--hc-red); }
      @media (prefers-reduced-motion: reduce) { .scene .sheet { animation: none; } }`;
  }
}

// ---------------------------------------------------------------------------
// FRITZ!Box (Integration fritz, „AVM FRITZ!Box Tools“)
// ---------------------------------------------------------------------------
const HC_FB_ROLES = {
  down: [["kb_s_received"], /(?<!link)_download_durchsatz$|kb_s_received/],
  up: [["kb_s_sent"], /(?<!link)_upload_durchsatz$|kb_s_sent/],
  link_down: [["link_kb_s_received"], /link_download_durchsatz|link_kb_s_received/],
  link_up: [["link_kb_s_sent"], /link_upload_durchsatz|link_kb_s_sent/],
  max_down: [["max_kb_s_received"], /maximaler_download|max_kb_s_received/],
  max_up: [["max_kb_s_sent"], /maximaler_upload|max_kb_s_sent/],
  gb_down: [["gb_received"], /gb_empfangen|gb_received/],
  gb_up: [["gb_sent"], /gb_gesendet|gb_sent/],
  online: [["is_connected"], /^binary_sensor\..*_verbindung$|is_connected/],
  ip: [["external_ip"], /externe_ip$|external_ip$/],
  since: [["connection_uptime"], /verbindungsverfugbarkeit|connection_uptime/],
  boot: [["device_uptime"], /letzter_neustart|device_uptime/],
  cpu_temp: [["cpu_temperature"], /cpu_temperatur|cpu_temperature/],
  att: [["link_attenuation_received"], /download_leistungsdampfung|attenuation_received/],
  snr: [["link_noise_margin_received"], /rauschabstand_zum_link_download|noise_margin_received/],
  update: [[], /^update\./],
};
// Datenrate in bit/s
const HC_RATE = { "bit/s": 1, "kbit/s": 1e3, "Mbit/s": 1e6, "Gbit/s": 1e9, "B/s": 8, "kB/s": 8e3, "KiB/s": 8192, "MB/s": 8e6, "MiB/s": 8388608 };

class HcFritzBoxCard extends HcBaseCard {
  static getStubConfig() { return {}; }
  static getConfigElement() { return document.createElement("hc-generic-card-editor"); }
  _emptyText() { return "Keine FRITZ!Box gefunden (Integration „AVM FRITZ!Box Tools“)."; }

  _discover() {
    const r = this._discoverPlatform("fritz", HC_FB_ROLES, "down");
    if (!r || !r.map.down) return;
    const map = r.map;
    // WLAN-Schalter des Routers (Haupt-WLAN je Band, Gast-WLAN), QR-Code des Gast-WLANs
    const wifi = [];
    for (const e of r.own) {
      const name = this._hass.states[e.entity_id]?.attributes.friendly_name || e.entity_id;
      if (e.entity_id.startsWith("switch.") && /wi_fi|wifi|wlan/i.test(`${e.entity_id} ${e.translation_key || ""}`)) {
        const key = `wifi_${wifi.length}`;
        map[key] = e.entity_id;
        wifi.push({ key, guest: /gast|guest/i.test(`${e.entity_id} ${name}`), name });
      } else if (e.entity_id.startsWith("image.")) {
        map.qr = e.entity_id;
      }
    }
    const dev = this._hass.devices?.[r.own[0]?.device_id];
    const prefix = (dev?.name_by_user || dev?.name || "").trim();
    for (const w of wifi) {
      let label = prefix && w.name.startsWith(prefix) ? w.name.slice(prefix.length).trim() : w.name;
      w.label = label.replace(/^WLAN-?/, "").trim() || (w.guest ? "Gast" : "WLAN");
    }
    wifi.sort((a, b) => a.guest - b.guest || a.label.localeCompare(b.label));
    this._wifi = wifi;
    this._map = map;
  }

  _bits(key) {
    const st = this._st(key);
    const v = st ? parseFloat(st.state) : NaN;
    if (!Number.isFinite(v)) return null;
    return v * (HC_RATE[st.attributes.unit_of_measurement] ?? 1e3);
  }

  _mbit(bits, digits) {
    if (bits === null) return "–";
    const m = bits / 1e6;
    return `${this._fmt(m, digits ?? (m < 10 ? 1 : 0))} Mbit/s`;
  }

  _dur(ms) {
    const min = Math.max(0, Math.round(ms / 60000));
    if (min < 60) return `${min} min`;
    const h = Math.floor(min / 60);
    if (h < 48) return `${h} h ${min % 60} min`;
    const d = Math.floor(h / 24);
    return `${d} Tage${h % 24 ? ` ${h % 24} h` : ""}`;
  }

  _time(key) {
    const t = Date.parse(this._st(key)?.state || "");
    return Number.isFinite(t) ? t : null;
  }

  _clients() {
    let wlan = 0, lan = 0;
    for (const e of Object.values(this._hass.entities || {})) {
      if (e.platform !== "fritz" || !e.entity_id.startsWith("device_tracker.")) continue;
      const st = this._hass.states[e.entity_id];
      if (!st || st.state !== "home") continue;
      if (/lan/i.test(st.attributes.connection_type || "") && !/wlan/i.test(st.attributes.connection_type)) lan++; else wlan++;
    }
    return { wlan, lan, all: wlan + lan };
  }

  _render() {
    this._ensureStats(["gb_down", "gb_up"]);
    const online = this._on("online");
    const down = this._bits("down"), up = this._bits("up");
    const maxDown = this._bits("max_down") ?? this._bits("link_down");
    const maxUp = this._bits("max_up") ?? this._bits("link_up");
    const upd = this._st("update");
    const since = this._time("since"), boot = this._time("boot");
    const ip = this._st("ip")?.state;
    const temp = this._num("cpu_temp");
    let title, sub, level = "ok";
    if (online === false) {
      level = "bad"; title = "Keine Internetverbindung";
      const lc = Date.parse(this._st("online").last_changed);
      sub = Number.isFinite(lc) ? `seit ${this._clock(lc)} Uhr (${this._dur(Date.now() - lc)})` : "";
    } else if (upd?.state === "on") {
      level = "warn"; title = `${upd.attributes.title || "Firmware"}-Update verfügbar`;
      sub = `${upd.attributes.installed_version || "?"} → ${upd.attributes.latest_version || "?"}`;
    } else {
      title = "Online";
      sub = [since ? `verbunden seit ${this._dur(Date.now() - since)}` : "", ip && ip !== "unavailable" ? `IP ${ip}` : ""].filter(Boolean).join(" · ");
    }
    const load = down !== null && maxDown ? Math.max(0, Math.min(100, (down / maxDown) * 100)) : 0;
    const loadCls = load >= 90 ? "bad" : load >= 70 ? "warn" : "ok";
    const gbD = this._sinceMidnight("gb_down"), gbU = this._sinceMidnight("gb_up");
    const gb = (v, key) => v === null ? `${this._fmt(this._num(key), 0)} GB` : v < 1 ? `${this._fmt(v * 1000, 0)} MB` : `${this._fmt(v, 1)} GB`;
    const cl = this._clients();
    const wifi = (this._wifi || []).map((w) => {
      const on = this._on(w.key);
      const qr = w.guest && this._map.qr;
      return `<div class="wrow">
        <span class="wic ${on ? "on" : ""}">${hcIcon("wifi")}</span>
        <span class="wl">${hcEsc(w.guest ? "Gäste-WLAN" : `WLAN ${w.label.replace(/^Haupt\s*/i, "")}`)}</span>
        ${qr ? `<button class="qrb click" data-more="qr" aria-label="QR-Code des Gäste-WLANs anzeigen">${hcIcon("qrcode")}</button>` : "<span></span>"}
        <button class="sw ${on ? "on" : ""}" data-action="wifi:${w.key}" role="switch" aria-checked="${on ? "true" : "false"}" aria-label="${hcEsc(w.label)} ${on ? "ausschalten" : "einschalten"}"><span></span></button>
      </div>`;
    }).join("");
    const att = this._num("att"), snr = this._num("snr");
    const ver = upd?.attributes.installed_version || this._hass.devices?.[this._deviceId]?.sw_version;
    return `
      ${this._heroFb(online, down, up, (this._wifi || []).filter((w) => this._on(w.key)))}
      <div class="main">
        <div class="head ${level}">${hcEsc(title)}</div>
        <div class="sub">${hcEsc(sub)}</div>
        <div class="big">
          <button class="soc click" data-more="down" aria-label="Download: Verlauf anzeigen">
            <span class="bn">${down === null ? "–" : this._fmt(down / 1e6, down < 1e7 ? 1 : 0)}</span><span class="bu">Mbit/s</span><div class="bl">${hcIcon("download", "sm blue")}Download</div></button>
          <button class="right soc click" data-more="up" aria-label="Upload: Verlauf anzeigen">
            <span class="bn2">${this._mbit(up)}</span><div class="bl">${hcIcon("upload", "sm green")}Upload</div></button>
        </div>
        <div class="bar"><span class="fill ${loadCls}" style="width:${load}%"></span></div>
        <div class="barlbl"><span>${maxDown ? `${this._fmt(load, 0)} % ausgelastet` : ""}</span><span>${maxDown ? `Anschluss ${this._fmt(maxDown / 1e6, 0)} / ${this._fmt((maxUp ?? 0) / 1e6, 0)} Mbit/s` : ""}</span></div>
        <div class="tiles">
          ${this._tile("download", gb(gbD, "gb_down"), "Heute empfangen", "", "gb_down")}
          ${this._tile("upload", gb(gbU, "gb_up"), "Heute gesendet", "", "gb_up")}
          ${this._tile("lan", `${cl.all} Geräte`, cl.all ? `${cl.wlan} WLAN · ${cl.lan} LAN` : "im Netz")}
          ${this._tile("thermo", `${this._fmt(temp, 0)} °C`, "CPU-Temperatur", temp !== null && temp >= 95 ? "amber" : "", "cpu_temp")}
        </div>
        ${wifi ? `<div class="wifi">${wifi}</div>` : ""}
      </div>
      <div class="foot">
        <span>${hcIcon("router")}${hcEsc([ver ? `${upd?.attributes.title || "Firmware"} ${ver}` : "", boot ? `Neustart vor ${this._dur(Date.now() - boot)}` : ""].filter(Boolean).join(" · "))}</span>
        ${att !== null || snr !== null ? `<span>${hcIcon("chart")}Leitung: Dämpfung ${this._fmt(att, 0)} dB · Rauschabstand ${this._fmt(snr, 0)} dB</span>` : ""}
      </div>`;
  }

  _heroFb(online, down, up, wifiOn) {
    const off = online === false;
    const dOn = !off && down !== null && down > 2e5, uOn = !off && up !== null && up > 2e5;
    const led = (x, cls) => `<circle class="led ${cls}" cx="${x}" cy="137" r="3"/>`;
    const guestOn = wifiOn.some((w) => w.guest), mainOn = wifiOn.some((w) => !w.guest);
    const waves = mainOn || guestOn ? `<g class="waves ${guestOn && !mainOn ? "guest" : ""}">
        <path d="M168 92 a 26 26 0 0 1 44 0"/><path d="M158 82 a 40 40 0 0 1 64 0"/><path d="M148 72 a 54 54 0 0 1 84 0"/></g>` : "";
    return `
      <div class="hero fb">
        <div class="hero__top"><div class="hero__title">${hcEsc(this._config.title || this._devName("Router"))}</div>${this._pill(5 * 60000, off)}</div>
        <svg class="scene" viewBox="0 0 400 190" role="img" aria-label="Router">
          ${waves}
          <rect class="body" x="110" y="112" width="160" height="40" rx="12"/>
          <rect class="top" x="110" y="112" width="160" height="10" rx="5"/>
          ${led(132, "ok")}${led(146, off ? "bad" : "ok")}${led(160, mainOn ? "ok" : "off")}${led(174, guestOn ? "ok" : "off")}
          <path class="feet" d="M130 152 v6 M250 152 v6"/>
          <path class="flow ${dOn ? "on" : ""} down" d="M334 98 C 324 118 302 126 276 126"/>
          <path class="flow ${uOn ? "on" : ""} up" d="M276 140 C 316 140 346 128 354 98"/>
          ${off ? `<path class="cut" d="M318 108 l12 12 M330 108 l-12 12"/>` : ""}
          <g class="cloudicon ${off ? "off" : ""}" transform="translate(326 60) scale(1.6)"><path d="${HC_ICONS.cloud}"/></g>
          <line class="ground" x1="20" y1="158" x2="380" y2="158"/>
        </svg>
      </div>`;
  }

  _action(a) {
    if (!a.startsWith("wifi:")) return;
    const key = a.slice(5);
    const w = (this._wifi || []).find((x) => x.key === key);
    const id = this._map[key];
    if (!w || !id) return;
    const on = this._on(key);
    if (on && !w.guest) {
      this._confirmCall(`WLAN ${w.label} ausschalten? Alle Geräte in diesem WLAN verlieren die Verbindung – auch dieses Gerät, falls es darüber verbunden ist.`, "switch", "turn_off", { entity_id: id });
      return;
    }
    this._hass.callService("switch", on ? "turn_off" : "turn_on", { entity_id: id }).catch((err) => {
      this.dispatchEvent(new CustomEvent("hass-notification", { detail: { message: err?.message || String(err) }, bubbles: true, composed: true }));
    });
  }

  _styles() {
    return `
      .hero.fb { background: linear-gradient(180deg, #3d5a80 0%, #7d97b8 55%, #cfd9e5 100%); }
      .scene .body { fill: #f4f6f9; stroke: #c3cbd6; stroke-width: 2; } .scene .top { fill: #dfe4ea; }
      .scene .feet { stroke: #8f9aa8; stroke-width: 5; stroke-linecap: round; }
      .scene .led.ok { fill: #3ddc84; filter: drop-shadow(0 0 3px #3ddc84); }
      .scene .led.bad { fill: #ff5f57; filter: drop-shadow(0 0 4px #ff5f57); animation: hc-blink 1s steps(2) infinite; }
      .scene .led.off { fill: #aab3bf; }
      @keyframes hc-blink { 50% { opacity: .25; } }
      .scene .waves path { fill: none; stroke: rgba(255,255,255,.85); stroke-width: 4; stroke-linecap: round; animation: hc-wave 2.4s ease-in-out infinite; }
      .scene .waves path:nth-child(2) { animation-delay: .3s; } .scene .waves path:nth-child(3) { animation-delay: .6s; }
      .scene .waves.guest path { stroke: rgba(255,214,120,.9); }
      @keyframes hc-wave { 0%, 100% { opacity: .35; } 50% { opacity: 1; } }
      .scene .cloudicon path { fill: #eef3f8; } .scene .cloudicon.off path { fill: #9aa6b5; }
      .scene .flow.up { --c: #3ddc84; } .scene .flow.down { --c: #8fd0ff; }
      .scene .cut { stroke: #ff5f57; stroke-width: 4; stroke-linecap: round; }
      .head.ok { color: var(--hc-green); } .head.warn { color: #b7791f; } .head.bad { color: var(--hc-red); }
      .fill.ok { background: var(--hc-blue); } .fill.warn { background: var(--hc-amber); } .fill.bad { background: var(--hc-red); }
      .big .right { text-align: right; } .big .right.soc { margin: -2px -6px -2px 0; }
      .bl { display: flex; align-items: center; gap: 6px; } .right .bl { justify-content: flex-end; }
      .ic.sm { width: 18px; height: 18px; }
      .tiles { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); } .tile > div { min-width: 0; }
      .wifi { display: grid; gap: 2px; margin: 0 0 12px; }
      .wrow { display: grid; grid-template-columns: 28px 1fr 40px 52px; align-items: center; gap: 10px; padding: 8px 4px; }
      .wic .ic { fill: #9aa3ad; } .wic.on .ic { fill: var(--hc-blue); }
      .wl { font-weight: 600; }
      .qrb { display: grid; place-items: center; width: 36px; height: 36px; border-radius: 10px; }
      .qrb .ic { fill: var(--hc-fg2); width: 22px; height: 22px; }
      .sw { position: relative; width: 48px; height: 28px; border-radius: 999px; background: var(--hc-track); transition: background .2s; }
      .sw span { position: absolute; top: 3px; left: 3px; width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.3); transition: transform .2s; }
      .sw.on { background: var(--hc-blue); } .sw.on span { transform: translateX(20px); }
      .sw:focus-visible { outline: 2px solid var(--hc-blue); outline-offset: 2px; }
      @media (prefers-reduced-motion: reduce) { .scene .waves path, .scene .led.bad { animation: none; } }`;
  }
}

// ---------------------------------------------------------------------------
// Lüftungsanlage (Modus über input_select, Zeitpläne über schedule-Helfer)
// ---------------------------------------------------------------------------
const HC_VENT_RE = /l(u|ue|ü)ftung|l(u|ue|ü)fter|vent/i;
const HC_VENT_COLORS = { aus: "#9aa3ad", off: "#9aa3ad", niedrig: "#62b3ea", low: "#62b3ea", normal: "#2f7fe0",
  mittel: "#2f7fe0", hoch: "#7a5af5", high: "#7a5af5", party: "#e8833a", stoss: "#e8833a", "stoßlüftung": "#e8833a", boost: "#e8833a" };
const HC_VENT_PALETTE = ["#9aa3ad", "#62b3ea", "#2f7fe0", "#7a5af5", "#e8833a", "#d6338a"];
const HC_DAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

class HcVentilationCard extends HcBaseCard {
  static getStubConfig() { return {}; }
  static getConfigElement() { return document.createElement("hc-ventilation-card-editor"); }
  _emptyText() { return "Keine Lüftung gefunden. Im YAML-Editor entity: input_select.… angeben."; }

  _discover() {
    const hass = this._hass, cfg = this._config;
    const name = (id) => hass.states[id]?.attributes.friendly_name || id;
    let mode = cfg.entity;
    if (!mode) {
      const ids = Object.keys(hass.states).filter((id) => HC_VENT_RE.test(`${id} ${name(id)}`));
      mode = ids.find((id) => id.startsWith("input_select."))
        || ids.find((id) => id.startsWith("select.") && (hass.states[id].attributes.options || []).length <= 6);
    }
    const st = mode && hass.states[mode];
    if (!st) return;
    const options = st.attributes.options || [];
    const map = { mode };
    // Zeitpläne: schedule-Helfer, deren Name einen Modus enthält ("Lüftungsplan Normal")
    const schedules = {};
    if (cfg.schedules) Object.assign(schedules, cfg.schedules);
    else {
      for (const id of Object.keys(hass.states)) {
        if (!id.startsWith("schedule.") || !HC_VENT_RE.test(`${id} ${name(id)}`)) continue;
        const n = name(id).toLowerCase();
        const opt = options.find((o) => new RegExp(`(^|\\s|_)${o.toLowerCase()}($|\\s|_)`).test(n));
        if (opt && !schedules[opt]) schedules[opt] = id;
      }
    }
    Object.entries(schedules).forEach(([opt, id]) => { map[`plan_${options.indexOf(opt)}`] = id; });
    // Relais je Stufe (in Reihenfolge der Modi), um zu prüfen, ob die Anlage umgeschaltet hat
    let stages = cfg.stages;
    if (!stages) {
      const sw = Object.keys(hass.states).filter((id) => id.startsWith("switch.") && HC_VENT_RE.test(id) && /\d$/.test(id))
        .sort((a, b) => parseInt(a.match(/(\d+)$/)[1], 10) - parseInt(b.match(/(\d+)$/)[1], 10));
      if (sw.length === options.length) stages = sw;
    }
    (stages || []).forEach((id, i) => { map[`stage_${i}`] = id; });
    const bat = cfg.battery || Object.keys(hass.states).find((id) => id.startsWith("binary_sensor.") && HC_VENT_RE.test(id)
      && hass.states[id].attributes.device_class === "battery");
    if (bat) map.battery = bat;
    this._schedules = schedules;
    this._options = options;
    this._map = map;
    this._loadPlans();
  }

  // Zeitfenster der Pläne (schedule/list, nur für Administratoren). Ohne: nur nächster Wechsel aus next_event.
  _loadPlans() {
    if (this._plansLoading || (this._plansAt && Date.now() - this._plansAt < 3600e3)) return;
    if (!Object.keys(this._schedules).length) return;
    this._plansLoading = true;
    this._hass.callWS({ type: "schedule/list" }).then((items) => {
      const plans = {};
      for (const [opt, id] of Object.entries(this._schedules)) {
        const obj = id.split(".")[1];
        const fn = this._hass.states[id]?.attributes.friendly_name;
        const it = items.find((x) => x.id === obj) || items.find((x) => x.name === fn);
        if (it) plans[opt] = it;
      }
      this._plans = plans;
      this._plansAt = Date.now(); this._plansLoading = false; this._last = ""; this._paint();
    }).catch(() => { this._plansLoading = false; this._plansAt = Date.now(); });
  }

  _color(opt) {
    const i = this._options.indexOf(opt);
    return HC_VENT_COLORS[(opt || "").toLowerCase()] || HC_VENT_PALETTE[i] || "#8a94a3";
  }

  _level(opt) {
    const i = this._options.indexOf(opt);
    if (i < 0) return 0;
    return /^(aus|off)$/i.test(this._options[0]) ? i : i + 1;
  }

  // Schaltpunkte (Beginn eines Planfensters) für einen Tag: [{min, opt}]
  _events(date) {
    const day = HC_DAYS[date.getDay()];
    const ev = [];
    for (const [opt, p] of Object.entries(this._plans || {})) {
      for (const w of p[day] || []) {
        const [h, m] = w.from.split(":").map(Number);
        ev.push({ min: h * 60 + m, opt });
      }
    }
    return ev.sort((a, b) => a.min - b.min);
  }

  // Modus nach Plan über einen Tag: Segmente [{from, to, opt}] (Minuten); der Modus gilt bis zum nächsten Schaltpunkt
  _timeline(date) {
    let cur = null;
    for (let back = 1; back <= 7 && cur === null; back++) {
      const d = new Date(date); d.setDate(d.getDate() - back);
      const ev = this._events(d);
      if (ev.length) cur = ev[ev.length - 1].opt;
    }
    const segs = [];
    let start = 0;
    for (const e of this._events(date)) {
      if (e.opt === cur) continue;
      if (e.min > start) segs.push({ from: start, to: e.min, opt: cur });
      start = e.min; cur = e.opt;
    }
    segs.push({ from: start, to: 1440, opt: cur });
    return segs.filter((s) => s.to > s.from);
  }

  // Nächster Wechsel auf einen anderen Modus als den aktuellen
  _next(current) {
    const now = new Date();
    if (this._plans) {
      for (let d = 0; d < 8; d++) {
        const day = new Date(now); day.setDate(now.getDate() + d); day.setHours(0, 0, 0, 0);
        for (const e of this._events(day)) {
          const t = day.getTime() + e.min * 60000;
          if (t > now.getTime() && e.opt !== current) return { t, opt: e.opt };
        }
      }
      return null;
    }
    // Rückfall: nächstes Einschalten eines Plans aus next_event
    let best = null;
    for (const [opt, id] of Object.entries(this._schedules || {})) {
      const st = this._hass.states[id];
      const t = Date.parse(st?.attributes.next_event || "");
      if (!st || st.state === "on" || !Number.isFinite(t) || opt === current) continue;
      if (!best || t < best.t) best = { t, opt };
    }
    return best;
  }

  _when(t) {
    const d = new Date(t), today = new Date();
    const tomorrow = new Date(); tomorrow.setDate(today.getDate() + 1);
    const time = this._clock(t);
    if (d.toDateString() === today.toDateString()) return `${time} Uhr`;
    if (d.toDateString() === tomorrow.toDateString()) return `morgen ${time} Uhr`;
    return `${d.toLocaleDateString(this._lang, { weekday: "short" })} ${time} Uhr`;
  }

  _render() {
    const st = this._st("mode");
    const opts = this._options;
    const cur = st?.state;
    const unavailable = !st || !opts.includes(cur);
    // Plan: welcher Modus gilt laut Zeitplan gerade?
    let planned = null;
    if (this._plans) {
      const now = new Date(), min = now.getHours() * 60 + now.getMinutes();
      planned = this._timeline(now).find((s) => min >= s.from && min < s.to)?.opt ?? null;
    } else {
      planned = Object.entries(this._schedules || {}).find(([, id]) => this._hass.states[id]?.state === "on")?.[0] ?? null;
    }
    const auto = planned !== null && planned === cur;
    const next = cur ? this._next(cur) : null;
    // Relais prüfen: genau die Stufe des Modus sollte an sein
    const idx = opts.indexOf(cur);
    const stageIds = opts.map((_, i) => this._map[`stage_${i}`]).filter(Boolean);
    let relayOk = null, relayOn = [];
    if (stageIds.length === opts.length) {
      relayOn = opts.map((_, i) => this._on(`stage_${i}`));
      relayOk = relayOn.every((on, i) => on === (i === idx));
    }
    const changedAgo = st ? Date.now() - Date.parse(st.last_changed) : 0;
    const relayBad = relayOk === false && changedAgo > 120000;
    const lowBat = this._on("battery") === true;
    let sub;
    if (unavailable) sub = "nicht erreichbar";
    else if (relayBad) sub = "Relais passt nicht zum Modus – Aktor prüfen";
    else if (auto) sub = `nach Plan${next ? ` · ab ${this._when(next.t)}: ${next.opt}` : ""}`;
    else sub = `manuell${planned ? ` (Plan: ${planned})` : ""}${next ? ` · ab ${this._when(next.t)}: ${next.opt}` : ""}`;
    const level = unavailable || relayBad ? "bad" : "";
    const buttons = opts.map((o) => {
      const lv = this._level(o), maxLv = this._level(opts[opts.length - 1]);
      const bars = Array.from({ length: maxLv }, (_, i) => `<i class="${i < lv ? "on" : ""}" style="height:${6 + i * 4}px"></i>`).join("");
      return `<button class="mode ${o === cur ? "sel" : ""}" data-action="mode:${hcEsc(o)}" style="--mc:${this._color(o)}" aria-pressed="${o === cur}">
        <span class="bars">${bars || '<i class="x"></i>'}</span><span>${hcEsc(o)}</span></button>`;
    }).join("");
    const now = new Date();
    const tl = this._plans ? this._timeline(now) : null;
    const nowPct = ((now.getHours() * 60 + now.getMinutes()) / 1440) * 100;
    const segs = tl ? tl.map((s) => `<span style="left:${(s.from / 14.4).toFixed(2)}%;width:${((s.to - s.from) / 14.4).toFixed(2)}%;background:${s.opt ? this._color(s.opt) : "transparent"}" title="${hcEsc(`${s.opt || "–"} ${String(Math.floor(s.from / 60)).padStart(2, "0")}:${String(s.from % 60).padStart(2, "0")}`)}"></span>`).join("") : "";
    const legend = tl ? [...new Set(tl.map((s) => s.opt).filter(Boolean))].sort((a, b) => opts.indexOf(a) - opts.indexOf(b))
      .map((o) => `<span><i style="background:${this._color(o)}"></i>${hcEsc(o)}</span>`).join("") : "";
    const tomorrow = new Date(); tomorrow.setDate(now.getDate() + 1);
    const tl2 = this._plans ? this._timeline(tomorrow) : null;
    const segs2 = tl2 ? tl2.map((s) => `<span style="left:${(s.from / 14.4).toFixed(2)}%;width:${((s.to - s.from) / 14.4).toFixed(2)}%;background:${s.opt ? this._color(s.opt) : "transparent"}"></span>`).join("") : "";
    const since = st && Number.isFinite(Date.parse(st.last_changed)) ? Date.parse(st.last_changed) : null;
    return `
      ${this._heroVent(cur, unavailable)}
      <div class="main">
        <div class="head ${level}" style="${level ? "" : `color:${this._color(cur)}`}">${hcEsc(unavailable ? "Lüftung" : cur)}</div>
        <div class="sub">${hcEsc(sub)}</div>
        <div class="modes">${buttons}</div>
        ${tl ? `
        <div class="tlh"><span>Heute</span><span>${hcEsc(now.toLocaleDateString(this._lang, { weekday: "long" }))}</span></div>
        <div class="tline">${segs}<b style="left:${nowPct}%"></b></div>
        <div class="tlh sm"><span>Morgen</span></div>
        <div class="tline sm">${segs2}</div>
        <div class="ticks"><span>0</span><span>6</span><span>12</span><span>18</span><span>24 Uhr</span></div>
        <div class="legend">${legend}</div>` : ""}
        <div class="tiles">
          ${this._tile("clock", since ? this._clock(since) + " Uhr" : "–", `${cur || "Modus"} seit`, "", "mode")}
          ${this._tile("fan", next ? this._when(next.t).replace(" Uhr", "") : "–", next ? `dann ${next.opt}` : "kein Planwechsel")}
        </div>
      </div>
      ${lowBat ? `<div class="foot"><span class="warn">${hcIcon("battery")}Batterie des Aktors schwach</span></div>` : ""}`;
  }

  _heroVent(cur, unavailable) {
    const lv = unavailable ? 0 : this._level(cur);
    const dur = lv ? (2.4 / lv).toFixed(2) : 0;
    const on = lv > 0;
    const flow = (cls, d) => `<path class="flow ${on ? "on" : ""} ${cls}" d="${d}" style="animation-duration:${on ? (3.3 / lv).toFixed(2) : 1}s"/>`;
    return `
      <div class="hero vent light">
        <div class="hero__top"><div class="hero__title">${hcEsc(this._config.title || "Lüftung")}</div>${this._pill(24 * 3600e3, unavailable)}</div>
        <svg class="scene" viewBox="0 0 400 190" role="img" aria-label="Lüftungsanlage">
          <path class="house" d="M70 177 V92 L200 34 L330 92 V177 Z"/>
          <line class="floor" x1="70" y1="132" x2="330" y2="132"/>
          <rect class="win" x="96" y="100" width="34" height="22" rx="3"/><rect class="win" x="270" y="100" width="34" height="22" rx="3"/>
          <rect class="win" x="96" y="144" width="34" height="22" rx="3"/><rect class="win" x="270" y="144" width="34" height="22" rx="3"/>
          <rect class="unit" x="168" y="140" width="64" height="34" rx="6"/>
          <g class="rotor ${on ? "spin" : ""}" style="animation-duration:${dur}s">
            <circle cx="200" cy="157" r="12" class="ring"/>
            <path d="M200 157 q-2 -11 6 -10 q2 6 -6 10 M200 157 q11 -2 10 6 q-6 2 -10 -6 M200 157 q2 11 -6 10 q-2 -6 6 -10 M200 157 q-11 2 -10 -6 q6 -2 10 6"/>
          </g>
          ${flow("fresh", "M20 160 H168")}
          ${flow("exhaust", "M232 160 H380")}
          ${flow("supply", "M186 140 V112 H150")}
          ${flow("extract", "M250 112 H214 V140")}
          <line class="ground" x1="10" y1="177" x2="390" y2="177"/>
        </svg>
      </div>`;
  }

  _action(a) {
    if (!a.startsWith("mode:")) return;
    const opt = a.slice(5);
    const id = this._map.mode;
    const domain = id.split(".")[0];
    this._hass.callService(domain, "select_option", { entity_id: id, option: opt }).catch((err) => {
      this.dispatchEvent(new CustomEvent("hass-notification", { detail: { message: err?.message || String(err) }, bubbles: true, composed: true }));
    });
  }

  _styles() {
    return `
      .hero.vent { background: linear-gradient(180deg, #cfe0ee 0%, #e6eef5 65%, #eef2f6 100%); }
      .scene .house { fill: #f7f8fa; stroke: #b8c2ce; stroke-width: 2.5; stroke-linejoin: round; }
      .scene .floor { stroke: #d3dae3; stroke-width: 2; }
      .scene .win { fill: #dbe8f4; stroke: #b8c2ce; }
      .scene .unit { fill: #e3e8ee; stroke: #9aa6b4; stroke-width: 2; }
      .scene .rotor { transform-origin: 200px 157px; } .scene .rotor .ring { fill: #f7f8fa; stroke: #9aa6b4; }
      .scene .rotor path { fill: #6b7787; }
      .scene .rotor.spin { animation: hc-spin linear infinite; }
      @keyframes hc-spin { to { transform: rotate(360deg); } }
      .scene .flow.fresh { --c: #4aa3ff; } .scene .flow.supply { --c: #4aa3ff; }
      .scene .flow.exhaust { --c: #e8833a; } .scene .flow.extract { --c: #e8833a; }
      .scene .ground { stroke: rgba(80,90,105,.25); }
      .head.bad { color: var(--hc-red); }
      .modes { display: grid; grid-template-columns: repeat(auto-fit, minmax(0, 1fr)); gap: 8px; margin: 16px 0 6px; }
      .mode { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 12px 4px 10px; border-radius: 14px; background: var(--hc-tile); font-weight: 600; transition: background .15s, color .15s; }
      .mode:hover { background: color-mix(in srgb, var(--mc) 16%, transparent); }
      .mode.sel { background: var(--mc); color: #fff; }
      .bars { display: flex; align-items: flex-end; gap: 3px; height: 18px; }
      .bars i { display: block; width: 6px; border-radius: 2px; background: color-mix(in srgb, var(--hc-fg) 22%, transparent); }
      .bars i.on { background: var(--mc); } .mode.sel .bars i { background: rgba(255,255,255,.45); } .mode.sel .bars i.on { background: #fff; }
      .bars i.x { width: 14px; height: 3px; margin-bottom: 7px; }
      .tlh { display: flex; justify-content: space-between; color: var(--hc-fg2); font-size: 14px; margin: 14px 0 6px; }
      .tlh.sm { margin-top: 8px; font-size: 13px; }
      .tline { position: relative; height: 18px; border-radius: 6px; background: var(--hc-track); overflow: hidden; }
      .tline.sm { height: 10px; opacity: .75; }
      .tline span { position: absolute; top: 0; bottom: 0; }
      .tline b { position: absolute; top: -2px; bottom: -2px; width: 3px; margin-left: -1.5px; background: var(--hc-fg); border-radius: 2px; }
      .ticks { display: flex; justify-content: space-between; color: var(--hc-fg2); font-size: 12px; margin-top: 4px; }
      .legend { display: flex; flex-wrap: wrap; gap: 6px 14px; color: var(--hc-fg2); font-size: 13px; margin-top: 8px; }
      .legend span { display: inline-flex; align-items: center; gap: 6px; } .legend i { width: 10px; height: 10px; border-radius: 3px; }
      @media (prefers-reduced-motion: reduce) { .scene .rotor.spin { animation: none; } }`;
  }
}

// ---------------------------------------------------------------------------
// Müllabfuhr (Integration waste_collection_schedule)
// ---------------------------------------------------------------------------
const HC_BINS = [
  [/rest|haus/i, "#4b5260", "Restmüll"], [/bio|grün|kompost/i, "#8a5a2b", "Biomüll"],
  [/gelb|wertstoff|verpack|plastik/i, "#f0c419", "Gelbe Tonne"], [/papier|pappe|blau/i, "#2f7fe0", "Papier"],
  [/glas/i, "#2fa864", "Glas"], [/schad|sonder/i, "#d9534f", "Schadstoffe"], [/sperr/i, "#7a5af5", "Sperrmüll"],
];
const HC_DAY = 86400e3;

class HcWasteCard extends HcBaseCard {
  static getStubConfig() { return {}; }
  static getConfigElement() { return document.createElement("hc-generic-card-editor"); }
  _emptyText() { return "Keine Abfuhrtermine gefunden (Integration „Waste Collection Schedule“)."; }

  _discover() {
    const hass = this._hass;
    let ids = this._config.entities;
    if (!ids) {
      ids = Object.values(hass.entities || {}).filter((e) => e.platform === "waste_collection_schedule" && e.entity_id.startsWith("sensor."))
        .map((e) => e.entity_id);
    }
    if (!ids || !ids.length) return;
    const map = {};
    ids.forEach((id, i) => { map[`s${i}`] = id; });
    this._map = map;
  }

  _bin(type) {
    const d = HC_BINS.find(([re]) => re.test(type));
    return { type, color: d ? d[1] : "#8a94a3", order: d ? HC_BINS.indexOf(d) : 9 };
  }

  // Termine aus den Sensoren: Attribute "JJJJ-MM-TT": "Typ, Typ" (Darstellung „upcoming“), sonst Tage bis zur Abholung
  _collections() {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const seen = new Set(), out = [];
    const push = (date, type) => {
      const t = type.trim(); if (!t) return;
      const key = `${date.getTime()}|${t}`; if (seen.has(key)) return;
      seen.add(key); out.push({ date, type: t, days: Math.round((date - today) / HC_DAY) });
    };
    for (const id of Object.values(this._map)) {
      const st = this._hass.states[id];
      if (!st) continue;
      const dateKeys = Object.keys(st.attributes).filter((k) => /^\d{4}-\d{2}-\d{2}$/.test(k));
      if (dateKeys.length) {
        for (const k of dateKeys) {
          const [y, m, d] = k.split("-").map(Number);
          const date = new Date(y, m - 1, d);
          if (date < today) continue;
          String(st.attributes[k]).split(",").forEach((t) => push(date, t));
        }
      } else {
        const n = parseInt(st.state, 10);
        if (!Number.isFinite(n)) continue;
        const name = (st.attributes.friendly_name || id).replace(/^Waste Collection Schedule\s*/i, "");
        push(new Date(today.getTime() + n * HC_DAY), name);
      }
    }
    return out.sort((a, b) => a.date - b.date || this._bin(a.type).order - this._bin(b.type).order);
  }

  _rel(days) {
    return days === 0 ? "heute" : days === 1 ? "morgen" : days === 2 ? "übermorgen" : `in ${days} Tagen`;
  }

  _date(d, long = false) {
    return d.toLocaleDateString(this._lang, long ? { weekday: "long", day: "numeric", month: "long" } : { weekday: "short", day: "2-digit", month: "2-digit" });
  }

  _render() {
    const all = this._collections();
    const next = all[0];
    const nextDay = next ? all.filter((c) => c.days === next.days) : [];
    // je Tonne der nächste Termin
    const perBin = [];
    for (const c of all) if (!perBin.some((p) => p.type === c.type)) perBin.push(c);
    perBin.sort((a, b) => a.date - b.date || this._bin(a.type).order - this._bin(b.type).order);
    const binsForHero = [...perBin].sort((a, b) => this._bin(a.type).order - this._bin(b.type).order).slice(0, 5);
    let title = "Keine Termine", sub = "", level = "";
    if (next) {
      const names = nextDay.map((c) => c.type).join(" + ");
      if (next.days === 0) { title = `Heute: ${names}`; sub = "Tonne steht hoffentlich draußen"; level = "now"; }
      else if (next.days === 1) { title = `Morgen: ${names}`; sub = "heute Abend rausstellen"; level = "soon"; }
      else { title = `${this._date(next.date, true).split(",")[0]}: ${names}`; sub = `${this._rel(next.days)} · ${this._date(next.date)}`; }
    }
    const rows = perBin.map((c) => {
      const b = this._bin(c.type);
      const badge = c.days <= 1 ? (c.days === 0 ? "now" : "soon") : "";
      return `<div class="wrow2"><span class="bdot" style="background:${b.color}"></span><span class="wn">${hcEsc(c.type)}</span>
        <span class="wd">${hcEsc(this._date(c.date))}</span><span class="wr ${badge}">${hcEsc(this._rel(c.days))}</span></div>`;
    }).join("");
    // zwei Wochen ab Montag dieser Woche
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const monday = new Date(today); monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));
    const cells = Array.from({ length: 14 }, (_, i) => {
      const d = new Date(monday); d.setDate(monday.getDate() + i);
      const items = all.filter((c) => c.date.getTime() === d.getTime());
      const past = d < today;
      return `<div class="cd ${d.getTime() === today.getTime() ? "today" : ""} ${past ? "past" : ""}">
        <span class="cn">${d.getDate()}</span><span class="cdots">${items.map((c) => `<i style="background:${this._bin(c.type).color}" title="${hcEsc(c.type)}"></i>`).join("")}</span></div>`;
    }).join("");
    const heads = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"].map((d) => `<span>${d}</span>`).join("");
    return `
      ${this._heroWaste(binsForHero, nextDay)}
      <div class="main">
        <div class="head ${level}">${hcEsc(title)}</div>
        <div class="sub">${hcEsc(sub)}</div>
        <div class="wlist">${rows}</div>
        <div class="cal"><div class="chead">${heads}</div><div class="cgrid">${cells}</div></div>
      </div>`;
  }

  _heroWaste(bins, nextDay) {
    const n = Math.max(1, bins.length);
    const gap = 300 / n;
    const due = new Set(this._collections().filter((c) => c.days <= 1).map((c) => c.type));
    const soon = new Set(nextDay.map((c) => c.type));
    const g = bins.map((c, i) => {
      const b = this._bin(c.type);
      const cx = 50 + gap * i + gap / 2;
      const out = due.has(c.type);
      const dx = cx - 30, dy = out ? 92 : 70;
      const s = out ? 1.08 : 0.92;
      return `<g class="bin ${soon.has(c.type) ? "next" : ""} ${out ? "out" : ""}" transform="translate(${dx} ${dy}) scale(${s})">
        <ellipse class="bshadow" cx="30" cy="${out ? 86 : 84}" rx="30" ry="4"/>
        <path class="body" d="M6 16 H54 L49 80 H11 Z" fill="${b.color}"/>
        <path class="rib" d="M14 26 L17 72 M30 26 V72 M46 26 L43 72"/>
        <rect class="lid" x="2" y="8" width="56" height="9" rx="3" fill="${b.color}"/>
        <rect class="handle" x="22" y="3" width="16" height="6" rx="3"/>
        <circle class="wheel" cx="14" cy="80" r="6"/><circle class="wheel" cx="46" cy="80" r="6"/>
      </g>`;
    }).join("");
    return `
      <div class="hero waste light">
        <div class="hero__top"><div class="hero__title">${hcEsc(this._config.title || "Müllabfuhr")}</div></div>
        <svg class="scene" viewBox="0 0 400 190" role="img" aria-label="Mülltonnen">
          <rect class="fence" x="0" y="60" width="400" height="100"/>
          <path class="fencelines" d="${Array.from({ length: 21 }, (_, i) => `M${i * 20} 60 V160`).join(" ")}"/>
          <rect class="curb" x="0" y="160" width="400" height="12"/>
          <rect class="street" x="0" y="172" width="400" height="18"/>
          ${g}
        </svg>
      </div>`;
  }

  _styles() {
    return `
      .hero.waste { background: linear-gradient(180deg, #d4e3ef 0%, #e8eff5 100%); }
      .scene .fence { fill: #c9b79f; } .scene .fencelines { stroke: #b29f86; stroke-width: 2; }
      .scene .curb { fill: #b8c0ca; } .scene .street { fill: #8c95a1; }
      .scene .bin { opacity: .55; transition: transform .4s; } .scene .bin.next { opacity: .9; } .scene .bin.out { opacity: 1; }
      .scene .bshadow { fill: rgba(30,40,55,.18); }
      .scene .body, .scene .lid { stroke: rgba(0,0,0,.25); stroke-width: 1.5; }
      .scene .rib { stroke: rgba(0,0,0,.18); stroke-width: 2; stroke-linecap: round; fill: none; }
      .scene .handle { fill: #2b2f36; } .scene .wheel { fill: #2b2f36; stroke: #6b7380; stroke-width: 2; }
      .scene .bin.out .lid { animation: hc-lid 2.6s ease-in-out infinite; transform-origin: 2px 12px; transform-box: view-box; }
      @keyframes hc-lid { 0%, 70%, 100% { transform: rotate(0); } 80% { transform: rotate(-8deg); } 90% { transform: rotate(0); } }
      .head.soon { color: #b7791f; } .head.now { color: var(--hc-green); }
      .wlist { display: grid; gap: 2px; margin: 14px 0 12px; }
      .wrow2 { display: grid; grid-template-columns: 14px 1fr auto 96px; align-items: center; gap: 12px; padding: 9px 4px; border-bottom: 1px solid var(--divider-color, #e1e6ee); }
      .wrow2:last-child { border-bottom: 0; }
      .bdot { width: 14px; height: 14px; border-radius: 4px; }
      .wn { font-weight: 600; } .wd { color: var(--hc-fg2); font-variant-numeric: tabular-nums; }
      .wr { text-align: right; color: var(--hc-fg2); font-size: 14px; }
      .wr.soon { color: #b7791f; font-weight: 700; } .wr.now { color: var(--hc-green); font-weight: 700; }
      .cal { margin: 4px 0 16px; }
      .chead, .cgrid { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 4px; }
      .chead span { text-align: center; color: var(--hc-fg2); font-size: 12px; padding-bottom: 4px; }
      .cd { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 6px 0 7px; border-radius: 10px; background: var(--hc-tile); min-height: 40px; box-sizing: border-box; }
      .cd.past { opacity: .4; } .cd.today { outline: 2px solid var(--hc-blue); outline-offset: -2px; }
      .cn { font-size: 14px; font-weight: 600; }
      .cdots { display: flex; gap: 3px; } .cdots i { width: 8px; height: 8px; border-radius: 50%; }
      @media (prefers-reduced-motion: reduce) { .scene .bin.out .lid { animation: none; } }`;
  }
}

// ---------------------------------------------------------------------------
// Wecker (input_datetime + input_boolean, Wochentage als input_boolean)
// ---------------------------------------------------------------------------
const HC_AL_RE = /wecker|alarm|wake/i;
const HC_WD = [["Mo", "montag", "monday"], ["Di", "dienstag", "tuesday"], ["Mi", "mittwoch", "wednesday"],
  ["Do", "donnerstag", "thursday"], ["Fr", "freitag", "friday"], ["Sa", "samstag", "saturday"], ["So", "sonntag", "sunday"]];

class HcAlarmCard extends HcBaseCard {
  static getStubConfig() { return {}; }
  static getConfigElement() { return document.createElement("hc-alarm-card-editor"); }
  _emptyText() { return "Kein Wecker gefunden. Im YAML-Editor entity: input_datetime.… angeben."; }

  _discover() {
    const hass = this._hass, cfg = this._config;
    const ids = Object.keys(hass.states);
    const time = cfg.entity || ids.find((id) => id.startsWith("input_datetime.") && HC_AL_RE.test(id) && hass.states[id].attributes.has_time);
    if (!time) return;
    const map = { time };
    const active = cfg.active || ids.find((id) => id.startsWith("input_boolean.") && HC_AL_RE.test(id) && /aktiv|active|enabled|_an$|_on$/.test(id));
    if (active) map.active = active;
    const days = cfg.days || HC_WD.map(([, de, en]) => ids.find((id) => id.startsWith("input_boolean.") && HC_AL_RE.test(id)
      && (id.endsWith(`_${de}`) || id.endsWith(`_${en}`))));
    days.forEach((id, i) => { if (id) map[`d${i}`] = id; });
    if (cfg.light) map.light = cfg.light;
    const auto = cfg.automation || ids.find((id) => id.startsWith("automation.") && HC_AL_RE.test(id));
    if (auto) map.auto = auto;
    this._map = map;
  }

  _hm() {
    const st = this._st("time");
    const a = st?.attributes || {};
    if (Number.isFinite(a.hour)) return [a.hour, a.minute || 0];
    const m = (st?.state || "").match(/(\d{1,2}):(\d{2})/);
    return m ? [parseInt(m[1], 10), parseInt(m[2], 10)] : null;
  }

  _dayOn(i) {
    if (!this._map[`d${i}`]) return true; // ohne Wochentags-Schalter: jeden Tag
    return this._on(`d${i}`) === true;
  }

  _next() {
    const hm = this._hm();
    if (!hm || this._on("active") === false) return null;
    const now = new Date();
    for (let d = 0; d < 8; d++) {
      const t = new Date(now); t.setDate(now.getDate() + d); t.setHours(hm[0], hm[1], 0, 0);
      if (t > now && this._dayOn((t.getDay() + 6) % 7)) return t;
    }
    return null;
  }

  _in(ms) {
    const min = Math.round(ms / 60000);
    if (min < 60) return `in ${min} min`;
    const h = Math.floor(min / 60);
    if (h < 24) return `in ${h} h ${min % 60} min`;
    return `in ${Math.floor(h / 24)} T ${h % 24} h`;
  }

  _render() {
    const hm = this._hm();
    const active = this._on("active");
    const next = this._next();
    const anyDay = HC_WD.some((_, i) => this._dayOn(i));
    const pad = (n) => String(n).padStart(2, "0");
    let sub;
    if (active === false) sub = "Wecker aus";
    else if (!anyDay) sub = "kein Wochentag gewählt";
    else if (next) {
      const today = new Date(), tm = new Date(); tm.setDate(today.getDate() + 1);
      const day = next.toDateString() === today.toDateString() ? "heute" : next.toDateString() === tm.toDateString() ? "morgen"
        : next.toLocaleDateString(this._lang, { weekday: "long" });
      sub = `nächster Wecker ${day} · ${this._in(next - Date.now())}`;
    } else sub = "";
    const hasDays = HC_WD.some((_, i) => this._map[`d${i}`]);
    const chips = hasDays ? HC_WD.map(([s], i) => `<button class="day ${this._dayOn(i) ? "on" : ""} ${i > 4 ? "we" : ""}" data-action="day:${i}" aria-pressed="${this._dayOn(i)}">${s}</button>`).join("") : "";
    const light = this._st("light");
    const last = this._st("auto")?.attributes.last_triggered;
    const lastT = last ? Date.parse(last) : NaN;
    return `
      ${this._heroAlarm(active !== false && !!next, light?.state === "on")}
      <div class="main">
        <div class="alrow">
          <button class="atm" data-action="minus" aria-label="5 Minuten früher">−</button>
          <button class="atime click ${active === false ? "off" : ""}" data-more="time" aria-label="Weckzeit einstellen">${hm ? `${pad(hm[0])}<span>:</span>${pad(hm[1])}` : "–"}</button>
          <button class="atm" data-action="plus" aria-label="5 Minuten später">+</button>
          ${this._map.active ? `<button class="sw big ${active ? "on" : ""}" data-action="active" role="switch" aria-checked="${active ? "true" : "false"}" aria-label="Wecker ${active ? "ausschalten" : "einschalten"}"><span></span></button>` : ""}
        </div>
        <div class="sub center">${hcEsc(sub)}</div>
        ${hasDays ? `<div class="days">${chips}</div>
        <div class="presets"><button data-action="preset:work">Mo–Fr</button><button data-action="preset:all">täglich</button><button data-action="preset:weekend">Sa + So</button></div>` : ""}
        <div class="tiles">
          ${light ? this._tile("bulb", light.state === "on" ? "an" : "aus", light.attributes.friendly_name || "Licht", light.state === "on" ? "amber" : "", "light") : ""}
          ${this._map.auto ? this._tile("clock", Number.isFinite(lastT) ? `${new Date(lastT).toLocaleDateString(this._lang, { weekday: "short" })} ${this._clock(lastT)}` : "–", "zuletzt geweckt", "", "auto") : ""}
        </div>
      </div>`;
  }

  _heroAlarm(armed, lightOn) {
    const night = this._hass.states["sun.sun"]?.state !== "above_horizon";
    const stars = night ? [[262, 52], [296, 40], [318, 70], [280, 82], [334, 48]].map(([x, y]) => `<circle class="star" cx="${x}" cy="${y}" r="1.6"/>`).join("") : "";
    return `
      <div class="hero alarm ${night ? "" : "light"} ${lightOn ? "lit" : ""}">
        <div class="hero__top"><div class="hero__title">${hcEsc(this._config.title || "Wecker")}</div></div>
        <svg class="scene" viewBox="0 0 400 190" role="img" aria-label="Schlafzimmer">
          <rect class="wall" x="0" y="0" width="400" height="177"/>
          <rect class="window" x="248" y="28" width="104" height="72" rx="4"/>
          ${stars}
          ${night ? `<path class="moon" d="M318 44 a12 12 0 1 0 12 16 a10 10 0 1 1 -12 -16z"/>` : `<circle class="sunw" cx="318" cy="56" r="11"/>`}
          <path class="frame" d="M300 28 V100 M248 64 H352"/>
          ${lightOn ? `<ellipse class="glow" cx="86" cy="96" rx="70" ry="56"/>` : ""}
          <path class="shade" d="M72 82 L100 82 L94 66 L78 66 Z"/>
          <path class="lampstand" d="M86 82 V118 M76 120 H96"/>
          <rect class="nightstand" x="60" y="120" width="52" height="40" rx="4"/>
          <rect class="clock" x="98" y="104" width="18" height="16" rx="3"/>
          <circle class="cdot ${armed ? "on" : ""}" cx="107" cy="112" r="2.4"/>
          <rect class="headboard" x="126" y="88" width="14" height="72" rx="4"/>
          <rect class="mattress" x="138" y="122" width="200" height="22" rx="8"/>
          <path class="blanket" d="M190 118 h146 a6 6 0 0 1 6 6 v14 h-152 z"/>
          <ellipse class="pillow" cx="164" cy="118" rx="20" ry="8"/>
          <rect class="legs" x="140" y="144" width="196" height="6" rx="2"/>
          ${armed && !lightOn ? `<text class="zz" x="178" y="100">z</text><text class="zz z2" x="190" y="88">z</text>` : ""}
          <line class="ground" x1="0" y1="177" x2="400" y2="177"/>
        </svg>
      </div>`;
  }

  _action(a) {
    const call = (d, s, data) => this._hass.callService(d, s, data).catch((err) => {
      this.dispatchEvent(new CustomEvent("hass-notification", { detail: { message: err?.message || String(err) }, bubbles: true, composed: true }));
    });
    if (a === "plus" || a === "minus") {
      const hm = this._hm(); if (!hm) return;
      let m = hm[0] * 60 + hm[1] + (a === "plus" ? 5 : -5);
      m = ((Math.round(m / 5) * 5) % 1440 + 1440) % 1440;
      const t = `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}:00`;
      call("input_datetime", "set_datetime", { entity_id: this._map.time, time: t });
    } else if (a === "active") {
      call("input_boolean", "toggle", { entity_id: this._map.active });
    } else if (a.startsWith("day:")) {
      const id = this._map[`d${a.slice(4)}`]; if (id) call("input_boolean", "toggle", { entity_id: id });
    } else if (a.startsWith("preset:")) {
      const want = { work: [1, 1, 1, 1, 1, 0, 0], all: [1, 1, 1, 1, 1, 1, 1], weekend: [0, 0, 0, 0, 0, 1, 1] }[a.slice(7)];
      const on = [], off = [];
      want.forEach((w, i) => { const id = this._map[`d${i}`]; if (id) (w ? on : off).push(id); });
      if (on.length) call("input_boolean", "turn_on", { entity_id: on });
      if (off.length) call("input_boolean", "turn_off", { entity_id: off });
    }
  }

  _styles() {
    return `
      .hero.alarm { background: linear-gradient(180deg, #1f2a44 0%, #34416a 100%); }
      .hero.alarm.light { background: linear-gradient(180deg, #e9e1d6 0%, #f2ede6 100%); }
      .scene .wall { fill: transparent; }
      .scene .window { fill: #0f1830; stroke: #8892a8; stroke-width: 3; } .hero.light .scene .window { fill: #bfe0f7; stroke: #b9aa96; }
      .scene .frame { stroke: #8892a8; stroke-width: 3; } .hero.light .scene .frame { stroke: #b9aa96; }
      .scene .star { fill: #fff; opacity: .85; } .scene .moon { fill: #f5e7b5; } .scene .sunw { fill: #f6c445; }
      .scene .glow { fill: rgba(255,200,110,.38); filter: blur(10px); }
      .scene .shade { fill: #d9cbb4; } .hero.lit .scene .shade { fill: #ffd98a; }
      .scene .lampstand { stroke: #8b7a66; stroke-width: 3; stroke-linecap: round; }
      .scene .nightstand { fill: #8b6d4f; } .scene .clock { fill: #2b2f36; } .scene .cdot { fill: #555b66; } .scene .cdot.on { fill: #ff7a59; }
      .scene .headboard { fill: #7b5d43; } .scene .mattress { fill: #e9edf2; } .scene .blanket { fill: #6f8fc7; } .scene .pillow { fill: #ffffff; }
      .scene .legs { fill: #7b5d43; }
      .scene .zz { fill: rgba(255,255,255,.75); font: 700 13px system-ui, sans-serif; animation: hc-z 3s ease-in-out infinite; }
      .scene .zz.z2 { font-size: 10px; animation-delay: 1.2s; } .hero.light .scene .zz { fill: rgba(60,70,90,.55); }
      @keyframes hc-z { 0% { opacity: 0; transform: translateY(6px); } 40% { opacity: 1; } 100% { opacity: 0; transform: translateY(-8px); } }
      .scene .ground { stroke: rgba(255,255,255,.18); } .hero.light .scene .ground { stroke: rgba(80,90,105,.2); }
      .alrow { display: grid; grid-template-columns: 44px 1fr 44px auto; align-items: center; gap: 10px; }
      .atime { font-size: 64px; font-weight: 800; line-height: 1; letter-spacing: -1px; text-align: center; border-radius: 16px; padding: 6px 0; font-variant-numeric: tabular-nums; }
      .atime span { opacity: .5; } .atime.off { opacity: .4; }
      .atm { width: 44px; height: 44px; border-radius: 50%; background: var(--hc-tile); font-size: 26px; font-weight: 600; line-height: 1; }
      .atm:hover { background: color-mix(in srgb, var(--hc-fg) 14%, transparent); }
      .sub.center { text-align: center; margin-top: 8px; }
      .sw { position: relative; width: 48px; height: 28px; border-radius: 999px; background: var(--hc-track); transition: background .2s; }
      .sw span { position: absolute; top: 3px; left: 3px; width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.3); transition: transform .2s; }
      .sw.on { background: var(--hc-blue); } .sw.on span { transform: translateX(20px); }
      .sw.big { width: 56px; height: 32px; } .sw.big span { width: 26px; height: 26px; } .sw.big.on span { transform: translateX(24px); }
      .days { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 6px; margin: 18px 0 8px; }
      .day { height: 42px; border-radius: 12px; background: var(--hc-tile); font-weight: 700; color: var(--hc-fg2); }
      .day.on { background: var(--hc-blue); color: #fff; } .day.we.on { background: #7a5af5; }
      .presets { display: flex; gap: 8px; justify-content: center; }
      .presets button { font-size: 13px; color: var(--hc-fg2); padding: 6px 12px; border-radius: 999px; border: 1px solid var(--divider-color, #e1e6ee); }
      .presets button:hover { color: var(--hc-fg); border-color: var(--hc-fg2); }
      @media (prefers-reduced-motion: reduce) { .scene .zz { animation: none; } }`;
  }
}

// ---------------------------------------------------------------------------
// Hausstatus: alles Wichtige auf einer Karte (Konfiguration über YAML)
// ---------------------------------------------------------------------------
class HcHomeCard extends HcBaseCard {
  static getStubConfig() { return { title: "Zuhause", rooms: [] }; }
  static getConfigElement() { return document.createElement("hc-home-card-editor"); }
  _emptyText() { return "Keine Entitäten konfiguriert."; }
  getCardSize() { return 10; }

  _discover() {
    const c = this._config, map = {};
    const one = (k) => { if (c[k]) map[k] = c[k]; };
    ["temperature", "pv", "battery", "ventilation", "car", "charging"].forEach(one);
    (c.persons || []).forEach((id, i) => { map[`p${i}`] = id; });
    (c.rooms || []).forEach((r, i) => { if (r.light) map[`r${i}`] = r.light; });
    (c.doors || []).forEach((d, i) => { map[`door${i}`] = d.entity || d; });
    (c.devices || []).forEach((d, i) => { map[`dev${i}`] = d.entity || d; });
    (c.modes || []).forEach((d, i) => { map[`mode${i}`] = d.entity || d; });
    (c.programs || []).forEach((p, i) => {
      if (p.schedule) map[`prog${i}`] = p.schedule;
      [].concat(p.active || []).forEach((id, j) => { map[`prog${i}_a${j}`] = id; });
    });
    if (c.waste !== false) {
      const w = Object.values(this._hass.entities || {}).find((e) => e.platform === "waste_collection_schedule" && e.entity_id.startsWith("sensor."));
      if (w) map.waste = w.entity_id;
    }
    this._map = map;
  }

  _wasteSoon() {
    const st = this._st("waste");
    if (!st) return null;
    const today = new Date(); today.setHours(0, 0, 0, 0);
    let best = null;
    for (const [k, v] of Object.entries(st.attributes)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(k)) continue;
      const [y, m, d] = k.split("-").map(Number);
      const days = Math.round((new Date(y, m - 1, d) - today) / HC_DAY);
      if (days >= 0 && days <= 1 && (!best || days < best.days)) best = { days, what: String(v) };
    }
    return best;
  }

  _ven() {
    const st = this._st("ventilation");
    if (!st) return { name: null, lv: 0 };
    const opts = st.attributes.options || [];
    const i = opts.indexOf(st.state);
    const lv = i < 0 ? 0 : /^(aus|off)$/i.test(opts[0] || "") ? i : i + 1;
    return { name: st.state, lv };
  }

  _render() {
    this._ensureStats(["temperature"]);
    const c = this._config;
    const rooms = (c.rooms || []).map((r, i) => ({ ...r, key: `r${i}`, on: this._on(`r${i}`) === true, na: this._st(`r${i}`)?.state === "unavailable" }));
    const lightsOn = rooms.filter((r) => r.on);
    const doors = (c.doors || []).map((d, i) => ({ name: d.name || this._st(`door${i}`)?.attributes.friendly_name, key: `door${i}`, open: this._on(`door${i}`) === true }));
    const openDoors = doors.filter((d) => d.open);
    const persons = (c.persons || []).map((id, i) => ({ key: `p${i}`, st: this._st(`p${i}`) })).filter((p) => p.st);
    const home = persons.filter((p) => p.st.state === "home");
    const pv = this._num("pv"), bat = this._num("battery");
    const pvW = pv === null ? null : (this._st("pv").attributes.unit_of_measurement === "kW" ? pv * 1000 : pv);
    const car = this._on("car"), charging = this._on("charging");
    const ven = this._ven();
    const waste = this._wasteSoon();
    const temp = this._num("temperature");
    const mm = this._minMaxToday("temperature");
    // Hinweise, wichtigstes zuerst
    const notes = [];
    openDoors.forEach((d) => notes.push(["bad", "door", `${d.name} offen`, d.key]));
    if (waste) notes.push(["warn", "trash", `${waste.days === 0 ? "Heute" : "Morgen"}: ${waste.what}`, "waste"]);
    if (charging) notes.push(["ok", "ev", "Auto lädt", "charging"]);
    else if (car) notes.push(["", "ev", "Auto angesteckt", "car"]);
    if (bat !== null && bat <= 15) notes.push(["warn", "battery", `Akku ${this._fmt(bat, 0)} %`, "battery"]);
    const noteHtml = notes.length
      ? notes.map(([cls, ic, txt, key]) => `<button class="note ${cls} click" data-more="${key}">${hcIcon(ic)}${hcEsc(txt)}</button>`).join("")
      : `<span class="note calm">${hcIcon("shield")}Alles ruhig</span>`;
    const roomChips = rooms.map((r) => `<button class="chip ${r.on ? "on" : ""} ${r.na ? "na" : ""}" data-action="toggle:${r.key}" aria-pressed="${r.on}">${hcIcon("bulb")}<span>${hcEsc(r.name)}</span></button>`).join("");
    const devChips = (c.devices || []).map((d, i) => {
      const st = this._st(`dev${i}`); const on = st && !["off", "unavailable", "standby", "unknown"].includes(st.state);
      return `<button class="chip ${on ? "on dev" : ""}" data-action="toggle:dev${i}" aria-pressed="${on}">${hcIcon(d.icon || "power")}<span>${hcEsc(d.name || st?.attributes.friendly_name || "")}</span></button>`;
    }).join("");
    const progs = this._programs();
    const modeBtns = (c.modes || []).map((m, i) => `<button class="modeb" data-action="mode:${i}">${hcIcon(m.icon || "play")}<span>${hcEsc(m.name || "")}</span></button>`).join("");
    const people = persons.map((p) => {
      const pic = p.st.attributes.entity_picture;
      const name = p.st.attributes.friendly_name || "";
      const at = p.st.state === "home";
      return `<button class="ava ${at ? "home" : "away"} click" data-more="${p.key}" title="${hcEsc(name)}: ${at ? "zu Hause" : "unterwegs"}">
        ${pic ? `<img src="${hcEsc(pic)}" alt="">` : `<span>${hcEsc(name.slice(0, 1))}</span>`}<i></i></button>`;
    }).join("");
    const presence = persons.length ? (home.length === persons.length ? "alle zu Hause" : home.length ? `${home.map((p) => p.st.attributes.friendly_name).join(", ")} zu Hause` : "niemand zu Hause") : "";
    return `
      <div class="hs">
        <div class="hs__top">
          <div><div class="hs__title">${hcEsc(c.title || "Zuhause")}</div><div class="hs__sub">${hcEsc(presence)}</div></div>
          <div class="avas">${people}</div>
        </div>
        ${this._heroHome(rooms, openDoors.length > 0, pvW, bat, car, charging, ven, temp, progs.some((p) => p.on))}
        <div class="notes">${noteHtml}</div>
        <div class="stats">
          ${this._stat("sun", pvW === null ? "–" : pvW >= 1000 ? `${this._fmt(pvW / 1000, 1)} kW` : `${this._fmt(pvW, 0)} W`, "PV", "pv", pvW > 50 ? "sun" : "")}
          ${this._stat("battery", bat === null ? "–" : `${this._fmt(bat, 0)} %`, "Akku", "battery", bat !== null && bat <= 15 ? "low" : "")}
          ${this._stat("thermo", temp === null ? "–" : `${this._fmt(temp, 1)}°`, mm.min !== null ? `${this._fmt(mm.min, 0)}° / ${this._fmt(mm.max, 0)}°` : "außen", "temperature", "")}
          ${this._stat("fan", ven.name || "–", "Lüftung", "ventilation", ven.lv ? "fan" : "")}
        </div>
        <div class="sec"><div class="sech"><span>Licht</span><span>${lightsOn.length ? `${lightsOn.length} an` : "alles aus"}${lightsOn.length ? ` · <button class="lnk" data-action="alloff">alle aus</button>` : ""}</span></div>
          <div class="chips">${roomChips}</div></div>
        ${devChips ? `<div class="sec"><div class="sech"><span>Geräte</span></div><div class="chips">${devChips}</div></div>` : ""}
        ${progs.map((p) => `<div class="sec"><div class="sech"><span>${hcEsc(p.name)}</span></div>
          <button class="prog ${p.on ? "on" : ""} click" data-more="prog${p.i}">${hcIcon(p.icon)}<div><div class="pv2">${p.on ? "an" : "aus"}</div><div class="pl2">${hcEsc(p.when)}</div></div></button></div>`).join("")}
        ${modeBtns ? `<div class="sec"><div class="sech"><span>Hausmodus</span></div><div class="modes2">${modeBtns}</div></div>` : ""}
      </div>`;
  }

  _stat(icon, value, label, key, cls) {
    const link = (this._config.links || {})[key];
    const has = this._map[key];
    const attr = link ? `button data-nav="${hcEsc(link)}"` : has ? `button data-more="${key}"` : "div";
    const tag = link || has ? "button" : "div";
    return `<${attr} class="stat click ${cls}">${hcIcon(icon)}<div><div class="sv">${hcEsc(value)}</div><div class="sl">${hcEsc(label)}</div></div></${tag}>`;
  }

  // Programme (z. B. Weihnachtsbeleuchtung): Zeitplan an/aus und nächster Wechsel; nur sichtbar, solange aktiv
  _programs() {
    return (this._config.programs || []).map((p, i) => {
      const act = [].concat(p.active || []).map((_, j) => this._st(`prog${i}_a${j}`)).filter(Boolean);
      if (act.length && !act.some((st) => st.state === "on")) return null;
      const st = this._st(`prog${i}`);
      if (!st) return null;
      const on = st.state === "on";
      const t = Date.parse(st.attributes.next_event || "");
      let when = "";
      if (Number.isFinite(t)) {
        const d = new Date(t), today = new Date(), tm = new Date(); tm.setDate(today.getDate() + 1);
        const day = d.toDateString() === today.toDateString() ? "" : d.toDateString() === tm.toDateString() ? "morgen " : `${d.toLocaleDateString(this._lang, { weekday: "short" })} `;
        when = `geht ${day}um ${this._clock(t)} Uhr ${on ? "aus" : "an"}`;
      }
      return { i, name: p.name || st.attributes.friendly_name, icon: p.icon || "star", on, when };
    }).filter(Boolean);
  }

  _heroHome(rooms, doorOpen, pvW, bat, car, charging, ven, temp, festive) {
    const night = this._hass.states["sun.sun"]?.state !== "above_horizon";
    const floors = { 1: [], 0: [] }, outside = [];
    rooms.forEach((r) => { if (r.floor === "outside" || r.floor === "aussen") outside.push(r); else (floors[r.floor === 1 ? 1 : 0]).push(r); });
    const X0 = 96, W = 208;
    const roomSvg = (list, y, h) => list.map((r, i) => {
      const w = W / list.length, x = X0 + i * w;
      return `<g class="room ${r.on ? "lit" : ""} ${r.na ? "na" : ""} ${r.navigate ? "nav" : ""}" ${r.navigate ? `data-nav="${hcEsc(r.navigate)}"` : ""}>
        <rect class="rbg" x="${x + 3}" y="${y + 3}" width="${w - 6}" height="${h - 6}" rx="3"/>
        <rect class="win" x="${x + w / 2 - 12}" y="${y + 12}" width="24" height="18" rx="2"/>
        <text class="rl" x="${x + w / 2}" y="${y + h - 9}">${hcEsc(r.short || r.name)}</text></g>`;
    }).join("");
    const pvA = pvW === null ? 0 : Math.max(0.12, Math.min(1, pvW / 4000));
    const lamp = outside.map((r, i) => `<g class="post ${r.on ? "lit" : ""}" transform="translate(${40 - i * 16} 0)">
      ${r.on ? `<ellipse class="pglow" cx="20" cy="150" rx="26" ry="30"/>` : ""}
      <path class="pole" d="M20 152 V206"/><rect class="pl" x="13" y="144" width="14" height="10" rx="3"/>
      <text class="rl out" x="20" y="218">${hcEsc(r.short || r.name)}</text></g>`).join("");
    const b = bat === null ? 0 : Math.max(0, Math.min(100, bat));
    // PV-Module außen auf der linken Dachseite (Sonne links): parallel zur Dachfläche, nach außen versetzt
    const SUN = [52, 40];
    const P = (t, d) => [84 + 116 * t - 0.447 * d, 90 - 58 * t - 0.894 * d];
    const panels = [[0.2, 0.46], [0.5, 0.76]].map(([t0, t1]) => {
      const q = [P(t0, 1.5), P(t1, 1.5), P(t1, 8), P(t0, 8)];
      const c = P((t0 + t1) / 2, 4.75);
      return { d: `M${q.map((x) => `${x[0].toFixed(1)} ${x[1].toFixed(1)}`).join(" L")} Z`, cx: c[0], cy: c[1] };
    });
    const sunOn = !night && pvW !== null && pvW > 50;
    const fanDur = ven.lv ? (2.4 / ven.lv).toFixed(2) : 0;
    return `
      <svg class="hscene ${night ? "night" : "day"}" viewBox="0 0 400 226" role="img" aria-label="Haus">
        <defs><linearGradient id="hsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="s1"/><stop offset="1" class="s2"/></linearGradient></defs>
        <rect x="0" y="0" width="400" height="226" fill="url(#hsky)" rx="0"/>
        ${night ? `<path class="moon" d="M54 30 a13 13 0 1 0 13 17 a11 11 0 1 1 -13 -17z"/>${[[100, 20], [140, 40], [30, 70], [350, 26], [372, 60], [250, 18]].map(([x, y]) => `<circle class="star" cx="${x}" cy="${y}" r="1.4"/>`).join("")}`
          : `<circle class="sun" cx="52" cy="40" r="15"/>`}
        <text class="tbig" x="388" y="40">${temp === null ? "" : `${this._fmt(temp, 1)}°`}</text>
        ${lamp}
        <path class="roof" d="M84 90 L200 32 L316 90 Z"/>
        ${panels.map((p) => `<path class="pvp" style="opacity:${pvA}" d="${p.d}"/>`).join("")}
        ${sunOn ? panels.map((p) => `<path class="ray" d="M${SUN[0]} ${SUN[1]} L${p.cx.toFixed(1)} ${p.cy.toFixed(1)}"/>`).join("") : ""}
        ${sunOn ? `<circle class="sun" cx="${SUN[0]}" cy="${SUN[1]}" r="15"/>` : ""}
        <g class="vfan ${ven.lv ? "spin" : ""}" style="animation-duration:${fanDur}s"><circle cx="200" cy="70" r="10" class="fring"/><path d="M200 70 q-2 -9 4.5 -8 q1 5.5 -4.5 8 M200 70 q9 -2 8 4.5 q-5.5 1 -8 -4.5 M200 70 q2 9 -4.5 8 q-1 -5.5 4.5 -8 M200 70 q-9 2 -8 -4.5 q5.5 -1 8 4.5"/></g>
        ${festive ? `<path class="xstar" d="M200 12 l3.5 8 8.5 .8 -6.5 5.6 2 8.4 -7.5 -4.5 -7.5 4.5 2 -8.4 -6.5 -5.6 8.5 -.8z"/>` : ""}
        <rect class="body" x="${X0}" y="90" width="${W}" height="116"/>
        ${roomSvg(floors[1], 90, 58)}
        ${roomSvg(floors[0], 148, 58)}
        <rect class="door ${doorOpen ? "open" : ""}" x="${X0 - 2}" y="168" width="6" height="38" rx="1"/>
        <g class="batt"><rect x="312" y="150" width="20" height="40" rx="3"/><rect class="bfill ${b <= 15 ? "low" : ""}" x="315" y="${187 - 34 * b / 100}" width="14" height="${34 * b / 100}" rx="1.5"/><rect x="318" y="146" width="8" height="4" rx="1"/></g>
        <g class="wb"><rect x="346" y="150" width="14" height="22" rx="3"/><circle class="wled ${charging ? "chg" : car ? "conn" : ""}" cx="353" cy="157" r="2.6"/></g>
        ${car ? `<g class="carico" transform="translate(342 178) scale(1.5)"><path d="${HC_ICONS.carside}"/></g>${charging ? `<path class="flow on" d="M353 172 V182" style="--c:#3ddc84"/>` : ""}` : ""}
        <line class="ground" x1="0" y1="206" x2="400" y2="206"/>
      </svg>`;
  }

  _onClick(ev) {
    const nav = ev.composedPath().find((n) => n.dataset && n.dataset.nav);
    if (nav) {
      history.pushState(null, "", nav.dataset.nav);
      window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
      return;
    }
    super._onClick(ev);
  }

  _action(a) {
    const call = (d, s, data) => this._hass.callService(d, s, data).catch((err) => {
      this.dispatchEvent(new CustomEvent("hass-notification", { detail: { message: err?.message || String(err) }, bubbles: true, composed: true }));
    });
    if (a.startsWith("toggle:")) {
      const id = this._map[a.slice(7)];
      if (id) call("homeassistant", "toggle", { entity_id: id });
    } else if (a === "alloff") {
      const ids = (this._config.rooms || []).map((_, i) => this._map[`r${i}`]).filter((id, i) => id && this._on(`r${i}`));
      if (ids.length) call("homeassistant", "turn_off", { entity_id: ids });
    } else if (a.startsWith("mode:")) {
      const id = this._map[`mode${a.slice(5)}`];
      if (!id) return;
      const d = id.split(".")[0];
      if (d === "automation") call("automation", "trigger", { entity_id: id });
      else if (d === "script") call("script", "turn_on", { entity_id: id });
      else if (d === "scene") call("scene", "turn_on", { entity_id: id });
      else call("homeassistant", "toggle", { entity_id: id });
    }
  }

  _styles() {
    return `
      ha-card { background: radial-gradient(120% 80% at 80% 0%, #2a3d6e 0%, #141c33 55%, #0d1222 100%); color: #e9eefc;
        --hc-fg: #e9eefc; --hc-fg2: #9aa8c7; --hc-tile: rgba(255,255,255,.06); --divider-color: rgba(255,255,255,.08); }
      .hs { padding: 16px 16px 14px; }
      .hs__top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
      .hs__title { font-size: 24px; font-weight: 800; letter-spacing: .2px; }
      .hs__sub { color: var(--hc-fg2); font-size: 14px; margin-top: 2px; }
      .avas { display: flex; gap: 8px; }
      .ava { position: relative; width: 40px; height: 40px; border-radius: 50%; overflow: visible; }
      .ava img, .ava span { width: 40px; height: 40px; border-radius: 50%; object-fit: cover; display: grid; place-items: center; background: #33415f; font-weight: 700; box-shadow: 0 0 0 2px rgba(255,255,255,.15); }
      .ava i { position: absolute; right: -1px; bottom: -1px; width: 12px; height: 12px; border-radius: 50%; background: #3ddc84; box-shadow: 0 0 0 2px #141c33; }
      .ava.away img, .ava.away span { filter: grayscale(1); opacity: .5; } .ava.away i { background: #6b7690; }
      .hscene { display: block; width: 100%; height: auto; border-radius: 18px; overflow: hidden; }
      .hscene .s1 { stop-color: #8ec5ff; } .hscene .s2 { stop-color: #d7ecff; }
      .hscene.night .s1 { stop-color: #0b1530; } .hscene.night .s2 { stop-color: #243a6b; }
      .hscene .moon { fill: #f5e7b5; } .hscene .star { fill: #fff; opacity: .8; } .hscene .sun { fill: #ffcc4d; filter: drop-shadow(0 0 8px #ffcc4d); }
      .hscene .tbig { fill: #fff; font: 800 28px system-ui, sans-serif; text-anchor: end; opacity: .92; }
      .hscene.day .tbig { fill: #14213d; }
      .hscene .roof { fill: #3a4459; } .hscene.day .roof { fill: #5a6378; }
      .hscene .pvp { fill: #1c3f7a; stroke: #8fb6ff; stroke-width: 1; stroke-linejoin: round; }
      .hscene .ray { stroke: #ffcc4d; stroke-width: 2; stroke-linecap: round; stroke-dasharray: 3 7; opacity: .75; animation: hc-flow 1.6s linear infinite; }
      .hscene .body { fill: #1b2338; } .hscene.day .body { fill: #eef1f6; }
      .hscene .rbg { fill: #232d48; stroke: rgba(255,255,255,.05); } .hscene.day .rbg { fill: #dfe5ee; stroke: #cbd3df; }
      .hscene .win { fill: #2f3a57; } .hscene.day .win { fill: #b9cbe2; }
      .hscene .room.lit .rbg { fill: #4a3b24; } .hscene.day .room.lit .rbg { fill: #fbe7bf; }
      .hscene .room.lit .win { fill: #ffd27a; filter: drop-shadow(0 0 8px rgba(255,200,100,.9)); }
      .hscene .room.na { opacity: .45; }
      .hscene .room.nav { cursor: pointer; } .hscene .room.nav:hover .rbg { stroke: rgba(255,255,255,.35); }
      .hscene .rl { fill: rgba(255,255,255,.7); font: 600 8.5px system-ui, sans-serif; text-anchor: middle; }
      .hscene.day .rl { fill: #4b5872; } .hscene .room.lit .rl { fill: #ffe2a8; } .hscene.day .room.lit .rl { fill: #8a5a12; }
      .hscene .rl.out { fill: rgba(255,255,255,.6); } .hscene.day .rl.out { fill: #4b5872; }
      .hscene .door { fill: #6b7690; } .hscene .door.open { fill: #ff5f57; filter: drop-shadow(0 0 5px #ff5f57); animation: hc-blink 1.2s steps(2) infinite; }
      @keyframes hc-blink { 50% { opacity: .35; } }
      .hscene .pole { stroke: #6b7690; stroke-width: 3; } .hscene .pl { fill: #6b7690; }
      .hscene .post.lit .pl { fill: #ffd27a; } .hscene .pglow { fill: rgba(255,200,110,.35); filter: blur(8px); }
      .hscene .batt rect { fill: #2a3450; stroke: #8b96b2; stroke-width: 1.5; } .hscene.day .batt rect { fill: #e5e9f0; }
      .hscene .batt .bfill { fill: #3ddc84; stroke: none; } .hscene .batt .bfill.low { fill: #ff5f57; }
      .hscene .wb rect { fill: #e9edf3; stroke: #8b96b2; } .hscene .wled { fill: #6b7690; } .hscene .wled.conn { fill: #4aa3ff; } .hscene .wled.chg { fill: #3ddc84; filter: drop-shadow(0 0 4px #3ddc84); }
      .hscene .carico path { fill: #c9d3e6; } .hscene.day .carico path { fill: #4b5872; }
      .hscene .vfan { transform-origin: 200px 70px; } .hscene .vfan .fring { fill: #2a3450; stroke: #8b96b2; } .hscene .vfan path { fill: #c9d3e6; }
      .hscene .vfan.spin { animation: hc-spin linear infinite; } @keyframes hc-spin { to { transform: rotate(360deg); } }
      .hscene .ground { stroke: rgba(255,255,255,.25); stroke-width: 2; } .hscene.day .ground { stroke: rgba(60,70,90,.3); }
      .notes { display: flex; flex-wrap: wrap; gap: 8px; margin: 14px 0 12px; }
      .note { display: inline-flex; align-items: center; gap: 8px; padding: 8px 12px; border-radius: 999px; background: rgba(255,255,255,.08); font-size: 14px; font-weight: 600; }
      .note .ic { width: 18px; height: 18px; fill: currentColor; }
      .note.bad { background: rgba(255,95,87,.18); color: #ff8a84; } .note.warn { background: rgba(240,180,41,.18); color: #ffd36b; }
      .note.ok { background: rgba(61,220,132,.16); color: #6ef0a5; } .note.calm { color: #9fe3bf; }
      .stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
      .stat { display: flex; flex-direction: column; align-items: flex-start; gap: 6px; padding: 12px; border-radius: 16px; background: rgba(255,255,255,.06); text-align: left; min-width: 0; }
      .stat .ic { fill: #9aa8c7; width: 20px; height: 20px; } .stat.sun .ic { fill: #ffcc4d; } .stat.low .ic { fill: #ff5f57; } .stat.fan .ic { fill: #4aa3ff; }
      .sv { font-size: 18px; font-weight: 800; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }
      .sl { color: var(--hc-fg2); font-size: 12.5px; white-space: nowrap; }
      .sec { margin-top: 14px; }
      .sech { display: flex; justify-content: space-between; align-items: baseline; color: var(--hc-fg2); font-size: 13px; text-transform: uppercase; letter-spacing: .8px; margin-bottom: 8px; }
      .sech span:nth-child(2) { text-transform: none; letter-spacing: 0; }
      .lnk { color: #8fb6ff; font-size: 13px; text-decoration: underline; }
      .chips { display: flex; flex-wrap: wrap; gap: 8px; }
      .chip { display: inline-flex; align-items: center; gap: 7px; padding: 9px 13px; border-radius: 14px; background: rgba(255,255,255,.06); font-size: 14px; font-weight: 600; color: #c4cee6; transition: background .15s; }
      .chip .ic { width: 18px; height: 18px; fill: #6b7690; }
      .chip:hover { background: rgba(255,255,255,.12); }
      .chip.on { background: rgba(255,200,100,.2); color: #ffe2a8; } .chip.on .ic { fill: #ffcc4d; filter: drop-shadow(0 0 4px rgba(255,204,77,.8)); }
      .chip.on.dev { background: rgba(74,163,255,.2); color: #cfe5ff; } .chip.on.dev .ic { fill: #4aa3ff; filter: none; }
      .chip.na { opacity: .4; }
      .prog { display: flex; align-items: center; gap: 14px; width: 100%; padding: 12px 14px; border-radius: 16px; background: rgba(255,255,255,.06); text-align: left; }
      .prog .ic { width: 26px; height: 26px; fill: #6b7690; }
      .prog.on { background: linear-gradient(135deg, rgba(214,51,79,.35), rgba(255,196,77,.22)); }
      .prog.on .ic { fill: #ffd27a; filter: drop-shadow(0 0 6px rgba(255,210,122,.9)); }
      .pv2 { font-size: 17px; font-weight: 800; } .pl2 { color: var(--hc-fg2); font-size: 13.5px; }
      .hscene .xstar { fill: #ffd27a; filter: drop-shadow(0 0 6px #ffd27a); animation: hc-twinkle 2.4s ease-in-out infinite; }
      @keyframes hc-twinkle { 50% { opacity: .55; } }
      .modes2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(0, 1fr)); gap: 8px; }
      .modeb { display: flex; align-items: center; justify-content: center; gap: 8px; padding: 12px; border-radius: 14px; font-weight: 700;
        background: linear-gradient(135deg, rgba(122,90,245,.35), rgba(74,163,255,.25)); }
      .modeb .ic { fill: #fff; width: 20px; height: 20px; }
      .modeb:hover { filter: brightness(1.2); } .modeb:active { transform: scale(.98); }
      .click:hover, .click:focus-visible { background: rgba(255,255,255,.12); }
      @media (max-width: 420px) { .stats { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
      @media (prefers-reduced-motion: reduce) { .hscene .vfan.spin, .hscene .ray, .hscene .door.open { animation: none; } }`;
  }
}

// ---------------------------------------------------------------------------
// Kameras (Integration eufy_security; andere Kameras über cameras:)
// ---------------------------------------------------------------------------
const HC_CAM_ROLES = {
  image: /^image\..*_event_image$/, motion: /^binary_sensor\..*_motion_detected$/, person: /^binary_sensor\..*_person_detected$/,
  battery: /^sensor\..*_battery_percentage$/, wifi: /^sensor\..*_wifi_signal_level$/, stream: /^sensor\..*_stream_status$/,
  enabled: /^switch\..*_camera_enabled$/, who: /^sensor\..*_person_name$/,
  start: /^button\..*_start_p2p_stream$/, stop: /^button\..*_stop_p2p_stream$/,
};
const HC_ALARM_MODES = [["disarmed", "Aus", "alarm_disarm", "shieldoff"], ["armed_home", "Zuhause", "alarm_arm_home", "home"], ["armed_away", "Abwesend", "alarm_arm_away", "shield"]];

class HcCameraCard extends HcBaseCard {
  static getStubConfig() { return {}; }
  static getConfigElement() { return document.createElement("hc-generic-card-editor"); }
  _emptyText() { return "Keine Kameras gefunden (Integration „Eufy Security“ oder cameras: angeben)."; }
  getCardSize() { return 9; }

  _discover() {
    const hass = this._hass, c = this._config;
    const platform = c.platform || "eufy_security";
    const all = Object.values(hass.entities || {});
    const ents = all.filter((e) => e.platform === platform);
    let camIds = c.cameras || ents.filter((e) => e.entity_id.startsWith("camera.")).map((e) => e.entity_id);
    if (!camIds.length) return;
    const map = {}, cams = [];
    camIds.forEach((id, i) => {
      const reg = hass.entities[id];
      const own = reg ? all.filter((e) => e.device_id && e.device_id === reg.device_id) : [];
      map[`c${i}`] = id;
      for (const [role, re] of Object.entries(HC_CAM_ROLES)) {
        const hit = own.find((e) => re.test(e.entity_id));
        if (hit) map[`c${i}_${role}`] = hit.entity_id;
      }
      const d = reg && hass.devices?.[reg.device_id];
      cams.push({ i, name: d?.name_by_user || d?.name || hass.states[id]?.attributes.friendly_name || id });
    });
    if (!c.cameras) cams.sort((a, b) => a.name.localeCompare(b.name, "de"));
    const alarm = c.alarm || ents.find((e) => e.entity_id.startsWith("alarm_control_panel."))?.entity_id;
    if (alarm) map.alarm = alarm;
    this._cams = cams;
    this._map = map;
  }

  _since(t) {
    const s = Math.max(0, (Date.now() - t) / 1000);
    if (s < 60) return "gerade eben";
    if (s < 3600) return `vor ${Math.round(s / 60)} min`;
    const d = new Date(t), today = new Date();
    if (d.toDateString() === today.toDateString()) return `${this._clock(t)} Uhr`;
    return `${d.toLocaleDateString(this._lang, { weekday: "short" })} ${this._clock(t)}`;
  }

  // letztes Ereignis einer Kamera: Person vor Bewegung, aktiv vor vergangen
  // letztes Ereignis einer Kamera: aktiv vor vergangen; sonst das jüngste aus Verlauf (7 Tage), beobachteten Meldungen und Ereignisbild
  _event(i) {
    const info = (key) => {
      const id = this._map[`c${i}_${key}`], st = id && this._hass.states[id];
      if (!st || ["unavailable", "unknown"].includes(st.state)) return null;
      if (st.state === "on") {
        const t = Date.parse(st.last_changed);
        this._seenOn = { ...(this._seenOn || {}), [id]: t };
        return { on: true, t };
      }
      const t = Math.max(this._evHist?.[id] || 0, this._seenOn?.[id] || 0);
      return t ? { on: false, t } : null;
    };
    const p = info("person"), m = info("motion");
    if (p?.on) return { kind: "person", ...p };
    if (m?.on) return { kind: "motion", ...m };
    const img = this._config.event_image ? this._st(`c${i}_image`) : null;
    const ti = img ? Date.parse(img.state) : NaN;
    const ev = [];
    if (p) ev.push({ kind: "person", ...p });
    if (m) ev.push({ kind: "motion", ...m });
    if (Number.isFinite(ti)) ev.push({ kind: "image", on: false, t: ti });
    if (!ev.length) return null;
    ev.sort((a, b) => b.t - a.t);
    // Person und Bewegung kommen fast gleichzeitig: dann die Person nennen
    const pe = ev.find((e) => e.kind === "person");
    return pe && ev[0].t - pe.t < 60000 ? pe : ev[0];
  }

  // Ereignisbilder (Ringpuffer events/<kamera>_0..9.jpg, Automation „Kamera-Ereignisbild“): neu laden, wenn der Zähler counter.kamera_ereignis_<kamera> weiterzählt
  _loadEvImgs(i) {
    const base = this._snapBase();
    if (!base || this._config.events === false) return;
    const obj = this._map[`c${i}`].split(".")[1];
    const ctr = this._hass.states[`counter.kamera_ereignis_${obj}`];
    if (!ctr) return;
    const key = `${ctr.state}`;
    if (this._evKey?.[i] === key) return;
    this._evKey = { ...(this._evKey || {}), [i]: key };
    const slots = Number(this._config.event_slots ?? 10);
    Promise.all(Array.from({ length: slots }, (_, k) => fetch(`${base}events/${obj}_${k}.jpg?h=${Date.now()}`, { method: "HEAD", cache: "no-store" })
      .then((res) => { const tt = res.ok ? Date.parse(res.headers.get("last-modified") || "") : NaN; return Number.isFinite(tt) ? { k, t: tt, url: `${base}events/${obj}_${k}.jpg?v=${tt}` } : null; })
      .catch(() => null))).then((list) => {
      this._evImgs = { ...(this._evImgs || {}), [i]: list.filter(Boolean).sort((a, b) => b.t - a.t) };
      this._last = ""; this._paint();
    });
  }

  _when(t) {
    const d = new Date(t), today = new Date(), y = new Date(); y.setDate(today.getDate() - 1);
    const day = d.toDateString() === today.toDateString() ? "heute" : d.toDateString() === y.toDateString() ? "gestern" : d.toLocaleDateString(this._lang, { weekday: "short", day: "numeric", month: "numeric" });
    return `${day} ${this._clock(t)} Uhr`;
  }

  _gallery() {
    const g = this._gal;
    if (!g) return "";
    const list = this._evImgs?.[g.i] || [];
    const cam = (this._cams || []).find((c) => c.i === g.i);
    if (!list.length || !cam) return "";
    const idx = Math.min(g.idx, list.length - 1);
    const cur = list[idx];
    return `<div class="gal" role="dialog" aria-label="${hcEsc(cam.name)}: Ereignisbilder">
      <div class="galtop"><div><b>${hcEsc(cam.name)}</b><span>${hcEsc(this._when(cur.t))} · ${idx + 1}/${list.length}</span></div>
        <button class="galx" data-action="galx" aria-label="Schließen">${hcIcon("close")}</button></div>
      <div class="galimg"><img src="${hcEsc(cur.url)}" alt="Ereignisbild ${hcEsc(this._when(cur.t))}">
        ${idx < list.length - 1 ? `<button class="galnav l" data-action="galn" aria-label="Älteres Bild">${hcIcon("left")}</button>` : ""}
        ${idx > 0 ? `<button class="galnav r" data-action="galp" aria-label="Neueres Bild">${hcIcon("right")}</button>` : ""}</div>
      <div class="galthumbs">${list.map((e, k) => `<button class="${k === idx ? "sel" : ""}" data-action="galt:${k}" aria-label="${hcEsc(this._when(e.t))}"><img src="${hcEsc(e.url)}" alt="" loading="lazy"><span>${hcEsc(this._clock(e.t))}</span></button>`).join("")}</div>
    </div>`;
  }

  // Zeitpunkte der letzten Bewegung/Person aus dem Verlauf holen (übersteht Neustarts), alle 10 min
  _loadEvents() {
    if (this._evLoading || (this._evAt && Date.now() - this._evAt < 600000)) return;
    const ids = (this._cams || []).flatMap((c) => [this._map[`c${c.i}_person`], this._map[`c${c.i}_motion`]]).filter(Boolean);
    if (!ids.length) return;
    this._evLoading = true;
    this._hass.callWS({ type: "history/history_during_period", start_time: new Date(Date.now() - 7 * 86400e3).toISOString(),
      entity_ids: ids, minimal_response: true, no_attributes: true, significant_changes_only: false }).then((res) => {
      const out = {};
      for (const [id, rows] of Object.entries(res || {})) {
        for (const r of rows) if (r.s === "on") out[id] = Math.max(out[id] || 0, (r.lc ?? r.lu) * 1000);
      }
      this._evHist = out; this._evAt = Date.now(); this._evLoading = false; this._last = ""; this._paint();
    }).catch(() => { this._evLoading = false; this._evAt = Date.now(); });
  }

  // Kacheln sind <div role="button">, damit die Stopp-Taste darin ein eigenes Ziel ist
  // (in einem <button> landet der Klick in manchen Browsern immer beim äußeren Button)
  setConfig(config) {
    super.setConfig(config);
    if (!this._keys) {
      this._keys = true;
      this.shadowRoot.addEventListener("keydown", (ev) => {
        if ((ev.key === "Enter" || ev.key === " ") && ev.target?.classList?.contains("cam")) { ev.preventDefault(); ev.target.click(); }
      });
    }
  }

  _streaming(i) {
    const st = this._st(`c${i}_stream`)?.state || "";
    const cam = this._st(`c${i}`)?.state;
    // kurz nach einem Stopp nicht mehr als live zeigen, auch wenn der Status noch nachhängt
    if (this._stopped?.[i] && Date.now() - this._stopped[i] < 20000) return false;
    return cam === "streaming" || (/stream/i.test(st) && !/idle|not|stop/i.test(st));
  }

  // Livebild: starten (P2P), große Ansicht öffnen, sobald es läuft; nach live_minutes (Standard 3) automatisch stoppen
  // ---- Livebild über den Player der go2rtc-App (WebRTC, schnell) – sonst große Ansicht von Home Assistant (HLS) ----
  // go2rtc-Adresse: Konfiguration go2rtc_url, sonst Ingress der installierten go2rtc-App (nur Administratoren)
  _go2rtc() {
    if (this._config.player === "ha") return Promise.resolve(null);
    if (this._g2p) return this._g2p;
    const cfg = this._config.go2rtc_url;
    this._g2p = (cfg ? Promise.resolve({ base: cfg.replace(/\/?$/, "/"), ingress: cfg.includes("/api/hassio_ingress/") })
      : this._hass.callWS({ type: "supervisor/api", endpoint: "/addons", method: "get" }).then((r) => {
        const a = (r?.addons || []).find((x) => /go2rtc/.test(x.slug) && x.state === "started");
        if (!a) return null;
        return this._hass.callWS({ type: "supervisor/api", endpoint: `/addons/${a.slug}/info`, method: "get" })
          .then((info) => (info?.ingress_url ? { base: info.ingress_url, ingress: true } : null));
      })).catch(() => null);
    return this._g2p;
  }

  // Ingress braucht ein Sitzungs-Cookie (wie die Seitenleisten-Panels von Apps), alle 60 s bestätigen
  _ingressSession() {
    return this._hass.callWS({ type: "supervisor/api", endpoint: "/ingress/session", method: "post" }).then((s) => {
      const set = (id) => { document.cookie = `ingress_session=${id};path=/api/hassio_ingress/;SameSite=Strict${location.protocol === "https:" ? ";Secure" : ""}`; };
      set(s.session);
      clearInterval(this._ingTimer);
      this._ingTimer = setInterval(() => this._hass.callWS({ type: "supervisor/api", endpoint: "/ingress/validate_session", method: "post", data: { session: s.session } })
        .catch(() => this._ingressSession()), 60000);
    });
  }

  _streamName(i) {
    const camId = this._map[`c${i}`];
    const own = this._config.streams?.[camId];
    if (own) return own;
    const dev = this._hass.devices?.[this._hass.entities?.[camId]?.device_id];
    const idf = (dev?.identifiers || []).find((x) => x[0] === (this._config.platform || "eufy_security"));
    return idf ? idf[1] : null;
  }

  _openPlayer(i, g) {
    this._closePlayer(false);
    const cam = (this._cams || []).find((c) => c.i === i);
    const host = document.createElement("div");
    host.className = "hc-cam-player";
    const sr = host.attachShadow({ mode: "open" });
    const frame = this._frames?.[i] || this._snaps?.[i];
    sr.innerHTML = `<style>
      .bg { position: fixed; inset: 0; z-index: 10000; background: rgba(5,8,16,.92); display: flex; align-items: center; justify-content: center; padding: 16px; box-sizing: border-box; font-family: var(--paper-font-body1_-_font-family, system-ui, sans-serif); }
      .box { width: min(100%, 1280px); display: flex; flex-direction: column; gap: 10px; }
      .top { display: flex; justify-content: space-between; align-items: center; color: #e9eefc; }
      .top b { font-size: 20px; } .top span { color: #9aa8c7; font-size: 14px; margin-left: 10px; }
      .x { width: 40px; height: 40px; border-radius: 50%; border: 0; background: rgba(255,255,255,.12); color: #fff; font-size: 22px; cursor: pointer; }
      .x:hover { background: #d9534f; }
      .vid { position: relative; aspect-ratio: 16 / 9; max-height: calc(100vh - 90px); width: 100%; border-radius: 14px; overflow: hidden; background: #000 center / contain no-repeat; }
      iframe { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; background: transparent; opacity: 0; transition: opacity .3s; }
      iframe.on, video.on { opacity: 1; }
      video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; background: transparent; opacity: 0; transition: opacity .3s; }
      .dbg { color: #7d8aa8; font-size: 11px; min-height: 13px; }
      .wait { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); color: #fff; font-size: 15px; font-weight: 600; padding: 8px 14px; border-radius: 10px; background: rgba(0,0,0,.55); }
    </style>
    <div class="bg"><div class="box">
      <div class="top"><div><b>${hcEsc(cam?.name || "Kamera")}</b><span class="st">verbinde …</span></div><button class="x" aria-label="Schließen">✕</button></div>
      <div class="dbg"></div><div class="vid" style="${frame ? `background-image:url('${hcEsc(frame.url)}')` : ""}"><div class="wait">Kamera wird geweckt …</div></div>
    </div></div>`;
    sr.querySelector(".x").addEventListener("click", () => this._closePlayer(true));
    sr.querySelector(".bg").addEventListener("click", (ev) => { if (ev.target.classList.contains("bg")) this._closePlayer(true); });
    this._escKey = (ev) => { if (ev.key === "Escape") this._closePlayer(true); };
    document.addEventListener("keydown", this._escKey);
    document.body.appendChild(host);
    this._player = { host, sr, i, g };
  }

  // Erst laden, wenn go2rtc Bilddaten von der Kamera bekommt – sonst bricht der Player mit „dial tcp …“ ab und versucht es nicht erneut
  _waitProducer(i, g) {
    const name = this._streamName(i);
    const t0 = Date.now();
    return new Promise((resolve) => {
      const poll = () => {
        if (!this._player || this._player.i !== i) { resolve(); return; }
        if (Date.now() - t0 > 25000) { resolve(); return; }
        fetch(`${g.base}api/streams?src=${encodeURIComponent(name)}`, { cache: "no-store", credentials: "same-origin" })
          .then((r) => { const d = this._player?.sr.querySelector(".dbg"); if (d) d.textContent = `v${HC_VERSION} · warte auf go2rtc (HTTP ${r.status}, ${Math.round((Date.now() - t0) / 1000)} s)`; return r.ok ? r.json() : null; }).then((s) => {
            const prods = s?.producers || [];
            if (prods.some((p) => (p.bytes_recv || 0) > 0 || (p.receivers || []).length)) { setTimeout(resolve, 300); return; }
            const w = this._player?.sr.querySelector(".wait"); if (w && Date.now() - t0 > 1500) w.textContent = "Bild kommt gleich …";
            setTimeout(poll, 400);
          }).catch(() => setTimeout(poll, 600));
      };
      poll();
    });
  }

  // Player: direkt per WebRTC an go2rtc (läuft auch in Safari und der Home-Assistant-App); klappt das nicht, der go2rtc-Webplayer
  _loadPlayer(i) {
    const p = this._player;
    if (!p || p.i !== i || p.loaded) return;
    p.loaded = true;
    const name = this._streamName(i);
    const box = p.sr.querySelector(".vid");
    const done = (label) => {
      if (!p.saved) { p.saved = true; setTimeout(() => this._saveSnap(i), 2500); }
      const w = p.sr.querySelector(".wait"); if (w) w.remove();
      const st = p.sr.querySelector(".st"); if (st) st.textContent = label;
    };
    const dbg = (m) => { const d = p.sr.querySelector(".dbg"); if (d) d.textContent = `v${HC_VERSION} · ${m}`; };
    dbg(`WebRTC wird aufgebaut (${typeof RTCPeerConnection === "function" ? "RTC ok" : "kein RTC"})`);
    const fallback = (err) => {
      if (this._player !== p || p.fallback) return;
      dbg(`Direktwiedergabe ging nicht${err ? `: ${err.message || err}` : ""} (Verbindung: ${p.pc?.connectionState || "–"}, ICE: ${p.pc?.iceConnectionState || "–"}) → go2rtc-Player`);
      p.fallback = true;
      try { p.pc?.close(); } catch (e) { /* egal */ }
      p.video?.remove();
      const ifr = document.createElement("iframe");
      ifr.allow = "autoplay; fullscreen";
      ifr.src = `${p.g.base}stream.html?src=${encodeURIComponent(name)}&mode=${typeof RTCPeerConnection === "function" ? "webrtc,mse,hls" : "mse,hls"}`;
      ifr.addEventListener("load", () => setTimeout(() => { ifr.classList.add("on"); done("live"); }, 800));
      box.appendChild(ifr);
    };
    // Home-Assistant-App (WKWebView) hat kein WebRTC: dort HLS von go2rtc direkt im Videofeld (Safari-Technik kann HLS selbst)
    if (typeof RTCPeerConnection !== "function") {
      const v = document.createElement("video");
      v.muted = true; v.autoplay = true; v.playsInline = true; v.setAttribute("playsinline", "");
      if (!v.canPlayType("application/vnd.apple.mpegurl")) { fallback(new Error("kein WebRTC, kein HLS")); return; }
      p.video = v;
      box.appendChild(v);
      dbg("kein WebRTC in dieser App → HLS");
      v.addEventListener("playing", () => { v.classList.add("on"); done("live"); dbg("HLS läuft"); }, { once: true });
      v.addEventListener("error", () => fallback(new Error(`HLS: ${v.error?.message || v.error?.code || "Fehler"}`)), { once: true });
      v.src = `${p.g.base}api/stream.m3u8?src=${encodeURIComponent(name)}`;
      v.play().catch(() => {});
      setTimeout(() => { if (this._player === p && !v.classList.contains("on")) fallback(new Error("HLS Zeitüberschreitung")); }, 15000);
      return;
    }
    try {
      const v = document.createElement("video");
      v.muted = true; v.autoplay = true; v.playsInline = true; v.setAttribute("playsinline", ""); v.controls = false;
      box.appendChild(v);
      const pc = new RTCPeerConnection({ iceServers: [] });
      p.pc = pc; p.video = v;
      pc.addTransceiver("video", { direction: "recvonly" });
      pc.addTransceiver("audio", { direction: "recvonly" });
      const ms = new MediaStream();
      v.srcObject = ms;
      pc.ontrack = (ev) => { ms.addTrack(ev.track); v.play().catch((e) => dbg(`Abspielen blockiert: ${e.message}`)); };
      pc.addEventListener("connectionstatechange", () => dbg(`WebRTC: ${pc.connectionState}`));
      v.addEventListener("playing", () => { v.classList.add("on"); done("live"); dbg("WebRTC läuft"); }, { once: true });
      pc.createOffer().then((o) => pc.setLocalDescription(o)).then(() => new Promise((res) => {
        if (pc.iceGatheringState === "complete") { res(); return; }
        const to = setTimeout(res, 1500);
        pc.addEventListener("icegatheringstatechange", () => { if (pc.iceGatheringState === "complete") { clearTimeout(to); res(); } });
      })).then(() => fetch(`${p.g.base}api/webrtc?src=${encodeURIComponent(name)}`, { method: "POST", body: pc.localDescription.sdp, credentials: "same-origin" }))
        .then((r) => (r.ok ? r.text() : Promise.reject(new Error(`go2rtc ${r.status}`))))
        .then((sdp) => pc.setRemoteDescription({ type: "answer", sdp }))
        .catch(fallback);
      setTimeout(() => { if (this._player === p && !v.classList.contains("on")) fallback(new Error("Zeitüberschreitung")); }, 10000);
    } catch (e) { fallback(e); }
  }

  _closePlayer(stop) {
    const p = this._player;
    if (!p) return;
    this._player = null;
    try { p.pc?.close(); } catch (e) { /* egal */ }
    clearInterval(this._ingTimer);
    document.removeEventListener("keydown", this._escKey);
    p.host.remove();
    if (stop && this._streaming(p.i)) this._stop(p.i);
  }

  _live(i) {
    const camId = this._map[`c${i}`];
    const openHa = () => this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: camId }, bubbles: true, composed: true }));
    const start = this._map[`c${i}_start`];
    const run = (g, skipBusy = false) => {
      // Die HomeBase kann nur einen Livestream gleichzeitig: andere Kameras erst stoppen und warten, bis sie frei sind
      const busy = (this._cams || []).map((c) => c.i).filter((j) => j !== i && (this._hass.states[this._map[`c${j}`]]?.state === "streaming" || /streaming|preparing/i.test(this._st(`c${j}_stream`)?.state || "")));
      if (busy.length && !skipBusy) {
        // Fenster sofort zeigen, damit der Tipp sichtbar ankommt
        if (g && this._streamName(i)) {
          this._openPlayer(i, g);
          const w = this._player?.sr.querySelector(".wait"); if (w) w.textContent = "Andere Kamera wird beendet …";
        }
        const opened = !!(this._player && this._player.i === i);
        busy.forEach((j) => this._stop(j, true));
        const t0 = Date.now();
        const free = () => {
          const still = busy.some((j) => this._hass.states[this._map[`c${j}`]]?.state === "streaming" || /streaming|preparing/i.test(this._st(`c${j}_stream`)?.state || ""));
          if (still && Date.now() - t0 > 12000) {
            // Hängt der andere Stream, kämen dessen Bilder unter falschem Namen (go2rtc bekommt alle Kameras über denselben Eingang)
            const names = (this._cams || []).filter((c) => busy.includes(c.i)).map((c) => c.name).join(", ");
            const msg = `${names || "Eine andere Kamera"} lässt sich gerade nicht beenden. Bitte gleich noch einmal versuchen; hilft das nicht, die App „eufy-security-ws“ neu starten.`;
            const w = this._player?.sr.querySelector(".wait");
            if (w && this._player.i === i) { w.textContent = msg; w.style.cssText += "max-width:80%;text-align:center;font-weight:500"; }
            else this.dispatchEvent(new CustomEvent("hass-notification", { detail: { message: msg }, bubbles: true, composed: true }));
            busy.forEach((j) => this._stop(j, true));
            return;
          }
          if (!still) {
            setTimeout(() => {
              if (opened && !(this._player && this._player.i === i)) return; // Fenster wurde inzwischen geschlossen
              const w = this._player?.sr.querySelector(".wait"); if (w) w.textContent = "Kamera wird geweckt …";
              run(g, true);
            }, 800);
            return;
          }
          setTimeout(free, 300);
        };
        free();
        return;
      }
      const useG = g && this._streamName(i);
      if (useG && !(this._player && this._player.i === i)) this._openPlayer(i, g);
      const ready = () => {
        if (useG) this._ingressSession().catch(() => {}).finally(() => this._waitProducer(i, g).then(() => this._loadPlayer(i)));
        else setTimeout(openHa, (this._config.open_delay ?? 6) * 1000);
      };
      if (!start || this._streaming(i)) { if (useG) ready(); else openHa(); return; }
      this._starting = { ...(this._starting || {}), [i]: Date.now() };
      if (this._stopped) delete this._stopped[i];
      this._last = ""; this._paint();
      this._hass.callService("button", "press", { entity_id: start }).then(() => {
        const t0 = Date.now();
        const wait = () => {
          if (this._streaming(i) || Date.now() - t0 > 15000) { ready(); return; }
          setTimeout(wait, 300);
        };
        wait();
      }).catch((err) => {
        this._closePlayer(false);
        this.dispatchEvent(new CustomEvent("hass-notification", { detail: { message: err?.message || String(err) }, bubbles: true, composed: true }));
      });
      const mins = Number(this._config.live_minutes ?? 3);
      if (mins > 0) {
        clearTimeout(this._stopTimers?.[i]);
        this._stopTimers = { ...(this._stopTimers || {}), [i]: setTimeout(() => { if (this._streaming(i)) { if (this._player?.i === i) this._closePlayer(false); this._stop(i); } }, mins * 60000) };
      }
    };
    this._go2rtc().then(run, () => run(null));
  }

  // laufende Streams: Kachelbild alle 2 s aus dem Kamerabild erneuern (ohne Flackern: erst laden, dann tauschen)
  _tickLive() {
    const imgs = this.shadowRoot ? [...this.shadowRoot.querySelectorAll("img[data-live]")] : [];
    if (!imgs.length) { clearInterval(this._tick); this._tick = null; return; }
    for (const el of imgs) {
      const i = Number(el.dataset.i);
      fetch(`${el.dataset.live}&t=${Date.now()}`, { cache: "no-store" }).then((r) => (r.ok ? r.blob() : null)).then((blob) => {
        if (!blob || !blob.size) return;
        const url = URL.createObjectURL(blob);
        const old = this._frames?.[i]?.url;
        this._frames = { ...(this._frames || {}), [i]: { url, t: Date.now() } };
        el.src = url; el.style.visibility = "";
        if (old) setTimeout(() => URL.revokeObjectURL(old), 5000);
      }).catch(() => {});
    }
  }

  disconnectedCallback() { clearInterval(this._tick); this._tick = null; clearInterval(this._snapTimer); this._snapTimer = null; this._closePlayer(false); }

  // Gespeicherte Standbilder (/local/hc-cams/<kamera>.jpg, vom Skript „Kamera-Schnappschuss“ oder nach einem Livebild):
  // Zeitpunkt aus Last-Modified, alle 2 min prüfen
  _snapBase() { const b = this._config.snapshot_url; return b === false ? null : (b || "/local/hc-cams/"); }
  _checkSnaps() {
    const base = this._snapBase();
    if (!base) return;
    for (const c of this._cams || []) {
      const obj = this._map[`c${c.i}`].split(".")[1];
      fetch(`${base}${obj}.jpg?h=${Date.now()}`, { method: "HEAD", cache: "no-store" }).then((res) => {
        if (!res.ok) return;
        const t = Date.parse(res.headers.get("last-modified") || "");
        if (!Number.isFinite(t) || this._snaps?.[c.i]?.t === t) return;
        this._snaps = { ...(this._snaps || {}), [c.i]: { t, url: `${base}${obj}.jpg?v=${t}` } };
        this._last = ""; this._paint();
      }).catch(() => {});
    }
  }

  // Livebild als Standbild auf dem Server sichern, damit es auf allen Geräten und nach dem Neuladen bleibt
  // höchstens einmal pro Minute, ohne Fehlermeldung im Frontend (Eufy braucht dafür manchmal länger als die 10 s von Home Assistant)
  _saveSnap(i) {
    const base = this._snapBase();
    if (!base || base !== "/local/hc-cams/" || !this._streaming(i)) return Promise.resolve();
    if (this._savedAt?.[i] && Date.now() - this._savedAt[i] < 60000) return Promise.resolve();
    this._savedAt = { ...(this._savedAt || {}), [i]: Date.now() };
    const camId = this._map[`c${i}`];
    return this._hass.callService("camera", "snapshot", { entity_id: camId, filename: `/config/www/hc-cams/${camId.split(".")[1]}.jpg` }, undefined, false)
      .then(() => setTimeout(() => this._checkSnaps(), 1500)).catch(() => {});
  }

  _stop(i, quick = false) {
    const stop = this._map[`c${i}_stop`];
    clearTimeout(this._stopTimers?.[i]);
    const saving = quick ? Promise.resolve() : this._saveSnap(i);
    this._stopped = { ...(this._stopped || {}), [i]: Date.now() };
    this._last = ""; this._paint();
    if (!stop) return;
    // höchstens 4 s auf das Standbild warten, dann stoppen (spart Akku)
    Promise.race([saving, new Promise((res) => setTimeout(res, 4000))]).then(() => this._hass.callService("button", "press", { entity_id: stop }, undefined, false)).catch((err) => {
      // Eufy beendet Streams auch selbst; dann meldet der Stopp „not running“ – kein Fehler für uns
      const msg = err?.message || String(err);
      if (/not_running|not running/i.test(msg)) return;
      this.dispatchEvent(new CustomEvent("hass-notification", { detail: { message: msg }, bubbles: true, composed: true }));
    });
  }

  _render() {
    const cams = this._cams || [];
    if (cams.some((c) => this._streaming(c.i)) && !this._tick) this._tick = setInterval(() => this._tickLive(), 2000);
    this._loadEvents();
    cams.forEach((c) => this._loadEvImgs(c.i));
    if (!this._snapTimer && this._snapBase()) { this._snapTimer = setInterval(() => this._checkSnaps(), 120000); setTimeout(() => this._checkSnaps(), 0); }
    const alarm = this._st("alarm");
    const aState = alarm?.state;
    const triggered = aState === "triggered";
    const tiles = cams.map((c) => {
      const i = c.i;
      const cam = this._st(`c${i}`);
      const img = this._config.event_image ? this._st(`c${i}_image`) : null;
      const hasImg = img && Number.isFinite(Date.parse(img.state));
      const streaming = this._streaming(i);
      // Eufy-Cloud-Vorschaubilder sind verschlüsselt und oft unbrauchbar: Kamerabild nur während eines Streams (dann ein echtes Standbild)
      // Reihenfolge: laufender Stream > jüngstes von Ereignisbild, gespeichertem Standbild und zuletzt gemerktem Livebild
      const live = this._frames?.[i];
      const snap = this._snaps?.[i];
      const imgT = hasImg ? Date.parse(img.state) : 0;
      const frame = [live, snap].filter(Boolean).sort((x, y) => y.t - x.t)[0];
      const useFrame = !streaming && frame && frame.t > imgT;
      const src = streaming && cam?.attributes.entity_picture ? (live?.url || cam.attributes.entity_picture)
        : useFrame ? frame.url
        : hasImg ? `${img.attributes.entity_picture}&t=${encodeURIComponent(img.state)}` : "";
      const off = this._on(`c${i}_enabled`) === false || cam?.state === "unavailable";
      const ev = this._event(i);
      const bat = this._num(`c${i}_battery`);
      // WLAN: Zahl 0–4 oder Text (Eufy: Strong / Normal / Weak …)
      const wRaw = this._st(`c${i}_wifi`)?.state;
      const wTxt = { "very strong": 4, strong: 4, excellent: 4, good: 3, normal: 3, medium: 2, fair: 2, weak: 1, "very weak": 1, poor: 1 }[String(wRaw || "").toLowerCase()];
      const wifi = this._num(`c${i}_wifi`) ?? (wTxt ?? null);
      const who = this._st(`c${i}_who`)?.state;
      const evTxt = !ev ? "noch kein Ereignis" : ev.kind === "person" ? `${ev.on ? "Person jetzt" : "Person"}${who && !["unknown", "unavailable", "", "Unknown"].includes(who) ? ` (${who})` : ""}${ev.on ? "" : ` · ${this._since(ev.t)}`}`
        : ev.kind === "motion" ? `${ev.on ? "Bewegung jetzt" : `Bewegung · ${this._since(ev.t)}`}` : `Aufnahme · ${this._since(ev.t)}`;
      const bars = wifi === null ? "" : `<span class="wbars" title="WLAN ${hcEsc(wRaw)}">${[1, 2, 3, 4].map((n) => `<i class="${n <= wifi ? "on" : ""}" style="height:${3 + n * 2.5}px"></i>`).join("")}</span>`;
      const starting = this._starting?.[i] && Date.now() - this._starting[i] < 20000 && !streaming;
      return `<div class="cam ${ev?.on ? (ev.kind === "person" ? "alert person" : "alert") : ""} ${off ? "off" : ""}" data-action="live:${i}" role="button" tabindex="0" aria-label="${hcEsc(c.name)}: Livebild öffnen">
        ${src ? `<img src="${hcEsc(src)}" alt="" ${streaming ? `data-live="${hcEsc(cam.attributes.entity_picture)}" data-i="${i}"` : ""} onerror="this.style.visibility='hidden'">` : ""}
        <div class="ph">${hcIcon("cctv")}</div>
        <div class="shade"></div>
        <div class="ctop">${useFrame ? `<span class="live wait">Bild ${hcEsc(this._since(frame.t))}</span>` : streaming ? `<span class="livebox"><span class="live">LIVE</span><button class="stopb" data-action="stop:${i}" aria-label="Livebild beenden">${hcIcon("stop")}</button></span>` : starting ? `<span class="live wait">verbinde …</span>` : "<span></span>"}<span class="cbadges">${bars}${bat === null ? "" : `<span class="bat ${bat <= 20 ? "low" : ""}">${this._fmt(bat, 0)} %</span>`}</span></div>
        <div class="cbot"><div class="cn">${hcEsc(c.name)}</div>
          ${this._evImgs?.[i]?.length
            ? `<button class="evt evlink" data-action="gal:${i}" aria-label="${hcEsc(c.name)}: ${this._evImgs[i].length} Ereignisbilder ansehen">${ev?.on ? `<span class="pulse"></span>` : ""}${hcIcon("images")}<span>${hcEsc(off ? "Kamera aus" : evTxt)}</span><b>${this._evImgs[i].length}</b></button>`
            : `<div class="evt">${ev?.on ? `<span class="pulse"></span>` : ""}${hcIcon(ev?.kind === "person" ? "account" : ev ? "motion" : "clock")}<span>${hcEsc(off ? "Kamera aus" : evTxt)}</span></div>`}</div>
        <div class="play">${hcIcon("play")}</div>
      </div>`;
    }).join("");
    // jüngstes Ereignis über alle Kameras
    const last = cams.map((c) => ({ c, ev: this._event(c.i) })).filter((x) => x.ev).sort((a, b) => b.ev.t - a.ev.t)[0];
    const modes = alarm ? HC_ALARM_MODES.map(([st, label, , ic]) => `<button class="am ${aState === st ? "sel" : ""} ${st}" data-action="alarm:${st}" aria-pressed="${aState === st}">${hcIcon(ic)}<span>${label}</span></button>`).join("") : "";
    const sub = triggered ? "Alarm ausgelöst!" : last ? `Zuletzt: ${last.c.name} – ${last.ev.kind === "person" ? "Person" : last.ev.kind === "motion" ? "Bewegung" : "Aufnahme"}, ${this._since(last.ev.t)}` : `${cams.length} Kameras`;
    return `
      <div class="cw">
        <div class="ctopbar">
          <div><div class="ct">${hcEsc(this._config.title || "Kameras")}</div><div class="cs ${triggered ? "bad" : ""}">${hcEsc(sub)}</div></div>
          ${alarm ? `<div class="amodes ${triggered ? "trig" : ""}">${modes}</div>` : ""}
        </div>
        <div class="grid">${tiles}</div>
        ${this._gallery()}
      </div>`;
  }

  _action(a) {
    if (a.startsWith("live:")) { this._live(Number(a.slice(5))); return; }
    if (a.startsWith("gal:")) { this._gal = { i: Number(a.slice(4)), idx: 0 }; this._last = ""; this._paint(); return; }
    if (a === "galx") { this._gal = null; this._last = ""; this._paint(); return; }
    if (a === "galn" || a === "galp" || a.startsWith("galt:")) {
      const n = (this._evImgs?.[this._gal?.i] || []).length;
      if (!this._gal || !n) return;
      const idx = a === "galn" ? this._gal.idx + 1 : a === "galp" ? this._gal.idx - 1 : Number(a.slice(5));
      this._gal = { ...this._gal, idx: Math.max(0, Math.min(n - 1, idx)) }; this._last = ""; this._paint(); return;
    }
    if (a.startsWith("stop:")) { this._stop(Number(a.slice(5))); return; }
    if (!a.startsWith("alarm:")) return;
    const m = HC_ALARM_MODES.find(([st]) => st === a.slice(6));
    if (!m || !this._map.alarm) return;
    this._hass.callService("alarm_control_panel", m[2], { entity_id: this._map.alarm }).catch((err) => {
      this.dispatchEvent(new CustomEvent("hass-notification", { detail: { message: err?.message || String(err) }, bubbles: true, composed: true }));
    });
  }

  _styles() {
    return `
      ha-card { background: radial-gradient(120% 70% at 10% 0%, #23304f 0%, #121829 60%, #0c111e 100%); color: #e9eefc;
        --hc-fg: #e9eefc; --hc-fg2: #9aa8c7; }
      .cw { padding: 16px; }
      .ctopbar { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 14px; }
      .ct { font-size: 24px; font-weight: 800; } .cs { color: var(--hc-fg2); font-size: 14px; margin-top: 2px; } .cs.bad { color: #ff8a84; font-weight: 700; }
      .amodes { display: flex; gap: 4px; padding: 4px; border-radius: 14px; background: rgba(255,255,255,.07); }
      .amodes.trig { box-shadow: 0 0 0 2px #ff5f57; animation: hc-blink 1s steps(2) infinite; }
      @keyframes hc-blink { 50% { box-shadow: 0 0 0 2px transparent; } }
      .am { display: inline-flex; align-items: center; gap: 6px; padding: 8px 12px; border-radius: 10px; font-size: 13.5px; font-weight: 700; color: #c4cee6; }
      .am .ic { width: 18px; height: 18px; fill: currentColor; }
      .am:hover { background: rgba(255,255,255,.08); }
      .am.sel.disarmed { background: #4b5873; color: #fff; } .am.sel.armed_home { background: #2f7fe0; color: #fff; } .am.sel.armed_away { background: #7a5af5; color: #fff; }
      .grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
      .cam { cursor: pointer; display: block; position: relative; aspect-ratio: 16 / 10; border-radius: 16px; overflow: hidden; background: #1a2238; text-align: left; isolation: isolate; }
      .cam img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; z-index: 1; transition: transform .4s; }
      .cam:hover img { transform: scale(1.04); }
      .cam .ph { position: absolute; inset: 0; display: grid; place-items: center; z-index: 0; }
      .cam .ph .ic { width: 40px; height: 40px; fill: #3a4767; }
      .cam .shade { position: absolute; inset: 0; z-index: 2; background: linear-gradient(180deg, rgba(0,0,0,.55) 0%, rgba(0,0,0,0) 35%, rgba(0,0,0,0) 55%, rgba(0,0,0,.7) 100%); }
      .ctop, .cbot { position: absolute; left: 10px; right: 10px; z-index: 3; display: flex; align-items: center; gap: 6px; }
      .ctop { top: 8px; justify-content: space-between; z-index: 4; } .cbot { bottom: 8px; flex-direction: column; align-items: flex-start; gap: 2px; font-size: 12.5px; font-weight: 600; color: #dfe6f7; }
      .evt { display: flex; align-items: center; gap: 6px; min-width: 0; max-width: 100%; }
      .cn { font-weight: 800; font-size: 15px; text-shadow: 0 1px 3px rgba(0,0,0,.6); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }
      .cbadges { display: inline-flex; align-items: center; gap: 6px; flex: none; }
      .bat, .live { font-size: 11px; font-weight: 800; padding: 2px 6px; border-radius: 6px; background: rgba(0,0,0,.45); }
      .bat.low { background: rgba(217,83,79,.85); } .live { background: #d9534f; letter-spacing: .5px; } .live.wait { background: rgba(0,0,0,.55); font-weight: 600; letter-spacing: 0; }
      .livebox { display: inline-flex; align-items: center; gap: 4px; }
      .stopb { display: inline-grid; place-items: center; width: 30px; height: 26px; position: relative; z-index: 5; border-radius: 6px; background: rgba(0,0,0,.55); cursor: pointer; }
      .stopb .ic { width: 14px; height: 14px; fill: #fff; } .stopb:hover { background: #d9534f; }
      .wbars { display: inline-flex; align-items: flex-end; gap: 1.5px; height: 13px; padding: 2px 4px; border-radius: 6px; background: rgba(0,0,0,.45); }
      .wbars i { width: 3px; border-radius: 1px; background: rgba(255,255,255,.3); } .wbars i.on { background: #fff; }
      .cbot .ic { width: 16px; height: 16px; fill: #dfe6f7; }
      .evt > span:last-child { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .pulse { width: 9px; height: 9px; border-radius: 50%; background: #ff5f57; flex: none; box-shadow: 0 0 0 0 rgba(255,95,87,.7); animation: hc-pulse 1.4s infinite; }
      @keyframes hc-pulse { 70% { box-shadow: 0 0 0 9px rgba(255,95,87,0); } 100% { box-shadow: 0 0 0 0 rgba(255,95,87,0); } }
      .cam.alert { box-shadow: 0 0 0 2px #f0b429; } .cam.alert.person { box-shadow: 0 0 0 2px #ff5f57; }
      .cam.off img { filter: grayscale(1) brightness(.5); } .cam.off .cbot { color: #9aa8c7; }
      .play { position: absolute; inset: 0; z-index: 3; display: grid; place-items: center; opacity: 0; transition: opacity .2s; pointer-events: none; }
      .play .ic { width: 44px; height: 44px; fill: #fff; padding: 10px; border-radius: 50%; background: rgba(0,0,0,.45); }
      .cam:hover .play, .cam:focus-visible .play { opacity: 1; }
      .hint { color: #7d8aa8; font-size: 12px; margin-top: 10px; text-align: center; }
      .cw { position: relative; }
      .evlink { display: flex; align-items: center; gap: 6px; max-width: calc(100% + 12px); box-sizing: border-box; text-align: left; position: relative; z-index: 5; margin: 0 -6px -3px; padding: 3px 6px; border-radius: 8px; background: rgba(0,0,0,.45); color: #fff; font-size: 12.5px; font-weight: 600; cursor: pointer; }
      .evlink span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0; flex: 1; }
      .evlink b { flex: none; min-width: 18px; padding: 0 5px; border-radius: 6px; background: #2f7fe0; font-size: 11px; line-height: 17px; text-align: center; }
      .evlink:hover { background: #2f7fe0; } .evlink:hover b { background: rgba(255,255,255,.25); }
      .live { white-space: nowrap; }
      .evb { position: absolute; right: 8px; bottom: 8px; z-index: 5; display: inline-flex; align-items: center; gap: 4px; padding: 4px 8px; border-radius: 8px; background: rgba(0,0,0,.55); color: #fff; font-size: 12px; font-weight: 800; }
      .evb .ic { width: 15px; height: 15px; fill: #fff; } .evb:hover { background: #2f7fe0; }
      .gal { position: absolute; inset: 0; z-index: 10; display: flex; flex-direction: column; gap: 10px; padding: 14px; border-radius: inherit;
        background: rgba(10,14,26,.96); backdrop-filter: blur(6px); }
      .galtop { display: flex; justify-content: space-between; align-items: center; gap: 10px; }
      .galtop b { display: block; font-size: 18px; } .galtop span { color: var(--hc-fg2); font-size: 13px; }
      .galx { display: grid; place-items: center; width: 36px; height: 36px; border-radius: 50%; background: rgba(255,255,255,.1); }
      .galx .ic { width: 20px; height: 20px; fill: #fff; } .galx:hover { background: rgba(255,255,255,.2); }
      .galimg { position: relative; flex: 1; min-height: 0; display: grid; place-items: center; border-radius: 12px; overflow: hidden; background: #000; }
      .galimg img { max-width: 100%; max-height: 100%; object-fit: contain; display: block; }
      .galnav { position: absolute; top: 50%; transform: translateY(-50%); display: grid; place-items: center; width: 38px; height: 38px; border-radius: 50%; background: rgba(0,0,0,.55); }
      .galnav .ic { width: 26px; height: 26px; fill: #fff; } .galnav:hover { background: #2f7fe0; }
      .galnav.l { left: 8px; } .galnav.r { right: 8px; }
      .galthumbs { display: flex; gap: 6px; overflow-x: auto; padding-bottom: 2px; flex: none; }
      .galthumbs button { position: relative; flex: none; width: 74px; aspect-ratio: 16 / 10; border-radius: 8px; overflow: hidden; opacity: .6; outline: 2px solid transparent; }
      .galthumbs button.sel { opacity: 1; outline-color: #2f7fe0; } .galthumbs button:hover { opacity: 1; }
      .galthumbs img { width: 100%; height: 100%; object-fit: cover; display: block; }
      .galthumbs span { position: absolute; left: 3px; bottom: 2px; font-size: 10px; font-weight: 800; text-shadow: 0 1px 2px #000; }
      @media (max-width: 380px) { .grid { grid-template-columns: 1fr; } }
      @media (prefers-reduced-motion: reduce) { .pulse, .amodes.trig { animation: none; } }`;
  }
}

// ---------------------------------------------------------------------------
// Saugroboter (Integrationen eufy_clean_local, robovac_mqtt und andere vacuum.-Geräte)
// ---------------------------------------------------------------------------
const HC_VAC_ROLES = {
  battery: /^sensor\..*_battery(_level)?$/, status: /^sensor\..*_(task_)?status$/, error: /^sensor\..*_error(_message)?$/,
  warning: /^sensor\..*_warning$/, area: /^sensor\.(?!.*_total_).*_cleaning_area$/, time: /^sensor\.(?!.*_total_).*_cleaning_time$/,
  total_count: /^sensor\..*_total_cleanings$/, total_area: /^sensor\..*_total_cleaning_area$/, total_time: /^sensor\..*_total_cleaning_time$/,
  filter: /^sensor\..*_filter_remaining$/, side_brush: /^sensor\..*_side_brush_remaining$/, rolling_brush: /^sensor\..*_rolling_brush_remaining$/,
  dust_bag: /^sensor\..*_dust_bag_remaining$/, mop: /^sensor\..*_mop(_pad)?_remaining$/, charging: /^binary_sensor\..*_charging$/,
  map: /^image\..*_map$/, live_map: /^camera\..*_map$/, clean_type: /^select\..*_cleaning_type$/, find: /^switch\..*_find_robot$/,
  empty: /^button\..*_empty_dust$/,
};
const HC_VAC_PARTS = [["filter", "Filter"], ["side_brush", "Seitenbürste"], ["rolling_brush", "Hauptbürste"], ["dust_bag", "Staubbeutel"], ["mop", "Wischpad"]];
const HC_FAN = { no_suction: "Aus", quiet: "Leise", eco: "Eco", low: "Leise", standard: "Standard", normal: "Standard", medium: "Mittel", turbo: "Turbo", boost_iq: "BoostIQ", boostiq: "BoostIQ", high: "Hoch", max: "Max" };
const HC_FAN_ORDER = ["no_suction", "quiet", "low", "eco", "standard", "normal", "medium", "boost_iq", "boostiq", "turbo", "high", "max"];
const HC_CLEAN_TYPES = { vacuum: "Saugen", mop: "Wischen", "vacuum and mop": "Beides", "vacuum then mop": "Erst saugen" };
const HC_ROOM_COLORS = ["#4f8ef7", "#f29d38", "#3bb273", "#b46ee0", "#ec6a66", "#2fb3c6", "#8c7df2", "#d4a72c"];
const HC_VAC_STATES = { docked: "In der Station", cleaning: "Saugt", returning: "Fährt zur Station", paused: "Pausiert", idle: "Bereit", error: "Störung", unavailable: "Nicht erreichbar" };
const hcSlug = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ß/g, "ss").replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
const hcNoError = (s) => !s || /^(none|no error|no warning|ok|0|unknown|unavailable|kein.*)$/i.test(String(s).trim());

class HcVacuumCard extends HcBaseCard {
  static getStubConfig(hass) {
    const id = hass && Object.keys(hass.states).find((e) => e.startsWith("vacuum."));
    return id ? { entity: id } : {};
  }
  static getConfigElement() { return document.createElement("hc-vacuum-card-editor"); }
  _emptyText() { return "Kein Saugroboter gefunden. Im YAML-Editor entity: vacuum.… angeben."; }
  getCardSize() { return 10; }

  _discover() {
    const hass = this._hass, c = this._config;
    const vac = c.entity || Object.keys(hass.states).find((id) => id.startsWith("vacuum."));
    if (!vac || !hass.states[vac]) return;
    const reg = hass.entities?.[vac];
    const own = reg?.device_id ? Object.values(hass.entities).filter((e) => e.device_id === reg.device_id && !e.hidden && !e.disabled_by) : [];
    const map = { vac };
    for (const [role, re] of Object.entries(HC_VAC_ROLES)) {
      const hit = own.find((e) => re.test(e.entity_id));
      if (hit) map[role] = hit.entity_id;
    }
    if (!map.battery) {
      const b = own.find((e) => e.entity_id.startsWith("sensor.") && hass.states[e.entity_id]?.attributes.device_class === "battery");
      if (b) map.battery = b.entity_id;
    }
    for (const k of ["map", "live_map"]) if (c[k]) map[k] = c[k];
    // Raumtasten (button.…_clean_<raum>) den Räumen des Roboters zuordnen: erst über den Namen, Rest über die Reihenfolge
    const rooms = (hass.states[vac].attributes.rooms || []).map((r) => (typeof r === "string" ? { name: r } : r)).filter((r) => r.name);
    const btns = own.filter((e) => /^button\..*_clean_/.test(e.entity_id) && !/_clean_(spot|all|home)$/.test(e.entity_id)).map((e) => e.entity_id);
    const cfgRooms = c.rooms || {};
    const used = new Set();
    rooms.forEach((r) => {
      const want = cfgRooms[r.name];
      const hit = want || btns.find((b) => !used.has(b) && b.endsWith(`_clean_${hcSlug(r.name)}`));
      if (hit) { r.button = hit; used.add(hit); }
    });
    const restR = rooms.filter((r) => !r.button), restB = btns.filter((b) => !used.has(b));
    if (restR.length === 1 && restB.length === 1) restR[0].button = restB[0];
    this._rooms = rooms.filter((r) => r.button || r.id !== undefined);
    this._deviceId = reg?.device_id;
    this._map = map;
    this._loadAspect();
  }

  // Seitenverhältnis des Kartenbilds, damit die Raumumrisse (0…1) nicht verzerrt werden
  _loadAspect() {
    const st = this._st("map");
    const src = st?.attributes.entity_picture;
    if (!src || this._aspectSrc === src.split("?")[0]) return;
    this._aspectSrc = src.split("?")[0];
    const img = new Image();
    img.onload = () => { if (img.naturalWidth) { this._aspect = img.naturalHeight / img.naturalWidth; this._last = ""; this._paint(); } };
    img.src = src;
  }

  _shapes() {
    const shapes = this._st("map")?.attributes.room_shapes;
    return Array.isArray(shapes) ? shapes.filter((s) => Array.isArray(s.points) && s.points.length > 2) : [];
  }

  _vstate() {
    const st = this._st("vac");
    if (!st || st.state === "unavailable") return "unavailable";
    if (!hcNoError(this._st("error")?.state) && st.state !== "docked") return "error";
    return st.state;
  }

  _fmtMin(m) {
    if (m === null || !Number.isFinite(m)) return "–";
    if (m < 60) return `${Math.round(m)} min`;
    return `${Math.floor(m / 60)} h ${String(Math.round(m % 60)).padStart(2, "0")}`;
  }

  _render() {
    const vac = this._st("vac");
    const a = vac?.attributes || {};
    const state = this._vstate();
    const feat = a.supported_features || 0;
    const battery = this._num("battery") ?? (Number.isFinite(a.battery_level) ? a.battery_level : null);
    const charging = this._on("charging") === true || /charg/i.test(this._st("status")?.state || a.status || "") ;
    const err = this._st("error")?.state, warn = this._st("warning")?.state;
    // aktuelle Reinigung (wächst) bzw. letzte Reinigung; Geräte ohne Werte (0) zeigen beim Saugen die Zeit seit Start
    let area = this._num("area") ?? (Number.isFinite(a.cleaning_area) ? a.cleaning_area : null);
    let time = this._num("time") ?? (Number.isFinite(a.cleaning_time) ? a.cleaning_time / (a.cleaning_time > 600 ? 60 : 1) : null);
    const startedAt = vac && vac.state === "cleaning" ? Date.parse(vac.last_changed) : NaN;
    if (!this._map.time && !time && Number.isFinite(startedAt)) time = Math.max(0, Math.floor((Date.now() - startedAt) / 60000));
    else if (!this._map.time && !time) time = null;
    if (!this._map.area && !area) area = null;
    const since = vac ? Date.parse(vac.last_changed) : NaN;
    const busy = state === "cleaning" || state === "returning";
    const active = this._roomRun && Date.now() - this._roomRun.t < 4 * 3600e3 && busy ? this._roomRun.name : null;
    // Kopfzeile
    let head = HC_VAC_STATES[state] || state;
    if (state === "cleaning" && active) head = `Saugt ${active}`;
    let sub = "";
    if (state === "docked") sub = charging && battery !== null && battery < 100 ? "lädt" : battery === 100 ? "voll geladen" : "";
    else if (state === "cleaning") sub = Number.isFinite(since) ? `seit ${this._clock(since)} Uhr` : "";
    else if (state === "error") sub = hcNoError(err) ? "" : err;
    else if (state === "paused" || state === "idle") sub = Number.isFinite(since) ? `seit ${this._clock(since)} Uhr` : "";
    if (a.fan_speed && state !== "error") sub += `${sub ? " · " : ""}Saugkraft ${this._fanLabel(a.fan_speed)}`;
    // Bedienung
    const can = (bit) => (feat & bit) !== 0;
    const ctl = [];
    if (state === "cleaning") ctl.push(can(4) ? ["pause", "pause", "Pause", "main"] : ["stop", "stop", "Stopp", "main"]);
    else ctl.push(["start", "play", state === "paused" ? "Weiter" : "Saugen", "main"]);
    if (state === "cleaning" || state === "paused" || state === "returning") { if (can(8)) ctl.push(["stop", "stop", "Stopp", ""]); }
    if (can(16)) ctl.push(["home", "dock", "Station", state === "returning" || state === "docked" ? "dim" : ""]);
    if (this._map.find || can(512)) ctl.push(["locate", "bell", "Finden", ""]);
    if (this._map.empty) ctl.push(["empty", "trash", "Entleeren", state === "docked" ? "" : "dim"]);
    const controls = ctl.map(([act, ic, label, cls]) => `<button class="vbtn ${cls}" data-action="${act}" ${cls === "dim" ? "disabled" : ""}><span class="vic">${hcIcon(ic)}</span><span>${label}</span></button>`).join("");
    // Saugkraft & Reinigungsart
    const fans = [...(a.fan_speed_list || [])].filter((f) => hcSlug(f) !== "no_suction" || f === a.fan_speed).sort((x, y) => this._fanIdx(x) - this._fanIdx(y));
    const fanRow = fans.length && can(32) ? `<div class="seg" role="group" aria-label="Saugkraft">${fans.map((f) => `<button class="${f === a.fan_speed ? "sel" : ""}" data-action="fan:${hcEsc(f)}" aria-pressed="${f === a.fan_speed}">${hcEsc(this._fanLabel(f))}</button>`).join("")}</div>` : "";
    const ct = this._st("clean_type");
    const typeRow = ct && (ct.attributes.options || []).length ? `<div class="seg type" role="group" aria-label="Reinigungsart">${ct.attributes.options.map((o) => `<button class="${o === ct.state ? "sel" : ""}" data-action="type:${hcEsc(o)}" aria-pressed="${o === ct.state}">${hcEsc(HC_CLEAN_TYPES[o.toLowerCase()] || o)}</button>`).join("")}</div>` : "";
    // Verschleißteile
    const parts = HC_VAC_PARTS.filter(([k]) => this._map[k]).map(([k, label]) => {
      const v = this._num(k);
      const col = v === null ? "var(--hc-track)" : v > 30 ? "var(--hc-green)" : v > 10 ? "var(--hc-amber)" : "var(--hc-red)";
      return `<button class="part click" data-more="${k}" aria-label="${label}: ${this._fmt(v)} %"><div class="pl"><span>${label}</span><b>${this._fmt(v)} %</b></div><div class="pbar"><i style="width:${Math.max(0, Math.min(100, v ?? 0))}%;background:${col}"></i></div></button>`;
    }).join("");
    const totals = [];
    if (this._map.total_count) totals.push(`${this._fmt(this._num("total_count"))} Reinigungen`);
    if (this._map.total_area) totals.push(`${this._fmt(this._num("total_area"))} m²`);
    if (this._map.total_time) totals.push(`${this._fmt(this._num("total_time"))} h`);
    const warnTxt = !hcNoError(warn) ? warn : null;
    const errTxt = state !== "error" && !hcNoError(err) ? err : null;
    const batCls = battery === null ? "" : battery <= 20 ? "red" : battery <= 40 ? "amber" : "green";
    const hero = this._heroVac(state, charging, battery);
    this._parts = { top: hero.top, scene: hero.scene };
    return `
      <div class="main">
        <div class="head ${state === "error" || state === "unavailable" ? "bad" : ""}">${hcEsc(head)}</div>
        <div class="sub">${hcEsc(sub)}</div>
        <div class="vstats">
          <button class="vs click" data-more="${this._map.battery ? "battery" : "vac"}"><b class="${batCls}">${battery === null ? "–" : this._fmt(battery)}<small>%</small></b><span>Akku${charging && state === "docked" ? " · lädt" : ""}</span></button>
          <button class="vs click" data-more="${this._map.area ? "area" : "vac"}"><b>${area === null ? "–" : `${this._fmt(area)}<small>m²</small>`}</b><span>${busy ? "Fläche jetzt" : "letzte Fläche"}</span></button>
          <button class="vs click" data-more="${this._map.time ? "time" : "vac"}"><b>${time === null ? "–" : `${this._fmt(time)}<small>min</small>`}</b><span>${busy ? "Dauer jetzt" : "letzte Dauer"}</span></button>
        </div>
        <div class="vctl">${controls}</div>
        ${fanRow ? `<div class="lbl">Saugkraft</div>${fanRow}` : ""}
        ${typeRow ? `<div class="lbl">Reinigungsart</div>${typeRow}` : ""}
        ${this._roomsHtml(active, busy)}
        ${parts ? `<div class="lbl">Verschleißteile <span>verbleibend</span></div><div class="parts">${parts}</div>` : ""}
      </div>
      ${totals.length || warnTxt || errTxt ? `<div class="foot">
        ${errTxt ? `<span class="warn">${hcIcon("alert")}${hcEsc(errTxt)}</span>` : ""}
        ${warnTxt ? `<span class="warn">${hcIcon("alert")}${hcEsc(warnTxt)}</span>` : ""}
        ${totals.length ? `<span>${hcIcon("chart")}Insgesamt ${hcEsc(totals.join(" · "))}</span>` : ""}</div>` : ""}`;
  }

  _fanIdx(f) { const i = HC_FAN_ORDER.indexOf(hcSlug(f)); return i < 0 ? 50 : i; }
  _fanLabel(f) { return HC_FAN[hcSlug(f)] || String(f).replace(/_/g, " "); }

  // Räume: Grundriss aus den Raumumrissen der Karte (antippen = Raum saugen), sonst Raumtasten
  _roomsHtml(active, busy) {
    const rooms = (this._rooms || []).filter((r) => r.button);
    const shapes = this._shapes();
    // Kartenbild: beim Saugen die Live-Karte (mit Roboterposition), sonst das gespeicherte Bild
    const live = this._st("live_map"), still = this._st("map");
    const mapSt = (busy && live?.attributes.entity_picture ? live : null) || (still?.attributes.entity_picture ? still : live);
    const hasImg = !!mapSt?.attributes.entity_picture;
    if (!rooms.length && !hasImg) return "";
    const color = (i) => HC_ROOM_COLORS[i % HC_ROOM_COLORS.length];
    const mode = this._mapMode || (this._config.map_style === "plan" ? "plan" : "image");
    const showImg = hasImg && (mode === "image" || !shapes.length);
    const toggle = hasImg && shapes.length ? `<button class="mtog" data-action="mapimg">${hcIcon("map")}${showImg ? "Grundriss" : "Kartenbild"}</button>` : "";
    let body = "";
    if (showImg) {
      const src = `${mapSt.attributes.entity_picture}${mapSt.entity_id.startsWith("image.") ? `&t=${encodeURIComponent(mapSt.state)}` : `&t=${Math.floor(Date.now() / 15000)}`}`;
      // Raumumrisse liegen unsichtbar über dem Bild (gleiche Koordinaten 0…1) – antippen saugt den Raum
      const W = 1000, H = 1000 * (this._aspect || 1);
      const ov = shapes.map((s, i) => {
        const room = rooms.find((r) => (s.id !== undefined && r.id === s.id) || r.name === s.name);
        if (!room) return "";
        const d = `M${s.points.map((p) => `${(p[0] * W).toFixed(1)} ${(p[1] * H).toFixed(1)}`).join("L")}Z`;
        return `<g class="room ov tap ${active && s.name === active ? "on" : ""}" style="--rc:${color(i)}" data-action="room:${rooms.indexOf(room)}" role="button" tabindex="0" aria-label="${hcEsc(s.name)} saugen"><path d="${d}"/></g>`;
      }).join("");
      this._mapSrc = src;
      body = `<div class="mimg" data-map="1">${ov ? `<svg viewBox="0 0 ${W} ${H.toFixed(0)}" preserveAspectRatio="none">${ov}</svg>` : ""}</div>`;
    } else if (shapes.length) {
      const asp = this._aspect || 1;
      const W = 1000, H = 1000 * asp;
      const all = shapes.flatMap((s) => s.points);
      const xs = all.map((p) => p[0] * W), ys = all.map((p) => p[1] * H);
      const pad = 30;
      const vb = [Math.min(...xs) - pad, Math.min(...ys) - pad, Math.max(...xs) - Math.min(...xs) + 2 * pad, Math.max(...ys) - Math.min(...ys) + 2 * pad];
      const polys = shapes.map((s, i) => {
        const room = rooms.find((r) => (s.id !== undefined && r.id === s.id) || r.name === s.name);
        const pts = this._smooth(s.points.map((p) => [p[0] * W, p[1] * H]));
        const d = `M${pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("L")}Z`;
        const [cx, cy] = this._centroid(pts);
        const on = active && s.name === active;
        const ri = rooms.indexOf(room);
        return `<g class="room ${room ? "tap" : ""} ${on ? "on" : ""}" style="--rc:${color(i)}" ${room ? `data-action="room:${ri}" role="button" tabindex="0" aria-label="${hcEsc(s.name)} saugen"` : ""}>
          <path d="${d}"/><text x="${cx.toFixed(0)}" y="${cy.toFixed(0)}">${hcEsc(s.name)}</text></g>`;
      }).join("");
      body = `<svg class="fplan" viewBox="${vb.map((v) => v.toFixed(0)).join(" ")}" role="img" aria-label="Grundriss">${polys}</svg>`;
    }
    const chips = rooms.length && (!shapes.length || showImg) ? `<div class="rchips">${rooms.map((r, i) => {
      const si = shapes.findIndex((s) => (s.id !== undefined && s.id === r.id) || s.name === r.name);
      return `<button class="rchip ${active === r.name ? "on" : ""}" data-action="room:${i}" style="--rc:${color(si < 0 ? i : si)}"><i></i>${hcEsc(r.name)}</button>`;
    }).join("")}</div>` : "";
    return `<div class="msec"><div class="lbl">${rooms.length ? "Räume" : "Karte"} <span>${busy || !rooms.length ? "" : "antippen zum Saugen"}</span>${toggle}</div>${body}${chips}</div>`;
  }

  // Treppenkanten der Raumumrisse runden (Chaikin, zwei Durchgänge)
  _smooth(pts) {
    let p = pts;
    for (let k = 0; k < 2; k++) {
      const out = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        out.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
      }
      p = out;
    }
    return p;
  }

  _centroid(p) {
    let a = 0, x = 0, y = 0;
    for (let i = 0; i < p.length; i++) {
      const [x0, y0] = p[i], [x1, y1] = p[(i + 1) % p.length];
      const f = x0 * y1 - x1 * y0;
      a += f; x += (x0 + x1) * f; y += (y0 + y1) * f;
    }
    if (Math.abs(a) < 1e-6) return p[0];
    return [x / (3 * a), y / (3 * a)];
  }

  // Bühne: Boden, Ladestation, Roboter von oben – fährt Bahnen beim Saugen, steht in der Station beim Laden
  _heroVac(state, charging, battery) {
    const name = this._config.title || this._devName(this._st("vac")?.attributes.friendly_name || "Saugroboter");
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const lane = "M70 138 H270 V112 H70 V86 H270 V60 H70 Z";
    let pos = "", motion = "";
    if (state === "cleaning" && !reduce) motion = `<animateMotion dur="22s" repeatCount="indefinite" rotate="auto" path="${lane}"/>`;
    else if (state === "cleaning") pos = "translate(200 100)";
    else if (state === "returning" && !reduce) motion = `<animateMotion dur="5s" repeatCount="indefinite" rotate="auto" path="M150 100 H300"/>`;
    else if (state === "docked") pos = "translate(306 100) rotate(180)";
    else pos = `translate(175 100) rotate(${state === "error" ? 25 : -12})`;
    const spin = state === "cleaning";
    const led = state === "error" ? "#ff5f57" : state === "cleaning" ? "#4aa3ff" : charging ? "#3ddc84" : "#cfd8e3";
    const brush = (x, y) => `<g transform="translate(${x} ${y})"><g class="sbr ${spin ? "spin" : ""}"><circle r="11" fill="none"/><path d="M0 0 L0 -11 M0 0 L9.5 5.5 M0 0 L-9.5 5.5"/></g></g>`;
    const charge = state === "docked" && charging && (battery === null || battery < 100);
    const top = `<div class="hero__title">${hcEsc(name)}</div>${this._pill(6 * 3600e3, state === "unavailable" || state === "error")}`;
    return { top, scene: `
        <svg class="scene" viewBox="0 0 400 170" role="img" aria-label="${hcEsc(HC_VAC_STATES[state] || state)}">
          <defs>
            <radialGradient id="vbody" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#e3e8ef"/><stop offset="1" stop-color="#c3ccd8"/></radialGradient>
            <linearGradient id="vdock" x1="0" x2="1"><stop offset="0" stop-color="#3a4352"/><stop offset="1" stop-color="#232a35"/></linearGradient>
          </defs>
          ${[70, 98, 126, 154].map((y, i) => `<path class="plank" d="M0 ${y} H400 M${[120, 70, 170, 30][i]} ${y} v-28 M${[120, 70, 170, 30][i] + 190} ${y} v-28"/>`).join("")}
          ${state === "cleaning" ? `<path class="lane" d="${lane}"/><path class="flow on lanef" d="${lane}"/>` : ""}
          <g class="dock">
            <rect x="338" y="56" width="40" height="88" rx="10" fill="url(#vdock)"/>
            <rect x="330" y="84" width="10" height="32" rx="3" class="pad"/>
            <circle cx="358" cy="74" r="4" class="dled ${charge ? "pulse" : ""}" style="fill:${charging ? "#3ddc84" : "#9aa6b4"}"/>
            ${charge ? `<path class="bolt" d="M361 96 l-7 12 h5 l-3 10 l8 -13 h-5 l3 -9 z"/>` : ""}
          </g>
          <g class="bot ${state === "error" ? "err" : ""} ${motion ? "moving" : ""}" ${pos ? `transform="${pos}"` : ""}>
            ${motion}
            <ellipse cx="2" cy="4" rx="33" ry="32" class="shadow"/>
            ${state === "error" ? `<circle r="38" class="ering"/>` : ""}
            <circle r="31" fill="url(#vbody)" class="body"/>
            <path class="bumper" d="M14 -27 A31 31 0 0 1 14 27"/>
            <circle r="21" class="ring"/>
            <circle cx="-6" cy="0" r="9" class="lidar"/><circle cx="-8" cy="-2" r="3" class="lidar2"/>
            <circle cx="12" cy="0" r="2.6" style="fill:${led}" class="led"/>
            ${brush(20, -21)}
          </g>
        </svg>` };
  }

  // Teile einzeln erneuern: die Bühne (Animation) und das Kartenbild nur, wenn sich wirklich etwas ändert –
  // sonst springt der fahrende Roboter bei jeder Aktualisierung an den Anfang und das Bild flackert
  _paint() {
    if (!this.shadowRoot || !this._config) return;
    if (!this._hass || !this._map) { this._skel = null; super._paint(); return; }
    if (this._last === "" || !this._skel || this._skel.getRootNode() !== this.shadowRoot) {
      this.shadowRoot.innerHTML = `<style>${HC_STYLES}${this._styles()}</style><ha-card><div class="hero vacx light"><div class="hero__top"></div><div class="vscene"></div></div><div class="vbody"></div></ha-card>`;
      this._skel = this.shadowRoot.querySelector("ha-card");
      this._pc = {};
      this._last = "x";
    }
    const body = this._render();
    const parts = { ".hero__top": this._parts.top, ".vscene": this._parts.scene, ".vbody": body };
    for (const [sel, html] of Object.entries(parts)) {
      if (this._pc[sel] === html) continue;
      this._pc[sel] = html;
      this._skel.querySelector(sel).innerHTML = html;
    }
    this._placeMap();
  }

  // Kartenbild bleibt dasselbe Element; ein neues Bild wird erst vorgeladen und dann getauscht
  _placeMap() {
    const holder = this._skel.querySelector(".mimg[data-map]");
    if (!holder || !this._mapSrc) return;
    if (!this._mapImg) { this._mapImg = document.createElement("img"); this._mapImg.alt = "Karte"; }
    if (this._mapImg.parentNode !== holder) holder.insertBefore(this._mapImg, holder.firstChild);
    const src = this._mapSrc;
    if (this._mapWant === src) return;
    this._mapWant = src;
    const pre = new Image();
    pre.onload = () => { if (this._mapWant === src) this._mapImg.src = src; };
    pre.onerror = () => { if (!this._mapImg.getAttribute("src")) { const s = holder.closest(".msec"); if (s) s.style.display = "none"; } };
    pre.src = src;
  }

  _call(domain, service, data) {
    return this._hass.callService(domain, service, data).catch((err) => {
      this.dispatchEvent(new CustomEvent("hass-notification", { detail: { message: err?.message || String(err) }, bubbles: true, composed: true }));
    });
  }

  _action(a) {
    const vac = this._map.vac;
    if (a === "start") this._call("vacuum", "start", { entity_id: vac });
    else if (a === "pause") this._call("vacuum", "pause", { entity_id: vac });
    else if (a === "stop") this._call("vacuum", "stop", { entity_id: vac });
    else if (a === "home") this._call("vacuum", "return_to_base", { entity_id: vac });
    else if (a === "locate") {
      if (this._map.find) this._call("switch", "turn_on", { entity_id: this._map.find });
      else this._call("vacuum", "locate", { entity_id: vac });
    } else if (a === "empty") this._call("button", "press", { entity_id: this._map.empty });
    else if (a === "mapimg") {
      const cur = this._mapMode || (this._config.map_style === "plan" ? "plan" : "image");
      this._mapMode = cur === "plan" ? "image" : "plan"; this._last = ""; this._paint();
    }
    else if (a.startsWith("fan:")) this._call("vacuum", "set_fan_speed", { entity_id: vac, fan_speed: a.slice(4) });
    else if (a.startsWith("type:")) this._call("select", "select_option", { entity_id: this._map.clean_type, option: a.slice(5) });
    else if (a.startsWith("room:")) {
      const r = (this._rooms || []).filter((x) => x.button)[Number(a.slice(5))];
      if (!r || !window.confirm(`${r.name} jetzt saugen?`)) return;
      this._roomRun = { name: r.name, t: Date.now() };
      this._call("button", "press", { entity_id: r.button });
    }
  }

  setConfig(config) {
    super.setConfig(config);
    if (!this._keys) {
      this._keys = true;
      this.shadowRoot.addEventListener("keydown", (ev) => {
        const g = ev.composedPath().find((n) => n.classList?.contains("tap"));
        if (g && (ev.key === "Enter" || ev.key === " ")) { ev.preventDefault(); this._action(g.dataset.action); }
      });
    }
  }

  _styles() {
    return `
      .hero.vacx { background: linear-gradient(180deg, #dce6f1 0%, #e9eff5 70%, #eef2f6 100%); }
      .scene .plank { fill: none; stroke: rgba(110,125,150,.10); stroke-width: 1.2; }
      .scene .lane { fill: none; stroke: rgba(74,163,255,.13); stroke-width: 40; stroke-linejoin: round; stroke-linecap: round; }
      .scene .lanef { --c: #4aa3ff; stroke-width: 3; }
      .scene .pad { fill: #9aa6b4; }
      .scene .dled.pulse { animation: hc-vblink 1.6s ease-in-out infinite; }
      @keyframes hc-vblink { 50% { opacity: .25; } }
      .scene .bolt { fill: #3ddc84; }
      .scene .shadow { fill: rgba(30,45,70,.16); }
      .scene .body { stroke: #aeb8c5; stroke-width: 1.5; }
      .scene .bumper { fill: none; stroke: #3a4352; stroke-width: 4.5; stroke-linecap: round; }
      .scene .ring { fill: none; stroke: rgba(40,55,75,.09); stroke-width: 1.5; }
      .scene .bot.moving { animation: hc-vfade .5s ease-out; } @keyframes hc-vfade { from { opacity: 0; } }
      .scene .lidar { fill: #2b3240; } .scene .lidar2 { fill: rgba(255,255,255,.35); }
      .scene .sbr path { stroke: #5c6879; stroke-width: 2; stroke-linecap: round; }
      .scene .sbr { transform-box: fill-box; transform-origin: center; } .scene .sbr.spin { animation: hc-spin .35s linear infinite; }
      .scene .ering { fill: none; stroke: #ff5f57; stroke-width: 3; animation: hc-vblink 1s steps(2) infinite; }
      @keyframes hc-spin { to { transform: rotate(360deg); } }
      .head.bad { color: var(--hc-red); }
      .vstats { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; margin: 16px 0 14px; }
      .vs { display: flex; flex-direction: column; gap: 4px; padding: 12px 12px 10px; border-radius: 14px; background: var(--hc-tile); text-align: left; }
      .vs b { font-size: 24px; font-weight: 800; line-height: 1.05; } .vs small { font-size: 13px; color: var(--hc-fg2); font-weight: 600; margin-left: 2px; }
      .vs b.green { color: var(--hc-green); } .vs b.amber { color: var(--hc-amber); } .vs b.red { color: var(--hc-red); }
      .vs span { color: var(--hc-fg2); font-size: 13px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .vctl { display: flex; gap: 8px; margin-bottom: 6px; }
      .vbtn { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 10px 4px; border-radius: 14px; background: var(--hc-tile); font-size: 13px; font-weight: 600; transition: background .15s, transform .1s; }
      .vbtn:hover { background: color-mix(in srgb, var(--hc-blue) 14%, transparent); }
      .vbtn:active { transform: scale(.96); }
      .vbtn .vic { display: grid; place-items: center; width: 36px; height: 36px; border-radius: 50%; background: color-mix(in srgb, var(--hc-fg) 8%, transparent); }
      .vbtn .vic .ic { width: 20px; height: 20px; }
      .vbtn.main { flex: 1.4; background: var(--hc-blue); color: #fff; } .vbtn.main .vic { background: rgba(255,255,255,.2); }
      .vbtn.main:hover { background: #2a71c9; }
      .vbtn.dim { opacity: .4; cursor: default; } .vbtn.dim:hover { background: var(--hc-tile); }
      .lbl { display: flex; align-items: center; gap: 8px; color: var(--hc-fg2); font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: .4px; margin: 16px 0 8px; }
      .lbl span { text-transform: none; letter-spacing: 0; font-weight: 500; opacity: .85; }
      .seg { display: flex; gap: 3px; padding: 3px; border-radius: 12px; background: var(--hc-tile); }
      .seg button { flex: 1; padding: 8px 2px; border-radius: 9px; font-size: 13px; font-weight: 600; color: var(--hc-fg2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .seg button:hover { color: var(--hc-fg); }
      .seg button.sel { background: var(--ha-card-background, var(--card-background-color, #fff)); color: var(--hc-blue); box-shadow: 0 1px 3px rgba(0,0,0,.15); }
      .seg.type button.sel { color: #0f9b8e; }
      .mtog { margin-left: auto; display: inline-flex; align-items: center; gap: 5px; text-transform: none; letter-spacing: 0; font-size: 12.5px; font-weight: 600; color: var(--hc-blue); padding: 3px 8px; border-radius: 8px; }
      .mtog .ic { width: 16px; height: 16px; } .mtog:hover { background: color-mix(in srgb, var(--hc-blue) 12%, transparent); }
      .fplan { display: block; width: 100%; height: auto; max-height: 300px; }
      .room path { fill: color-mix(in srgb, var(--rc) 22%, transparent); stroke: var(--rc); stroke-width: 6; stroke-linejoin: round; transition: fill .15s; }
      .room text { font-size: 38px; font-weight: 700; fill: var(--hc-fg); text-anchor: middle; dominant-baseline: middle; pointer-events: none; paint-order: stroke; stroke: var(--ha-card-background, var(--card-background-color, #fff)); stroke-width: 8px; stroke-linejoin: round; }
      .room.tap { cursor: pointer; } .room.tap:hover path, .room.tap:focus-visible path { fill: color-mix(in srgb, var(--rc) 42%, transparent); }
      .room:focus { outline: none; }
      .room.on path { fill: color-mix(in srgb, var(--rc) 55%, transparent); animation: hc-vroom 1.6s ease-in-out infinite; }
      @keyframes hc-vroom { 50% { fill: color-mix(in srgb, var(--rc) 25%, transparent); } }
      .mimg { position: relative; border-radius: 14px; overflow: hidden; background: #fff; max-width: 420px; margin: 0 auto; }
      .mimg img { display: block; width: 100%; height: auto; }
      .mimg svg { position: absolute; inset: 0; width: 100%; height: 100%; }
      .room.ov path { fill: transparent; stroke: none; }
      .room.ov.tap:hover path, .room.ov.tap:focus-visible path { fill: color-mix(in srgb, var(--rc) 28%, transparent); stroke: var(--rc); stroke-width: 4; }
      .room.ov.on path { fill: color-mix(in srgb, var(--rc) 35%, transparent); stroke: var(--rc); stroke-width: 4; }
      .rchips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 10px; }
      .rchip { display: inline-flex; align-items: center; gap: 7px; padding: 7px 12px; border-radius: 999px; background: var(--hc-tile); font-size: 13.5px; font-weight: 600; }
      .rchip i { width: 9px; height: 9px; border-radius: 50%; background: var(--rc); }
      .rchip:hover { background: color-mix(in srgb, var(--rc) 18%, transparent); } .rchip.on { background: var(--rc); color: #fff; } .rchip.on i { background: #fff; }
      .parts { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 8px; }
      .part { display: block; padding: 10px 12px; border-radius: 12px; background: var(--hc-tile); text-align: left; }
      .pl { display: flex; justify-content: space-between; font-size: 13px; color: var(--hc-fg2); margin-bottom: 7px; } .pl b { color: var(--hc-fg); }
      .pbar { height: 6px; border-radius: 999px; background: var(--hc-track); overflow: hidden; } .pbar i { display: block; height: 100%; border-radius: 999px; }
      @media (max-width: 380px) { .vbtn span:last-child { font-size: 11.5px; } }
      @media (prefers-reduced-motion: reduce) { .scene .sbr.spin, .scene .dled.pulse, .room.on path, .scene .ering { animation: none; } }`;
  }
}

// ---------------------------------------------------------------------------
// Licht / Hue-Raum (kompakt): Helligkeit, Weißtöne, Farbe, Hue-Szenen, einzelne Lampen
// ---------------------------------------------------------------------------
const HC_WHITES = [[2200, "Kerze", "#ffb35c"], [2700, "Warm", "#ffc985"], [4000, "Neutral", "#fff1dc"], [6000, "Kalt", "#dfeaff"]];

class HcLightCard extends HcBaseCard {
  static getStubConfig(hass) {
    const id = hass && (Object.keys(hass.states).find((e) => e.startsWith("light.") && hass.states[e].attributes.is_hue_group)
      || Object.keys(hass.states).find((e) => e.startsWith("light.")));
    return id ? { entity: id } : {};
  }
  static getConfigElement() { return document.createElement("hc-light-card-editor"); }
  _emptyText() { return "Kein Licht gefunden. Im YAML-Editor entity: light.… angeben."; }
  getCardSize() { return 4; }
  getGridOptions() { return { columns: 6, min_columns: 4 }; }

  _discover() {
    const hass = this._hass, c = this._config;
    const id = c.entity || Object.keys(hass.states).find((e) => e.startsWith("light.") && hass.states[e].attributes.is_hue_group);
    if (!id || !hass.states[id]) return;
    this._map = { light: id };
  }

  // Hue-Szenen des Raums: Szenen mit group_name = Name der Gruppe (Hue-Integration), sonst Liste aus der Konfiguration
  _scenes() {
    const hass = this._hass, st = this._st("light");
    if (Array.isArray(this._config.scenes)) {
      return this._config.scenes.map((s) => (typeof s === "string" ? { id: s } : { id: s.entity, name: s.name }))
        .filter((s) => hass.states[s.id]).map((s) => ({ ...s, st: hass.states[s.id], name: s.name || hass.states[s.id].attributes.name || hass.states[s.id].attributes.friendly_name }));
    }
    const group = st?.attributes.friendly_name;
    const seen = new Set();
    return Object.values(hass.states).filter((s) => s.entity_id.startsWith("scene.") && s.attributes.group_name && s.attributes.group_name === group)
      .map((s) => ({ id: s.entity_id, st: s, name: s.attributes.name || s.attributes.friendly_name }))
      .filter((s) => (seen.has(s.name) ? false : seen.add(s.name)))
      .sort((a, b) => (Date.parse(b.st.state) || 0) - (Date.parse(a.st.state) || 0) || a.name.localeCompare(b.name, "de"));
  }

  _rgb(st) {
    const a = st?.attributes || {};
    if (st?.state !== "on") return null;
    if (Array.isArray(a.rgb_color)) return a.rgb_color;
    if (a.color_temp_kelvin) { const w = HC_WHITES.reduce((p, x) => (Math.abs(x[0] - a.color_temp_kelvin) < Math.abs(p[0] - a.color_temp_kelvin) ? x : p)); return w[2].match(/\w\w/g).map((h) => parseInt(h, 16)); }
    return [255, 201, 133];
  }

  _render() {
    const st = this._st("light");
    const a = st.attributes;
    const on = st.state === "on", unav = st.state === "unavailable";
    const modes = a.supported_color_modes || [];
    const dimmable = modes.some((m) => m !== "onoff");
    const hasCt = modes.includes("color_temp");
    const hasColor = modes.some((m) => ["xy", "hs", "rgb", "rgbw", "rgbww"].includes(m));
    let pct = on && a.brightness ? Math.max(1, Math.round((a.brightness / 255) * 100)) : 0;
    if (this._optim && Date.now() - this._optim.t < 4000) pct = this._optim.pct;
    const rgb = this._rgb(st) || [150, 160, 175];
    const col = `rgb(${rgb.join(",")})`;
    const name = this._config.name || a.friendly_name || this._map.light;
    // aktive Szene: zuletzt über HA aufgerufen, nachdem das Licht eingeschaltet wurde
    const scenes = this._scenes();
    const lastOn = Date.parse(st.last_changed);
    const act = on ? scenes.filter((s) => Date.parse(s.st.state) >= lastOn - 3000).sort((x, y) => Date.parse(y.st.state) - Date.parse(x.st.state))[0] : null;
    const max = this._config.max_scenes ?? 6;
    const shown = this._allScenes ? scenes : scenes.slice(0, max);
    // einzelne Lampen der Gruppe
    const members = (Array.isArray(a.entity_id) ? a.entity_id : []).map((id) => this._hass.states[id]).filter(Boolean);
    const down = members.filter((m) => m.state === "unavailable");
    const prefix = new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s+`, "i");
    let sub = unav ? "nicht erreichbar" : on ? `${dimmable ? `${pct} %` : "an"}${act ? ` · ${act.name}` : ""}` : "aus";
    const ctK = a.color_temp_kelvin;
    const whites = hasCt ? HC_WHITES.filter(([k]) => k >= (a.min_color_temp_kelvin || 2000) - 50 && k <= (a.max_color_temp_kelvin || 6500) + 50)
      .map(([k, label, c]) => `<button class="sw ${on && a.color_mode === "color_temp" && Math.abs((ctK || 0) - k) < 250 ? "sel" : ""}" data-action="ct:${k}" style="--sw:${c}" title="${label}" aria-label="${label}"></button>`).join("") : "";
    const colorBtn = hasColor ? `<button class="sw rainbow ${on && a.color_mode !== "color_temp" && !act ? "sel" : ""}" data-action="color" title="Farbe wählen" aria-label="Farbe wählen"></button>` : "";
    return `
      <div class="lw ${on ? "on" : ""} ${unav ? "unav" : ""}" style="--lc:${col}">
        <div class="lhead">
          <button class="orb" data-action="more" aria-label="${hcEsc(name)}: Details">${hcIcon("bulb")}</button>
          <div class="lname"><div class="ln">${hcEsc(name)}</div><div class="ls">${hcEsc(sub)}</div></div>
          <button class="tgl ${on ? "on" : ""}" data-action="toggle" role="switch" aria-checked="${on}" aria-label="${hcEsc(name)} ${on ? "ausschalten" : "einschalten"}" ${unav ? "disabled" : ""}><i></i></button>
        </div>
        ${dimmable && !unav ? `<div class="sl" data-slider="1" role="slider" tabindex="0" aria-label="Helligkeit" aria-valuemin="1" aria-valuemax="100" aria-valuenow="${pct}" style="--p:${pct}%">
          <div class="slf"></div><span class="slt">${hcIcon("sun")}${on ? `${pct} %` : "aus"}</span></div>` : ""}
        ${(whites || colorBtn) && !unav ? `<div class="sws">${whites}${colorBtn}</div>` : ""}
        ${shown.length ? `<div class="scs">${shown.map((s) => `<button class="sc ${act && act.id === s.id ? "sel" : ""}" data-action="scene:${hcEsc(s.id)}">${s.st.attributes.is_dynamic ? hcIcon("star") : ""}${hcEsc(s.name)}</button>`).join("")}
          ${scenes.length > max ? `<button class="sc more" data-action="allscenes">${this._allScenes ? "weniger" : `+${scenes.length - max}`}</button>` : ""}</div>` : ""}
        ${members.length > 1 && this._config.show_lights !== false ? `<div class="mbs">${members.map((m) => {
          const mo = m.state === "on", mu = m.state === "unavailable";
          const mc = this._rgb(m);
          return `<button class="mb ${mo ? "on" : ""} ${mu ? "unav" : ""}" data-action="member:${hcEsc(m.entity_id)}" ${mu ? "disabled" : ""} title="${hcEsc(m.attributes.friendly_name)}${mu ? " – nicht erreichbar" : ""}"><i style="${mc ? `background:rgb(${mc.join(",")})` : ""}"></i>${hcEsc((m.attributes.friendly_name || m.entity_id).replace(prefix, ""))}</button>`;
        }).join("")}</div>` : ""}
        ${down.length ? `<div class="lwarn">${hcIcon("alert")}${down.length === members.length ? "Lampen" : `${down.length} von ${members.length} Lampen`} nicht erreichbar</div>` : ""}
      </div>`;
  }

  _call(domain, service, data) {
    return this._hass.callService(domain, service, data).catch((err) => {
      this.dispatchEvent(new CustomEvent("hass-notification", { detail: { message: err?.message || String(err) }, bubbles: true, composed: true }));
    });
  }

  _action(a) {
    const id = this._map.light;
    if (a === "toggle") this._call("light", "toggle", { entity_id: id });
    else if (a === "more" || a === "color") this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: id }, bubbles: true, composed: true }));
    else if (a.startsWith("ct:")) this._call("light", "turn_on", { entity_id: id, color_temp_kelvin: Number(a.slice(3)) });
    else if (a.startsWith("scene:")) this._call("scene", "turn_on", { entity_id: a.slice(6) });
    else if (a.startsWith("member:")) this._call("light", "toggle", { entity_id: a.slice(7) });
    else if (a === "allscenes") { this._allScenes = !this._allScenes; this._last = ""; this._paint(); }
  }

  // Helligkeit: ziehen oder tippen; Wert erst beim Loslassen senden, bis dahin keine Neuzeichnung
  setConfig(config) {
    super.setConfig(config);
    if (this._sliderInit) return;
    this._sliderInit = true;
    const sr = this.shadowRoot;
    const pctAt = (el, x) => { const r = el.getBoundingClientRect(); return Math.min(100, Math.max(1, Math.round(((x - r.left) / r.width) * 100))); };
    const show = (el, p) => { el.style.setProperty("--p", `${p}%`); const t = el.querySelector(".slt"); if (t) t.lastChild.textContent = `${p} %`; };
    sr.addEventListener("pointerdown", (ev) => {
      const el = ev.composedPath().find((n) => n.dataset?.slider);
      if (!el) return;
      ev.preventDefault();
      el.setPointerCapture?.(ev.pointerId);
      this._drag = { el, p: pctAt(el, ev.clientX) };
      el.classList.add("drag");
      show(el, this._drag.p);
    });
    sr.addEventListener("pointermove", (ev) => {
      if (!this._drag) return;
      this._drag.p = pctAt(this._drag.el, ev.clientX);
      show(this._drag.el, this._drag.p);
    });
    const end = () => {
      if (!this._drag) return;
      const p = this._drag.p;
      this._drag = null;
      this._optim = { pct: p, t: Date.now() };
      this._call("light", "turn_on", { entity_id: this._map.light, brightness_pct: p });
      this._last = ""; this._paint();
    };
    sr.addEventListener("pointerup", end);
    sr.addEventListener("pointercancel", end);
    sr.addEventListener("keydown", (ev) => {
      const el = ev.composedPath().find((n) => n.dataset?.slider);
      if (!el || !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(ev.key)) return;
      ev.preventDefault();
      const cur = Number(el.getAttribute("aria-valuenow")) || 0;
      const p = Math.min(100, Math.max(1, cur + (["ArrowRight", "ArrowUp"].includes(ev.key) ? 10 : -10)));
      this._optim = { pct: p, t: Date.now() };
      this._call("light", "turn_on", { entity_id: this._map.light, brightness_pct: p });
      this._last = ""; this._paint();
    });
  }

  _paint() { if (!this._drag) super._paint(); }

  _styles() {
    return `
      .lw { padding: 14px 14px 12px; display: flex; flex-direction: column; gap: 12px; transition: background .4s;
        background: radial-gradient(130% 90% at 0% 0%, color-mix(in srgb, var(--lc) 0%, transparent), transparent); }
      .lw.on { background: radial-gradient(140% 110% at 0% 0%, color-mix(in srgb, var(--lc) 24%, transparent) 0%, transparent 70%); }
      .lhead { display: flex; align-items: center; gap: 12px; }
      .orb { flex: none; display: grid; place-items: center; width: 44px; height: 44px; border-radius: 50%; background: var(--hc-tile); transition: background .3s, box-shadow .3s; }
      .orb .ic { width: 24px; height: 24px; fill: var(--hc-fg2); }
      .lw.on .orb { background: var(--lc); box-shadow: 0 0 18px 2px color-mix(in srgb, var(--lc) 65%, transparent); }
      .lw.on .orb .ic { fill: rgba(0,0,0,.55); }
      .lname { flex: 1; min-width: 0; } .ln { font-size: 17px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .ls { color: var(--hc-fg2); font-size: 13.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .lw.unav .ls { color: var(--hc-red); }
      .tgl { flex: none; position: relative; width: 50px; height: 30px; border-radius: 999px; background: var(--hc-track); transition: background .2s; }
      .tgl i { position: absolute; top: 3px; left: 3px; width: 24px; height: 24px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.3); transition: transform .2s; }
      .tgl.on { background: color-mix(in srgb, var(--lc) 85%, #000 0%); } .tgl.on i { transform: translateX(20px); }
      .tgl:disabled { opacity: .4; cursor: default; }
      .sl { position: relative; height: 40px; border-radius: 12px; background: var(--hc-tile); overflow: hidden; cursor: pointer; touch-action: none; user-select: none; }
      .sl:focus-visible { outline: 2px solid var(--hc-blue); outline-offset: 2px; }
      .slf { position: absolute; inset: 0 auto 0 0; width: var(--p); background: linear-gradient(90deg, color-mix(in srgb, var(--lc) 55%, transparent), var(--lc)); transition: width .25s; }
      .sl.drag .slf { transition: none; }
      .lw:not(.on) .slf { width: 0; }
      .slt { position: absolute; left: 12px; top: 0; bottom: 0; display: flex; align-items: center; gap: 6px; font-size: 14px; font-weight: 700; pointer-events: none; }
      .slt .ic { width: 18px; height: 18px; }
      .lw.on .slt { color: #1d2430; } .lw.on .slt .ic { fill: #1d2430; }
      .sws { display: flex; gap: 8px; }
      .sw { width: 30px; height: 30px; border-radius: 50%; background: var(--sw); box-shadow: inset 0 0 0 1px rgba(0,0,0,.12); transition: transform .12s; }
      .sw:hover { transform: scale(1.1); }
      .sw.sel { box-shadow: inset 0 0 0 1px rgba(0,0,0,.12), 0 0 0 2px var(--ha-card-background, var(--card-background-color, #fff)), 0 0 0 4px var(--hc-fg); }
      .sw.rainbow { background: conic-gradient(#ff5f57, #ffbd2e, #f5e663, #3ddc84, #2fb3c6, #4f8ef7, #b46ee0, #ff5f57); margin-left: auto; }
      .scs, .mbs { display: flex; flex-wrap: wrap; gap: 6px; }
      .sc { display: inline-flex; align-items: center; gap: 5px; padding: 6px 11px; border-radius: 999px; background: var(--hc-tile); font-size: 13px; font-weight: 600; }
      .sc .ic { width: 14px; height: 14px; fill: var(--hc-amber); }
      .sc:hover { background: color-mix(in srgb, var(--lc) 22%, transparent); }
      .sc.sel { background: var(--lc); color: #1d2430; } .sc.sel .ic { fill: #1d2430; }
      .sc.more { color: var(--hc-fg2); }
      .mbs { border-top: 1px solid var(--divider-color, #e1e6ee); padding-top: 10px; }
      .mb { display: inline-flex; align-items: center; gap: 6px; padding: 4px 9px 4px 6px; border-radius: 999px; font-size: 12.5px; color: var(--hc-fg2); }
      .mb i { width: 12px; height: 12px; border-radius: 50%; background: var(--hc-track); }
      .mb.on { color: var(--hc-fg); } .mb:hover { background: var(--hc-tile); }
      .mb.unav { opacity: .5; text-decoration: line-through; cursor: default; }
      .lwarn { display: flex; align-items: center; gap: 6px; color: var(--hc-red); font-size: 12.5px; }
      .lwarn .ic { width: 16px; height: 16px; fill: var(--hc-red); }`;
  }
}

// ---------------------------------------------------------------------------
// Fernseher (Philips TV, Integration philips_js): An/Aus, Lautstärke, Quelle, Ambilight, Fernbedienung
// ---------------------------------------------------------------------------
const HC_AMBI_FX = {
  "AUTOMATIC_HUE: Expert": "Automatisch", "DEEP_WATER": "Tiefsee", "FRESH_NATURE": "Natur", "HOT_LAVA": "Lava", "ISF_BLUE": "ISF",
  "MANUAL_HUE: Expert": "Manuell Hue", "PTA_LOUNGE": "Lounge", "Mode: expert": "Expert", "Mode: manual": "Manuell",
  "Mode: internal": "Intern", "FOLLOW_VIDEO: STANDARD": "Video", "FOLLOW_VIDEO: NATURAL": "Natürlich", "FOLLOW_VIDEO: IMMERSIVE": "Intensiv",
  "FOLLOW_VIDEO: GAME": "Spiel", "FOLLOW_VIDEO: VIVID": "Lebhaft", "FOLLOW_VIDEO: COMFORT": "Komfort", "FOLLOW_VIDEO: RELAX": "Entspannt",
  "FOLLOW_AUDIO: ENERGY_ADAPTIVE_BRIGHTNESS": "Musik", "FOLLOW_AUDIO: VU_METER": "VU-Meter", "FOLLOW_AUDIO: SPECTRUM_ANALYZER": "Spektrum",
  "FOLLOW_AUDIO: RANDOM_PIXEL_FLASH": "Blitze", "FOLLOW_AUDIO: KNIGHT_RIDER_ALTERNATING": "Lauflicht",
};
const HC_TV_KEYS = { up: "CursorUp", down: "CursorDown", left: "CursorLeft", right: "CursorRight", ok: "Confirm", back: "Back", home: "Home",
  menu: "Options", source: "Source", chup: "ChannelStepUp", chdown: "ChannelStepDown", play: "PlayPause", info: "Info", tv: "WatchTV" };

class HcTvCard extends HcBaseCard {
  static getStubConfig(hass) {
    const e = hass && Object.values(hass.entities || {}).find((x) => x.platform === "philips_js" && x.entity_id.startsWith("media_player."));
    return e ? { entity: e.entity_id } : {};
  }
  static getConfigElement() { return document.createElement("hc-tv-card-editor"); }
  _emptyText() { return "Kein Fernseher gefunden (Integration „Philips TV“). Im YAML-Editor entity: media_player.… angeben."; }
  getCardSize() { return 8; }

  _discover() {
    const hass = this._hass, c = this._config;
    const ents = Object.values(hass.entities || {});
    const mp = c.entity || ents.find((e) => e.platform === "philips_js" && e.entity_id.startsWith("media_player."))?.entity_id;
    if (!mp || !hass.states[mp]) return;
    const dev = hass.entities[mp]?.device_id;
    const own = dev ? ents.filter((e) => e.device_id === dev) : [];
    const map = { tv: mp };
    const amb = c.ambilight || own.find((e) => e.entity_id.startsWith("light."))?.entity_id;
    if (amb) map.ambi = amb;
    const rem = c.remote || own.find((e) => e.entity_id.startsWith("remote."))?.entity_id;
    if (rem) map.remote = rem;
    const hue = own.find((e) => /^switch\..*ambilight.*hue/.test(e.entity_id))?.entity_id;
    if (hue) map.hue = hue;
    this._deviceId = dev;
    this._map = map;
  }

  _ambiGroups(list) {
    const L = {
      STANDARD: "Standard", NATURAL: "Natürlich", VIVID: "Lebhaft", GAME: "Spiel", COMFORT: "Komfort", SPORTS: "Sport", CINEMA: "Kino", RELAX: "Entspannt", IMMERSIVE: "Intensiv",
      ENERGY_ADAPTIVE_BRIGHTNESS: "Helligkeit", ENERGY_ADAPTIVE_COLORS: "Farben", VU_METER: "VU-Meter", SPECTRUM_ANALYZER: "Spektrum",
      KNIGHT_RIDER_CLOCKWISE: "Lauflicht", KNIGHT_RIDER_ALTERNATING: "Pendel", RANDOM_PIXEL_FLASH: "Blitze", STROBE: "Stroboskop", PARTY: "Party", MODE_RANDOM: "Zufall",
      HOT_LAVA: "Lava", DEEP_WATER: "Tiefsee", FRESH_NATURE: "Natur", PTA_LOUNGE: "Lounge", ISF_BLUE: "ISF-Blau", AUTOMATIC_HUE: "Hue automatisch", MANUAL_HUE: "Hue manuell",
    };
    const out = {};
    const seen = new Set();
    for (const e of list) {
      const m = /^FOLLOW_(VIDEO|AUDIO|COLOR): ([A-Z_]+)(: Expert)?$/i.exec(e);
      if (!m) continue;
      const g = { VIDEO: "video", AUDIO: "audio", COLOR: "color" }[m[1].toUpperCase()];
      const key = `${g}:${m[2]}`;
      if (m[3] && list.includes(e.replace(/: Expert$/i, ""))) continue; // Expert-Doppel überspringen
      if (seen.has(key)) continue;
      seen.add(key);
      (out[g] = out[g] || []).push({ e, label: L[m[2]] || m[2].replace(/_/g, " ").toLowerCase() });
    }
    return ["video", "audio", "color"].filter((g) => out[g]).reduce((o, g) => ({ ...o, [g]: out[g] }), {});
  }

  _fx(e) { const k = String(e).replace(/^FOLLOW_COLOR: /, ""); return HC_AMBI_FX[k] || HC_AMBI_FX[e] || k.replace(/_/g, " ").toLowerCase(); }

  _render() {
    const tv = this._st("tv"), a = tv?.attributes || {};
    const on = tv && !["off", "standby", "unavailable", "unknown"].includes(tv.state);
    const unav = !tv || tv.state === "unavailable";
    const feat = a.supported_features || 0;
    const amb = this._st("ambi"), ambOn = amb?.state === "on";
    const rgb = ambOn ? (Array.isArray(amb.attributes.rgb_color) ? amb.attributes.rgb_color : [120, 140, 255]) : null;
    const name = this._config.title || this._devName(a.friendly_name || "Fernseher");
    const what = a.media_channel || a.media_title || a.app_name || a.source || "";
    const sub = unav ? "nicht erreichbar" : on ? (a.source && a.source !== what ? `Quelle: ${a.source}` : "an") : "zum Einschalten ⏻ tippen";
    // Lautstärke
    const vol = Number.isFinite(a.volume_level) ? Math.round(a.volume_level * 100) : null;
    const muted = a.is_volume_muted === true;
    const volRow = on && this._config.show_volume !== false && (feat & 4 || feat & 1024) ? `
      <div class="tvrow">
        <button class="rb" data-action="mute" aria-label="${muted ? "Ton an" : "Stumm"}">${hcIcon(muted ? "mute" : "volume")}</button>
        ${feat & 4 && vol !== null ? `<div class="sl tvsl" data-slider="1" role="slider" tabindex="0" aria-label="Lautstärke" aria-valuenow="${vol}" style="--p:${vol}%"><div class="slf"></div><span class="slt">${muted ? "stumm" : `${vol}`}</span></div>` : '<div style="flex:1"></div>'}
        <button class="rb" data-action="voldown" aria-label="Leiser">−</button><button class="rb" data-action="volup" aria-label="Lauter">+</button>
      </div>` : "";
    // Quellen
    const srcs = a.source_list || [];
    const srcRow = on && srcs.length && feat & 2048 ? `<div class="lbl">Quelle</div><div class="chips">${srcs.slice(0, this._allSrc ? 99 : 8).map((s) => `<button class="chip ${s === a.source ? "sel" : ""}" data-action="src:${hcEsc(s)}">${hcEsc(s)}</button>`).join("")}${srcs.length > 8 ? `<button class="chip more" data-action="allsrc">${this._allSrc ? "weniger" : `+${srcs.length - 8}`}</button>` : ""}</div>` : "";
    // Ambilight
    // Ambilight: Modi nach Art gruppiert (Video / Musik / Farbe), ohne die doppelten „Expert“-Varianten
    const groups = this._ambiGroups(amb?.attributes.effect_list || []);
    const curEff = amb?.attributes.effect;
    const curGroup = Object.keys(groups).find((g) => groups[g].some((x) => x.e === curEff));
    const tab = this._ambiTab && groups[this._ambiTab] ? this._ambiTab : (curGroup || Object.keys(groups)[0]);
    const GL = { video: "Video", audio: "Musik", color: "Farbe" };
    const ambRow = amb ? `
      <div class="lbl">Ambilight ${this._map.hue && this._st("hue")?.state === "on" ? "<span>+ Hue</span>" : ""}</div>
      <div class="ambi">
        <button class="tgl ${ambOn ? "on" : ""}" data-action="ambi" role="switch" aria-checked="${ambOn}" aria-label="Ambilight" ${amb.state === "unavailable" ? "disabled" : ""} style="${rgb ? `--ac:rgb(${rgb.join(",")})` : ""}"><i></i></button>
        <div class="ambw">
          ${Object.keys(groups).length ? `<div class="seg">${Object.keys(groups).map((g) => `<button class="${g === tab ? "sel" : ""}" data-action="atab:${g}">${GL[g]}${ambOn && g === curGroup ? " •" : ""}</button>`).join("")}</div>` : ""}
          <div class="chips">${(groups[tab] || []).map((x) => `<button class="chip ${x.e === curEff && ambOn ? "sel" : ""}" data-action="fx:${hcEsc(x.e)}">${hcEsc(x.label)}</button>`).join("")}
            ${tab === "color" || !Object.keys(groups).length ? '<button class="chip rainbow" data-action="ambicolor" aria-label="Farbe wählen"></button>' : ""}</div>
        </div>
      </div>` : "";
    // Fernbedienung
    const rem = this._map.remote && on && this._config.show_remote !== false ? `
      <div class="lbl">Fernbedienung</div>
      <div class="remote">
        <div class="pad">
          <button class="pk up" data-action="key:up" aria-label="Hoch">${hcIcon("left")}</button>
          <button class="pk left" data-action="key:left" aria-label="Links">${hcIcon("left")}</button>
          <button class="pk ok" data-action="key:ok">OK</button>
          <button class="pk right" data-action="key:right" aria-label="Rechts">${hcIcon("right")}</button>
          <button class="pk down" data-action="key:down" aria-label="Runter">${hcIcon("right")}</button>
        </div>
        <div class="rkeys">
          <button class="rk" data-action="key:back">Zurück</button><button class="rk" data-action="key:home">Home</button>
          <button class="rk" data-action="key:menu">Menü</button><button class="rk" data-action="key:tv">TV</button>
          <button class="rk" data-action="key:chup">Sender +</button><button class="rk" data-action="key:chdown">Sender −</button>
          <button class="rk" data-action="key:play">${hcIcon("play")}${hcIcon("pause")}</button><button class="rk" data-action="key:info">Info</button>
        </div>
      </div>` : "";
    return `
      ${this._heroTv(on, rgb, what, name, unav)}
      <div class="main">
        <div class="tvhead">
          <div><div class="head">${hcEsc(on ? (what || "Fernseher an") : unav ? "Nicht erreichbar" : "Fernseher aus")}</div><div class="sub">${hcEsc(sub)}</div></div>
          <button class="pwr ${on ? "on" : ""}" data-action="power" aria-label="${on ? "Ausschalten" : "Einschalten"}" ${unav || (!on && !(feat & 128)) ? "disabled" : ""}>${hcIcon("power")}</button>
        </div>
        ${volRow}${srcRow}${ambRow}${rem}
      </div>`;
  }

  _heroTv(on, rgb, what, name, unav) {
    const glow = rgb ? `rgb(${rgb.join(",")})` : null;
    return `
      <div class="hero tvh ${on ? "on" : "light"}">
        <div class="hero__top"><div class="hero__title">${hcEsc(name)}</div>${this._pill(24 * 3600e3, unav)}</div>
        <svg class="scene" viewBox="0 0 400 180" role="img" aria-label="Fernseher">
          <defs>
            <filter id="tvglow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="16"/></filter>
            <linearGradient id="tvscr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${on ? "#2b5fb8" : "#1b1f27"}"/><stop offset="1" stop-color="${on ? "#7a3fb0" : "#0d1016"}"/></linearGradient>
            <linearGradient id="tvref" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/></linearGradient>
          </defs>
          <rect class="wall" x="0" y="0" width="400" height="180"/>
          ${glow ? `<rect x="78" y="16" width="244" height="140" rx="10" fill="${glow}" filter="url(#tvglow)" class="aglow"/>` : ""}
          <rect x="88" y="22" width="224" height="128" rx="5" class="frame"/>
          <rect x="92" y="26" width="216" height="120" rx="3" fill="url(#tvscr)"/>
          ${on ? `<text x="200" y="${what ? 92 : 90}" class="scrtxt">${hcEsc(what || "")}</text>` : `<rect x="92" y="26" width="216" height="120" rx="3" fill="url(#tvref)"/>`}
          <circle cx="200" cy="146" r="1.6" class="tvled ${on ? "on" : ""}"/>
          <rect x="70" y="160" width="260" height="14" rx="4" class="board"/>
          <rect x="180" y="150" width="40" height="10" rx="2" class="stand"/>
        </svg>
      </div>`;
  }

  _call(domain, service, data) {
    return this._hass.callService(domain, service, data).catch((err) => {
      this.dispatchEvent(new CustomEvent("hass-notification", { detail: { message: err?.message || String(err) }, bubbles: true, composed: true }));
    });
  }

  _action(a) {
    const tv = this._map.tv, st = this._st("tv");
    const on = st && !["off", "standby", "unavailable", "unknown"].includes(st.state);
    if (a === "power") this._call("media_player", on ? "turn_off" : "turn_on", { entity_id: tv });
    else if (a === "mute") this._call("media_player", "volume_mute", { entity_id: tv, is_volume_muted: !st.attributes.is_volume_muted });
    else if (a === "volup") this._call("media_player", "volume_up", { entity_id: tv });
    else if (a === "voldown") this._call("media_player", "volume_down", { entity_id: tv });
    else if (a === "allsrc") { this._allSrc = !this._allSrc; this._last = ""; this._paint(); }
    else if (a.startsWith("src:")) this._call("media_player", "select_source", { entity_id: tv, source: a.slice(4) });
    else if (a === "ambi") this._call("light", "toggle", { entity_id: this._map.ambi });
    else if (a.startsWith("atab:")) { this._ambiTab = a.slice(5); this._last = ""; this._paint(); }
    else if (a === "ambicolor") this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: this._map.ambi }, bubbles: true, composed: true }));
    else if (a.startsWith("fx:")) this._call("light", "turn_on", { entity_id: this._map.ambi, effect: a.slice(3) });
    else if (a.startsWith("key:")) this._call("remote", "send_command", { entity_id: this._map.remote, command: HC_TV_KEYS[a.slice(4)] || a.slice(4) });
  }

  // Lautstärke-Regler wie bei der Lichtkarte: ziehen oder tippen, beim Loslassen senden
  setConfig(config) {
    super.setConfig(config);
    if (this._sliderInit) return;
    this._sliderInit = true;
    const sr = this.shadowRoot;
    const pctAt = (el, x) => { const r = el.getBoundingClientRect(); return Math.min(100, Math.max(0, Math.round(((x - r.left) / r.width) * 100))); };
    const show = (el, p) => { el.style.setProperty("--p", `${p}%`); const tx = el.querySelector(".slt"); if (tx) tx.textContent = `${p}`; };
    sr.addEventListener("pointerdown", (ev) => {
      const el = ev.composedPath().find((n) => n.dataset?.slider);
      if (!el) return;
      ev.preventDefault(); el.setPointerCapture?.(ev.pointerId);
      this._drag = { el, p: pctAt(el, ev.clientX) }; el.classList.add("drag"); show(el, this._drag.p);
    });
    sr.addEventListener("pointermove", (ev) => { if (!this._drag) return; this._drag.p = pctAt(this._drag.el, ev.clientX); show(this._drag.el, this._drag.p); });
    const end = () => {
      if (!this._drag) return;
      const p = this._drag.p; this._drag = null;
      this._call("media_player", "volume_set", { entity_id: this._map.tv, volume_level: p / 100 });
      this._last = ""; this._paint();
    };
    sr.addEventListener("pointerup", end); sr.addEventListener("pointercancel", end);
  }
  _paint() { if (!this._drag) super._paint(); }

  _styles() {
    return `
      .hero.tvh { background: linear-gradient(180deg, #e4e7ec 0%, #eef0f3 100%); }
      .hero.tvh.on { background: linear-gradient(180deg, #2a2f3a 0%, #1d2129 100%); }
      .hero.tvh.on .hero__title { color: #fff; text-shadow: 0 1px 3px rgba(0,0,0,.4); }
      .scene .wall { fill: transparent; }
      .scene .aglow { opacity: .85; }
      .scene .frame { fill: #0b0d12; }
      .scene .scrtxt { fill: #fff; font-size: 17px; font-weight: 700; text-anchor: middle; dominant-baseline: middle; }
      .scene .tvled { fill: #c0392b; } .scene .tvled.on { fill: #3ddc84; }
      .scene .board { fill: #b89470; } .hero.tvh.on .scene .board { fill: #5a4636; }
      .scene .stand { fill: #2b2f38; }
      .tvhead { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
      .pwr { flex: none; display: grid; place-items: center; width: 52px; height: 52px; border-radius: 50%; background: var(--hc-tile); }
      .pwr .ic { width: 26px; height: 26px; fill: var(--hc-fg2); }
      .pwr.on { background: var(--hc-red); } .pwr.on .ic { fill: #fff; }
      .pwr:not(.on):hover { background: color-mix(in srgb, var(--hc-green) 20%, transparent); } .pwr:not(.on):hover .ic { fill: var(--hc-green); }
      .pwr:disabled { opacity: .4; cursor: default; }
      .tvrow { display: flex; align-items: center; gap: 8px; margin-top: 16px; }
      .rb { flex: none; display: grid; place-items: center; width: 40px; height: 40px; border-radius: 12px; background: var(--hc-tile); font-size: 22px; font-weight: 600; }
      .rb .ic { width: 22px; height: 22px; } .rb:hover { background: color-mix(in srgb, var(--hc-blue) 15%, transparent); }
      .sl { position: relative; flex: 1; height: 40px; border-radius: 12px; background: var(--hc-tile); overflow: hidden; cursor: pointer; touch-action: none; user-select: none; }
      .slf { position: absolute; inset: 0 auto 0 0; width: var(--p); background: linear-gradient(90deg, color-mix(in srgb, var(--hc-blue) 45%, transparent), var(--hc-blue)); transition: width .2s; }
      .sl.drag .slf { transition: none; }
      .slt { position: absolute; left: 12px; top: 0; bottom: 0; display: flex; align-items: center; font-weight: 700; font-size: 14px; pointer-events: none; }
      .lbl { display: flex; align-items: center; gap: 8px; color: var(--hc-fg2); font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: .4px; margin: 16px 0 8px; }
      .lbl span { text-transform: none; letter-spacing: 0; font-weight: 600; color: var(--hc-green); }
      .chips { display: flex; flex-wrap: wrap; gap: 6px; }
      .chip { padding: 7px 12px; border-radius: 999px; background: var(--hc-tile); font-size: 13px; font-weight: 600; }
      .chip:hover { background: color-mix(in srgb, var(--hc-blue) 15%, transparent); }
      .chip.sel { background: var(--hc-blue); color: #fff; } .chip.more { color: var(--hc-fg2); }
      .chip.rainbow { width: 32px; padding: 0; height: 30px; background: conic-gradient(#ff5f57, #ffbd2e, #f5e663, #3ddc84, #2fb3c6, #4f8ef7, #b46ee0, #ff5f57); }
      .ambi { display: flex; align-items: flex-start; gap: 12px; }
      .ambw { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 8px; }
      .seg { display: flex; gap: 3px; padding: 3px; border-radius: 12px; background: var(--hc-tile); }
      .seg button { flex: 1; padding: 7px 4px; border-radius: 9px; font-size: 13px; font-weight: 600; color: var(--hc-fg2); }
      .seg button.sel { background: var(--ha-card-background, var(--card-background-color, #fff)); color: var(--hc-blue); box-shadow: 0 1px 3px rgba(0,0,0,.15); }
      .tgl { flex: none; position: relative; width: 50px; height: 30px; border-radius: 999px; background: var(--hc-track); transition: background .2s; }
      .tgl i { position: absolute; top: 3px; left: 3px; width: 24px; height: 24px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.3); transition: transform .2s; }
      .tgl.on { background: var(--ac, var(--hc-blue)); } .tgl.on i { transform: translateX(20px); } .tgl:disabled { opacity: .4; }
      .remote { display: flex; gap: 16px; align-items: center; flex-wrap: wrap; margin-bottom: 10px; }
      .pad { position: relative; width: 150px; height: 150px; border-radius: 50%; background: var(--hc-tile); flex: none; }
      .pk { position: absolute; display: grid; place-items: center; width: 46px; height: 46px; border-radius: 50%; }
      .pk .ic { width: 26px; height: 26px; } .pk:hover { background: color-mix(in srgb, var(--hc-blue) 18%, transparent); }
      .pk.up { left: 52px; top: 4px; } .pk.up .ic { transform: rotate(90deg); }
      .pk.down { left: 52px; bottom: 4px; } .pk.down .ic { transform: rotate(90deg); }
      .pk.left { left: 4px; top: 52px; } .pk.right { right: 4px; top: 52px; }
      .pk.ok { left: 45px; top: 45px; width: 60px; height: 60px; background: var(--ha-card-background, var(--card-background-color, #fff)); box-shadow: 0 1px 4px rgba(0,0,0,.15); font-weight: 800; }
      .pk.ok:hover { background: var(--hc-blue); color: #fff; }
      .rkeys { flex: 1; min-width: 150px; display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
      .rk { display: flex; align-items: center; justify-content: center; gap: 2px; padding: 9px 6px; border-radius: 10px; background: var(--hc-tile); font-size: 13px; font-weight: 600; }
      .rk .ic { width: 16px; height: 16px; } .rk:hover { background: color-mix(in srgb, var(--hc-blue) 15%, transparent); }
      .rk:active, .pk:active, .rb:active { transform: scale(.95); }`;
  }
}

// ---------------------------------------------------------------------------
// AV-Receiver (Integration onkyo u. a.) und Apple TV (Integration apple_tv)
// ---------------------------------------------------------------------------
const hcOff = (st) => !st || ["off", "standby", "unavailable", "unknown"].includes(st.state);
const hcSrcName = (s, map) => (map && map[s]) || (String(s).includes("···") ? String(s).split("···").pop().trim() : String(s))
  .replace(/^BLUETOOTH$/i, "Bluetooth").replace(/^TUNER$/i, "Radio").replace(/^NET$/i, "Netzwerk");

const HC_MEDIA_CSS = `
      .tvhead { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
      .pwr { flex: none; display: grid; place-items: center; width: 52px; height: 52px; border-radius: 50%; background: var(--hc-tile); }
      .pwr .ic { width: 26px; height: 26px; fill: var(--hc-fg2); }
      .pwr.on { background: var(--hc-red); } .pwr.on .ic { fill: #fff; }
      .pwr:not(.on):hover { background: color-mix(in srgb, var(--hc-green) 20%, transparent); } .pwr:not(.on):hover .ic { fill: var(--hc-green); }
      .pwr:disabled { opacity: .4; cursor: default; }
      .tvrow { display: flex; align-items: center; gap: 8px; margin-top: 16px; }
      .rb { flex: none; display: grid; place-items: center; width: 40px; height: 40px; border-radius: 12px; background: var(--hc-tile); font-size: 22px; font-weight: 600; }
      .rb .ic { width: 22px; height: 22px; } .rb:hover { background: color-mix(in srgb, var(--hc-blue) 15%, transparent); }
      .sl { position: relative; flex: 1; height: 40px; border-radius: 12px; background: var(--hc-tile); overflow: hidden; cursor: pointer; touch-action: none; user-select: none; }
      .slf { position: absolute; inset: 0 auto 0 0; width: var(--p); background: linear-gradient(90deg, color-mix(in srgb, var(--hc-blue) 45%, transparent), var(--hc-blue)); transition: width .2s; }
      .sl.drag .slf { transition: none; }
      .slt { position: absolute; left: 12px; top: 0; bottom: 0; display: flex; align-items: center; font-weight: 700; font-size: 14px; pointer-events: none; }
      .lbl { display: flex; align-items: center; gap: 8px; color: var(--hc-fg2); font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: .4px; margin: 16px 0 8px; }
      .lbl span { text-transform: none; letter-spacing: 0; font-weight: 600; color: var(--hc-green); }
      .chips { display: flex; flex-wrap: wrap; gap: 6px; }
      .chip { padding: 7px 12px; border-radius: 999px; background: var(--hc-tile); font-size: 13px; font-weight: 600; }
      .chip:hover { background: color-mix(in srgb, var(--hc-blue) 15%, transparent); }
      .chip.sel { background: var(--hc-blue); color: #fff; } .chip.more { color: var(--hc-fg2); }
      .chip.rainbow { width: 32px; padding: 0; height: 30px; background: conic-gradient(#ff5f57, #ffbd2e, #f5e663, #3ddc84, #2fb3c6, #4f8ef7, #b46ee0, #ff5f57); }
      .ambi { display: flex; align-items: flex-start; gap: 12px; }
      .tgl { flex: none; position: relative; width: 50px; height: 30px; border-radius: 999px; background: var(--hc-track); transition: background .2s; }
      .tgl i { position: absolute; top: 3px; left: 3px; width: 24px; height: 24px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.3); transition: transform .2s; }
      .tgl.on { background: var(--ac, var(--hc-blue)); } .tgl.on i { transform: translateX(20px); } .tgl:disabled { opacity: .4; }
      .remote { display: flex; gap: 16px; align-items: center; flex-wrap: wrap; margin-bottom: 10px; }
      .pad { position: relative; width: 150px; height: 150px; border-radius: 50%; background: var(--hc-tile); flex: none; }
      .pk { position: absolute; display: grid; place-items: center; width: 46px; height: 46px; border-radius: 50%; }
      .pk .ic { width: 26px; height: 26px; } .pk:hover { background: color-mix(in srgb, var(--hc-blue) 18%, transparent); }
      .pk.up { left: 52px; top: 4px; } .pk.up .ic { transform: rotate(90deg); }
      .pk.down { left: 52px; bottom: 4px; } .pk.down .ic { transform: rotate(90deg); }
      .pk.left { left: 4px; top: 52px; } .pk.right { right: 4px; top: 52px; }
      .pk.ok { left: 45px; top: 45px; width: 60px; height: 60px; background: var(--ha-card-background, var(--card-background-color, #fff)); box-shadow: 0 1px 4px rgba(0,0,0,.15); font-weight: 800; }
      .pk.ok:hover { background: var(--hc-blue); color: #fff; }
      .rkeys { flex: 1; min-width: 150px; display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
      .rk { display: flex; align-items: center; justify-content: center; gap: 2px; padding: 9px 6px; border-radius: 10px; background: var(--hc-tile); font-size: 13px; font-weight: 600; }
      .rk .ic { width: 16px; height: 16px; } .rk:hover { background: color-mix(in srgb, var(--hc-blue) 15%, transparent); }
      .rk:active, .pk:active, .rb:active { transform: scale(.95); }`;
// gemeinsame Bausteine: Lautstärke-Zeile, Steuerkreuz
const hcVolRow = (st, feat) => {
  const a = st.attributes;
  const vol = Number.isFinite(a.volume_level) ? Math.round(a.volume_level * 100) : null;
  const muted = a.is_volume_muted === true;
  if (!(feat & 4 || feat & 1024)) return "";
  return `<div class="tvrow">
    ${feat & 8 ? `<button class="rb" data-action="mute" aria-label="${muted ? "Ton an" : "Stumm"}">${hcIcon(muted ? "mute" : "volume")}</button>` : ""}
    ${feat & 4 && vol !== null ? `<div class="sl tvsl" data-slider="1" role="slider" tabindex="0" aria-label="Lautstärke" aria-valuenow="${vol}" style="--p:${vol}%"><div class="slf"></div><span class="slt">${muted ? "stumm" : vol}</span></div>` : '<div style="flex:1"></div>'}
    ${feat & 1024 ? '<button class="rb" data-action="voldown" aria-label="Leiser">−</button><button class="rb" data-action="volup" aria-label="Lauter">+</button>' : ""}
  </div>`;
};
const hcPad = (keys) => `<div class="remote"><div class="pad">
    <button class="pk up" data-action="key:up" aria-label="Hoch">${hcIcon("left")}</button>
    <button class="pk left" data-action="key:left" aria-label="Links">${hcIcon("left")}</button>
    <button class="pk ok" data-action="key:ok">OK</button>
    <button class="pk right" data-action="key:right" aria-label="Rechts">${hcIcon("right")}</button>
    <button class="pk down" data-action="key:down" aria-label="Runter">${hcIcon("right")}</button>
  </div><div class="rkeys">${keys.map(([k, label]) => `<button class="rk" data-action="key:${k}">${label}</button>`).join("")}</div></div>`;

// Lautstärke-Regler (ziehen/tippen) für Medienkarten; sendet volume_set an this._map[volKey]
class HcMediaBase extends HcBaseCard {
  setConfig(config) {
    super.setConfig(config);
    if (this._sliderInit) return;
    this._sliderInit = true;
    const sr = this.shadowRoot;
    const pctAt = (el, x) => { const r = el.getBoundingClientRect(); return Math.min(100, Math.max(0, Math.round(((x - r.left) / r.width) * 100))); };
    const show = (el, p) => { el.style.setProperty("--p", `${p}%`); const tx = el.querySelector(".slt"); if (tx) tx.textContent = `${p}`; };
    sr.addEventListener("pointerdown", (ev) => {
      const el = ev.composedPath().find((n) => n.dataset?.slider);
      if (!el) return;
      ev.preventDefault(); el.setPointerCapture?.(ev.pointerId);
      this._drag = { el, p: pctAt(el, ev.clientX) }; el.classList.add("drag"); show(el, this._drag.p);
    });
    sr.addEventListener("pointermove", (ev) => { if (!this._drag) return; this._drag.p = pctAt(this._drag.el, ev.clientX); show(this._drag.el, this._drag.p); });
    const end = () => {
      if (!this._drag) return;
      const p = this._drag.p; this._drag = null;
      this._call("media_player", "volume_set", { entity_id: this._map[this._volKey || "mp"], volume_level: p / 100 });
      this._last = ""; this._paint();
    };
    sr.addEventListener("pointerup", end); sr.addEventListener("pointercancel", end);
  }
  _paint() { if (!this._drag) super._paint(); }
  _call(domain, service, data) {
    return this._hass.callService(domain, service, data).catch((err) => {
      this.dispatchEvent(new CustomEvent("hass-notification", { detail: { message: err?.message || String(err) }, bubbles: true, composed: true }));
    });
  }
  _mediaAction(a, key) {
    const id = this._map[key], st = this._st(key);
    if (a === "power") { this._call("media_player", hcOff(st) ? "turn_on" : "turn_off", { entity_id: id }); return true; }
    if (a === "mute") { this._call("media_player", "volume_mute", { entity_id: id, is_volume_muted: !st.attributes.is_volume_muted }); return true; }
    if (a === "volup") { this._call("media_player", "volume_up", { entity_id: id }); return true; }
    if (a === "voldown") { this._call("media_player", "volume_down", { entity_id: id }); return true; }
    if (a.startsWith("src:")) { this._call("media_player", "select_source", { entity_id: id, source: a.slice(4) }); return true; }
    return false;
  }
}

// ---- AV-Receiver ----
class HcReceiverCard extends HcMediaBase {
  static getStubConfig(hass) {
    const e = hass && Object.values(hass.entities || {}).find((x) => x.platform === "onkyo" && x.entity_id.startsWith("media_player.") && !/zone/.test(x.entity_id));
    return e ? { entity: e.entity_id } : {};
  }
  static getConfigElement() { return document.createElement("hc-receiver-card-editor"); }
  _emptyText() { return "Kein Receiver gefunden. Im YAML-Editor entity: media_player.… angeben."; }
  getCardSize() { return 6; }

  _discover() {
    const hass = this._hass, c = this._config;
    const ents = Object.values(hass.entities || {});
    const mp = c.entity || ents.find((e) => e.platform === "onkyo" && e.entity_id.startsWith("media_player.") && !/zone/.test(e.entity_id))?.entity_id;
    if (!mp || !hass.states[mp]) return;
    const map = { mp };
    const z2 = c.zone2 === false ? null : (c.zone2 || ents.find((e) => e.platform === hass.entities[mp]?.platform && /zone_?2/.test(e.entity_id))?.entity_id);
    if (z2 && hass.states[z2]) map.z2 = z2;
    this._map = map;
  }

  _render() {
    const st = this._st("mp"), a = st.attributes;
    const on = !hcOff(st), unav = st.state === "unavailable";
    const feat = a.supported_features || 0;
    const names = this._config.source_names;
    const src = a.source ? hcSrcName(a.source, names) : "";
    const vol = Number.isFinite(a.volume_level) ? Math.round(a.volume_level * 100) : null;
    const name = this._config.title || a.friendly_name || "Receiver";
    const srcs = a.source_list || [];
    const modes = (a.sound_mode_list || []).filter((m) => m !== "NOT_IMPLEMENTED");
    const z2 = this._st("z2"), z2on = z2 && !hcOff(z2);
    return `
      <div class="hero avr ${on ? "on" : "light"}">
        <div class="hero__top"><div class="hero__title">${hcEsc(name)}</div>${this._pill(24 * 3600e3, unav)}</div>
        <svg class="scene" viewBox="0 0 400 150" role="img" aria-label="Receiver">
          <defs><linearGradient id="avbody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3f4a"/><stop offset="1" stop-color="#1c1f26"/></linearGradient></defs>
          <rect x="40" y="30" width="320" height="92" rx="8" fill="url(#avbody)"/>
          <rect x="40" y="30" width="320" height="6" rx="3" fill="rgba(255,255,255,.08)"/>
          <circle cx="300" cy="78" r="24" class="knob"/><circle cx="300" cy="78" r="18" class="knob2"/>
          <line x1="300" y1="78" x2="${300 + 14 * Math.cos(((vol ?? 0) / 100) * 4.7 + 2.36)}" y2="${78 + 14 * Math.sin(((vol ?? 0) / 100) * 4.7 + 2.36)}" class="kmark ${on ? "on" : ""}"/>
          <rect x="62" y="56" width="190" height="44" rx="4" class="disp ${on ? "on" : ""}"/>
          ${on ? `<text x="72" y="74" class="dtx">${hcEsc(src.toUpperCase().slice(0, 18))}</text><text x="72" y="92" class="dtx sm">${hcEsc(modes.length && a.sound_mode ? String(a.sound_mode).toUpperCase().slice(0, 16) : "")}</text><text x="244" y="92" class="dtx vol">${vol === null ? "" : vol}</text>` : ""}
          <circle cx="56" cy="110" r="2.2" class="pled ${on ? "on" : ""}"/>
          <rect x="60" y="122" width="18" height="6" rx="2" class="foot"/><rect x="322" y="122" width="18" height="6" rx="2" class="foot"/>
        </svg>
      </div>
      <div class="main">
        <div class="tvhead">
          <div><div class="head">${hcEsc(unav ? "Nicht erreichbar" : on ? (src || "An") : "Aus")}</div>
            <div class="sub">${hcEsc(unav ? "Receiver ist vom Netz getrennt oder im Tiefschlaf (Netzwerk-Standby aus)" : on ? (a.sound_mode ? `Klang: ${a.sound_mode}` : "an") : "zum Einschalten ⏻ tippen")}</div></div>
          <button class="pwr ${on ? "on" : ""}" data-action="power" aria-label="${on ? "Ausschalten" : "Einschalten"}" ${unav ? "disabled" : ""}>${hcIcon("power")}</button>
        </div>
        ${on ? hcVolRow(st, feat) : ""}
        ${on && srcs.length ? `<div class="lbl">Eingang</div><div class="chips">${srcs.map((s) => `<button class="chip ${s === a.source ? "sel" : ""}" data-action="src:${hcEsc(s)}">${hcEsc(hcSrcName(s, names))}</button>`).join("")}</div>` : ""}
        ${on && modes.length ? `<div class="lbl">Klang</div><div class="chips">${modes.map((m) => `<button class="chip ${m === a.sound_mode ? "sel" : ""}" data-action="mode:${hcEsc(m)}">${hcEsc(m)}</button>`).join("")}</div>` : ""}
        ${z2 ? `<div class="lbl">Zone 2</div><div class="z2"><button class="tgl ${z2on ? "on" : ""}" data-action="z2" role="switch" aria-checked="${z2on}" aria-label="Zone 2" ${z2.state === "unavailable" ? "disabled" : ""}><i></i></button>
          <span>${hcEsc(z2.state === "unavailable" ? "nicht erreichbar" : z2on ? `${z2.attributes.source ? hcSrcName(z2.attributes.source, names) : "an"}${Number.isFinite(z2.attributes.volume_level) ? ` · ${Math.round(z2.attributes.volume_level * 100)}` : ""}` : "aus")}</span></div>` : ""}
      </div>`;
  }

  _action(a) {
    if (this._mediaAction(a, "mp")) return;
    if (a.startsWith("mode:")) this._call("media_player", "select_sound_mode", { entity_id: this._map.mp, sound_mode: a.slice(5) });
    else if (a === "z2") this._call("media_player", hcOff(this._st("z2")) ? "turn_on" : "turn_off", { entity_id: this._map.z2 });
  }

  _styles() {
    return HC_MEDIA_CSS + `
      .hero.avr { background: linear-gradient(180deg, #e4e7ec 0%, #eef0f3 100%); }
      .hero.avr.on { background: linear-gradient(180deg, #2a2f3a 0%, #1d2129 100%); }
      .hero.avr.on .hero__title { color: #fff; }
      .scene .knob { fill: #2b2f38; stroke: #4a505c; stroke-width: 2; } .scene .knob2 { fill: #353a45; }
      .scene .kmark { stroke: #8a93a3; stroke-width: 3; stroke-linecap: round; } .scene .kmark.on { stroke: #4aa3ff; }
      .scene .disp { fill: #0b0d12; } .scene .disp.on { fill: #0d1a2b; stroke: #1f4f7a; }
      .scene .dtx { fill: #6ec1ff; font: 700 13px ui-monospace, Menlo, monospace; letter-spacing: 1px; } .scene .dtx.sm { font-size: 10px; fill: #4f9bd6; }
      .scene .dtx.vol { font-size: 16px; text-anchor: end; }
      .scene .pled { fill: #c0392b; } .scene .pled.on { fill: #3ddc84; }
      .scene .foot { fill: #15171c; }
      .z2 { display: flex; align-items: center; gap: 12px; color: var(--hc-fg2); font-size: 14px; }`;
  }
}

// ---- Apple TV ----
// Kachel statt Cover: Anfangsbuchstaben der App auf einer Farbe, die sich aus dem Namen ergibt
function hcAppTile(name) {
  const n = String(name || "").trim();
  if (!n) return "";
  const words = n.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w));
  const ini = (words.length > 1 ? words[0][0] + words[1][0] : n.replace(/[^\p{L}\p{N}]/gu, "").slice(0, 2)).toUpperCase();
  let h = 0; for (const ch of n) h = (h * 31 + ch.codePointAt(0)) % 360;
  return `<div class="art app" style="--h:${h}"><span>${hcEsc(ini)}</span></div>`;
}
// Originale App-Symbole aus dem App Store (Suche nach dem App-Namen), im Browser zwischengespeichert.
// Nur eindeutige Treffer (Name kommt im App-Store-Namen vor); sonst bleibt die Buchstaben-Kachel.
const HC_ATV_ICON_ALIAS = { TV: "Apple TV", Musik: "Apple Music" };
const hcAppIconMem = {};
function hcAppIcon(name, onLoad) {
  const n = String(name || "").trim();
  if (!n) return "";
  if (n in hcAppIconMem) return hcAppIconMem[n] || "";
  const key = `hc-appicon:${n}`;
  try {
    const c = JSON.parse(localStorage.getItem(key) || "null");
    if (c && (c.u || Date.now() - c.ts < 7 * 864e5)) return (hcAppIconMem[n] = c.u);
  } catch (e) { /* egal */ }
  hcAppIconMem[n] = null; // lädt
  const term = HC_ATV_ICON_ALIAS[n] || n;
  const norm = (x) => String(x).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(term)}&entity=software&country=de&limit=8`)
    .then((r) => r.json())
    .then((j) => {
      const t = norm(term);
      const hit = (j.results || []).find((x) => ` ${norm(x.trackName)} `.includes(` ${t} `));
      const u = hit ? String(hit.artworkUrl512 || hit.artworkUrl100 || "").replace(/\/\d+x\d+bb\./, "/256x256bb.") : "";
      hcAppIconMem[n] = u;
      try { localStorage.setItem(key, JSON.stringify({ u, ts: Date.now() })); } catch (e) { /* egal */ }
      if (u) onLoad?.();
    })
    .catch(() => { hcAppIconMem[n] = ""; });
  return "";
}
const HC_ATV_APPS = ["Netflix", "Prime Video", "YouTube", "ARD Mediathek", "ZDF", "Das Erste", "Tagesschau", "Spotify", "Musik", "TV"];
class HcAppleTvCard extends HcMediaBase {
  static getStubConfig(hass) {
    const e = hass && Object.values(hass.entities || {}).find((x) => x.platform === "apple_tv" && x.entity_id.startsWith("media_player."));
    return e ? { entity: e.entity_id } : {};
  }
  static getConfigElement() { return document.createElement("hc-appletv-card-editor"); }
  _emptyText() { return "Kein Apple TV gefunden (Integration „Apple TV“). Im YAML-Editor entity: media_player.… angeben."; }
  getCardSize() { return 8; }

  _discover() {
    const hass = this._hass, c = this._config;
    const ents = Object.values(hass.entities || {});
    const mp = c.entity || ents.find((e) => e.platform === "apple_tv" && e.entity_id.startsWith("media_player."))?.entity_id;
    if (!mp || !hass.states[mp]) return;
    const dev = hass.entities[mp]?.device_id;
    const map = { mp };
    const rem = c.remote || ents.find((e) => e.device_id && e.device_id === dev && e.entity_id.startsWith("remote."))?.entity_id;
    if (rem) map.remote = rem;
    this._map = map;
  }

  _render() {
    const st = this._st("mp"), a = st.attributes;
    const on = !hcOff(st), unav = st.state === "unavailable";
    const feat = a.supported_features || 0;
    const ov = this._override(a, on);
    const appName = ov ? ov.app : a.app_name;
    const playing = !ov && st.state === "playing";
    const pic = !ov && a.entity_picture && on && (a.media_title || a.app_name) ? a.entity_picture : "";
    const name = this._config.title || "Apple TV";
    const title = ov ? ov.app || "Startbildschirm" : a.media_title || (on ? a.app_name || "Startbildschirm" : "");
    const sub = ov ? "" : on ? [a.media_artist || a.media_series_title, a.media_album_name, a.media_title && a.app_name].filter(Boolean).join(" · ") : "";
    const dur = ov ? null : a.media_duration, pos = ov ? null : a.media_position;
    const posNow = Number.isFinite(pos) ? pos + (playing && a.media_position_updated_at ? (Date.now() - Date.parse(a.media_position_updated_at)) / 1000 : 0) : null;
    const pct = on && Number.isFinite(dur) && dur > 0 && posNow !== null ? Math.min(100, (posNow / dur) * 100) : null;
    const t = (s) => (s >= 3600 ? `${Math.floor(s / 3600)}:` : "") + `${String(Math.floor((s % 3600) / 60)).padStart(s >= 3600 ? 2 : 1, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
    const hide = new Set((this._config.hide_apps || []).map((x) => String(x).trim().toLowerCase()));
    const shown = (a.source_list || []).filter((x) => !hide.has(String(x).trim().toLowerCase()));
    const apps = (this._config.apps || HC_ATV_APPS).filter((x) => shown.includes(x));
    const all = shown.filter((x) => !apps.includes(x) && !/^(tvStorageInfo|Developer|TestFlight)$/.test(x));
    const icons = this._config.app_icons || {};
    const icon = !on || !appName || this._config.app_icons === false ? "" : icons[appName] ?? hcAppIcon(appName, () => { this._last = ""; this._paint(); });
    if (pct !== null && playing && !this._tick) this._tick = setInterval(() => { this._last = ""; this._paint(); }, 1000);
    if ((pct === null || !playing) && this._tick) { clearInterval(this._tick); this._tick = null; }
    return `
      <div class="hero atv ${on ? "on" : "light"}" style="${pic ? `--art:url('${hcEsc(pic)}')` : ""}">
        ${pic ? '<div class="artbg"></div>' : ""}
        <div class="hero__top"><div class="hero__title">${hcEsc(name)}</div>${this._pill(24 * 3600e3, unav)}</div>
        <div class="np">
          ${pic ? `<img class="art" src="${hcEsc(pic)}" alt="">` : on && appName ? (icon ? `<img class="art icon" src="${hcEsc(icon)}" alt="">` : hcAppTile(appName)) : `<div class="art ph">${hcIcon("tv")}</div>`}
          <div class="npt">
            <div class="npa">${hcEsc(on ? (ov ? "Apple TV" : appName || "Apple TV") : unav ? "nicht erreichbar" : "Standby")}</div>
            <div class="npn">${hcEsc(on ? title : "Apple TV schläft")}</div>
            ${sub ? `<div class="nps">${hcEsc(sub)}</div>` : ""}
            ${pct !== null ? `<div class="prog"><i style="width:${pct.toFixed(1)}%"></i></div><div class="ptime"><span>${t(posNow)}</span><span>${t(dur)}</span></div>` : ""}
          </div>
        </div>
      </div>
      <div class="main">
        <div class="tvhead">
          <div class="mctl">
            ${on ? `<button class="mc" data-action="prev" aria-label="Zurück">${hcIcon("left")}${hcIcon("left")}</button>
            <button class="mc big" data-action="playpause" aria-label="${playing ? "Pause" : "Abspielen"}">${hcIcon(playing ? "pause" : "play")}</button>
            <button class="mc" data-action="next" aria-label="Weiter">${hcIcon("right")}${hcIcon("right")}</button>` : `<div class="sub">zum Aufwecken ⏻ tippen</div>`}
          </div>
          <button class="pwr ${on ? "on" : ""}" data-action="power" aria-label="${on ? "Ruhezustand" : "Aufwecken"}" ${unav ? "disabled" : ""}>${hcIcon("power")}</button>
        </div>
        ${on ? hcVolRow(st, feat) : ""}
        ${apps.length || all.length ? `<div class="lbl">Apps</div><div class="chips">${apps.map((x) => `<button class="chip ${ov ? (x === ov.app ? "sel" : "") : x === a.app_name || x === a.source ? "sel" : ""}" data-action="src:${hcEsc(x)}">${hcEsc(x)}</button>`).join("")}
          ${this._allApps ? all.map((x) => `<button class="chip" data-action="src:${hcEsc(x)}">${hcEsc(x)}</button>`).join("") : ""}
          ${all.length ? `<button class="chip more" data-action="allapps">${this._allApps ? "weniger" : `+${all.length}`}</button>` : ""}</div>` : ""}
        ${this._map.remote && on ? `<div class="lbl">Fernbedienung</div>${hcPad([["menu", "Zurück"], ["home", "Home"], ["top", "Menü"], ["play", `${hcIcon("play")}${hcIcon("pause")}`], ["back10", "− 10 s"], ["fwd10", "+ 10 s"]])}` : ""}
      </div>`;
  }

  disconnectedCallback() { clearInterval(this._tick); this._tick = null; }

  // Das Apple TV meldet unter tvOS 26 die laufende App nicht zuverlässig an HA.
  // Darum merkt sich die Karte die zuletzt hier gestartete App, solange HA nichts Neueres meldet.
  _ovKey() { return `hc-atv-launch:${this._map.mp}`; }
  _override(a, on) {
    if (this._ov === undefined) { try { this._ov = JSON.parse(localStorage.getItem(this._ovKey()) || "null"); } catch (e) { this._ov = null; } }
    const ov = this._ov;
    if (!ov) return null;
    if (!on || (a.app_id || "") !== ov.base || Date.now() - ov.ts > 12 * 3600e3) { this._setOv(null); return null; }
    return ov;
  }
  _setOv(app) {
    const a = this._st("mp")?.attributes || {};
    this._ov = app === null ? null : { app, base: a.app_id || "", ts: Date.now() };
    try { this._ov ? localStorage.setItem(this._ovKey(), JSON.stringify(this._ov)) : localStorage.removeItem(this._ovKey()); } catch (e) { /* egal */ }
  }

  _action(a) {
    const id = this._map.mp;
    if (a === "power") {
      if (hcOff(this._st("mp")) && this._map.remote) this._call("remote", "turn_on", { entity_id: this._map.remote }).then(() => this._call("media_player", "turn_on", { entity_id: id }));
      else this._mediaAction(a, "mp");
      return;
    }
    if (a.startsWith("src:")) { this._setOv(a.slice(4)); this._last = ""; this._paint(); }
    else if (a === "key:home") { this._setOv(""); this._last = ""; this._paint(); }
    if (this._mediaAction(a, "mp")) return;
    if (a === "playpause") this._call("media_player", "media_play_pause", { entity_id: id });
    else if (a === "next") this._call("media_player", "media_next_track", { entity_id: id });
    else if (a === "prev") this._call("media_player", "media_previous_track", { entity_id: id });
    else if (a === "allapps") { this._allApps = !this._allApps; this._last = ""; this._paint(); }
    else if (a.startsWith("key:")) {
      const k = { up: "up", down: "down", left: "left", right: "right", ok: "select", menu: "menu", home: "home", top: "top_menu", play: "play_pause", back10: "skip_backward", fwd10: "skip_forward" }[a.slice(4)];
      if (k) this._call("remote", "send_command", { entity_id: this._map.remote, command: k });
    }
  }

  _styles() {
    return HC_MEDIA_CSS + `
      .hero.atv { background: linear-gradient(180deg, #e4e7ec, #eef0f3); padding-bottom: 16px; overflow: hidden; }
      .hero.atv.on { background: linear-gradient(160deg, #1f2430, #12151c); }
      .hero.atv.on .hero__title { color: #fff; }
      .artbg { position: absolute; inset: -40px; background: var(--art) center / cover; filter: blur(30px) saturate(1.4) brightness(.55); }
      .np { position: relative; display: flex; gap: 16px; align-items: center; padding: 58px 18px 0; }
      .art { flex: none; width: 112px; height: 112px; border-radius: 12px; object-fit: cover; box-shadow: 0 8px 24px rgba(0,0,0,.35); background: #2a2f3a; }
      .art.ph { display: grid; place-items: center; } .art.ph .ic { width: 44px; height: 44px; fill: #6b7587; }
      .art.icon { border-radius: 24px; background: #fff; }
      .art.app { display: grid; place-items: center; background: linear-gradient(145deg, hsl(var(--h) 55% 48%), hsl(calc(var(--h) + 30) 60% 32%)); }
      .art.app span { color: #fff; font-size: 40px; font-weight: 800; letter-spacing: -1px; text-shadow: 0 2px 6px rgba(0,0,0,.25); }
      .hero.atv.light .art.ph { background: #d8dde4; } .hero.atv.light .art.ph .ic { fill: #9aa4b2; }
      .npt { flex: 1; min-width: 0; color: #fff; } .hero.atv.light .npt { color: #1c2b4a; }
      .npa { font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: .6px; opacity: .7; }
      .npn { font-size: 19px; font-weight: 800; line-height: 1.2; margin-top: 2px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
      .nps { font-size: 13.5px; opacity: .75; margin-top: 3px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .prog { height: 4px; border-radius: 999px; background: rgba(255,255,255,.2); margin-top: 10px; overflow: hidden; } .prog i { display: block; height: 100%; background: #fff; }
      .ptime { display: flex; justify-content: space-between; font-size: 11.5px; opacity: .7; margin-top: 4px; font-variant-numeric: tabular-nums; }
      .mctl { display: flex; align-items: center; gap: 10px; }
      .mc { display: flex; align-items: center; justify-content: center; width: 46px; height: 46px; border-radius: 50%; background: var(--hc-tile); }
      .mc .ic { width: 20px; height: 20px; margin: 0 -6px; } .mc.big { width: 58px; height: 58px; background: var(--hc-blue); } .mc.big .ic { width: 30px; height: 30px; margin: 0; fill: #fff; }
      .mc:hover { background: color-mix(in srgb, var(--hc-blue) 18%, transparent); } .mc.big:hover { background: #2a71c9; }`;
  }
}

// ---------------------------------------------------------------------------
// Gemeinsame Gestaltung
// ---------------------------------------------------------------------------
const HC_STYLES = `
  :host { --hc-tile: color-mix(in srgb, var(--primary-text-color, #1c2b4a) 7%, transparent);
          --hc-track: color-mix(in srgb, var(--primary-text-color, #1c2b4a) 14%, transparent);
          --hc-fg: var(--primary-text-color, #14213d); --hc-fg2: var(--secondary-text-color, #5b6b82);
          --hc-blue: #2f7fe0; --hc-green: #2fa864; --hc-amber: #e8a317; --hc-red: #d9534f; }
  ha-card { display: block; overflow: hidden; color: var(--hc-fg); background: var(--ha-card-background, var(--card-background-color, #fff));
            border-radius: var(--ha-card-border-radius, 12px); }
  button { font: inherit; color: inherit; background: none; border: 0; cursor: pointer; padding: 0; }
  .ic { width: 24px; height: 24px; fill: currentColor; flex: none; }
  .ic.amber { fill: var(--hc-amber); } .ic.green { fill: var(--hc-green); } .ic.blue { fill: var(--hc-blue); }
  .empty { padding: 24px; color: var(--hc-fg2); }
  .hero { position: relative; }
  .hero__top { position: absolute; inset: 14px 16px auto 16px; display: flex; justify-content: space-between; align-items: center; z-index: 1; }
  .hero__title { color: #fff; font-size: 22px; font-weight: 700; text-shadow: 0 1px 3px rgba(0,0,0,.35); }
  .hero.light .hero__title { color: #1c2b4a; text-shadow: none; }
  .pill { display: inline-flex; align-items: center; gap: 8px; background: rgba(40,45,55,.55); color: #fff; font-size: 13px; font-weight: 600; padding: 6px 12px; border-radius: 999px; }
  .dot { width: 9px; height: 9px; border-radius: 50%; background: #3ddc84; } .dot.bad { background: #ff5f57; }
  .scene { display: block; width: 100%; height: auto; padding-top: 40px; }
  .scene .ground { stroke: rgba(255,255,255,.45); stroke-width: 2; }
  .scene .flow { fill: none; stroke: var(--c); stroke-width: 4; stroke-linecap: round; stroke-dasharray: 2 12; opacity: .2; }
  .scene .flow.on { opacity: 1; animation: hc-flow 1.1s linear infinite; }
  @keyframes hc-flow { to { stroke-dashoffset: -28; } }
  @media (prefers-reduced-motion: reduce) { .scene .flow.on { animation: none; stroke-dasharray: none; } }
  .main { padding: 18px 20px 6px; }
  .head { font-size: 22px; font-weight: 700; line-height: 1.25; }
  .sub { color: var(--hc-fg2); margin-top: 4px; }
  .big { display: flex; justify-content: space-between; align-items: flex-end; margin: 18px 0 12px; }
  .big .right { text-align: right; }
  .soc { text-align: left; border-radius: 12px; padding: 2px 6px; margin: -2px -6px; }
  .bn { font-size: 52px; font-weight: 800; line-height: 1; } .bu { font-size: 20px; color: var(--hc-fg2); margin-left: 3px; }
  .bn2 { font-size: 28px; font-weight: 800; } .bl { color: var(--hc-fg2); margin-top: 6px; }
  .bar { position: relative; height: 14px; background: var(--hc-track); border-radius: 999px; }
  .fill { position: absolute; inset: 0 auto 0 0; border-radius: 999px; transition: width .6s; }
  .barlbl { display: flex; justify-content: space-between; color: var(--hc-fg2); font-size: 14px; margin-top: 10px; }
  .tiles { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin: 18px 0 12px; }
  .tile { display: flex; align-items: center; gap: 14px; background: var(--hc-tile); border-radius: 16px; padding: 14px 16px; text-align: left; width: 100%; box-sizing: border-box; }
  .tile .ic { fill: var(--hc-fg2); } .tile .ic.amber { fill: var(--hc-amber); } .tile .ic.green { fill: var(--hc-green); } .tile .ic.blue { fill: var(--hc-blue); }
  .tv { font-size: 18px; font-weight: 700; } .tl { color: var(--hc-fg2); font-size: 14px; }
  .click { cursor: pointer; transition: background .15s; }
  .click:hover, .click:focus-visible { background: color-mix(in srgb, var(--hc-fg) 12%, transparent); outline: none; }
  .foot { display: flex; flex-direction: column; gap: 8px; border-top: 1px solid var(--divider-color, #e1e6ee); padding: 14px 20px 16px; color: var(--hc-fg2); font-size: 14px; }
  .foot span { display: flex; align-items: center; gap: 10px; }
  .foot .ic { width: 18px; height: 18px; fill: var(--hc-fg2); }
  .foot .warn { color: var(--hc-red); } .foot .warn .ic { fill: var(--hc-red); }
`;

// ---------------------------------------------------------------------------
// Editoren (Titel; Wetterstation zusätzlich Entitäten-Zuordnung über YAML)
// ---------------------------------------------------------------------------
class HcSimpleEditor extends HTMLElement {
  setConfig(config) {
    this._config = { ...config };
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    this.shadowRoot.innerHTML = `
      <style>label{display:block;margin:10px 0 4px;font-weight:600}input{width:100%;box-sizing:border-box;padding:8px;font:inherit}
      .hint{color:var(--secondary-text-color);font-size:13px;margin-top:6px}</style>
      <label for="t">Titel</label><input id="t" value="${hcEsc(this._config.title || "")}" placeholder="Standard: Gerätename">
      <div class="hint">${this.constructor.hint}</div>`;
    this.shadowRoot.getElementById("t").addEventListener("change", (ev) => {
      const cfg = { ...this._config };
      const v = ev.target.value.trim();
      if (v) cfg.title = v; else delete cfg.title;
      this._config = cfg;
      this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: cfg }, bubbles: true, composed: true }));
    });
  }

  set hass(hass) {
    this._hass = hass;
  }
}
class HcWeatherEditor extends HcSimpleEditor {
  static hint = "Die Entitäten werden automatisch gefunden. Andere Stationen im YAML-Editor zuordnen: entities: { temperature, humidity, wind_speed, wind_direction, rain_total, raining, sunshine, brightness, battery_low }.";
}
class HcGenericEditor extends HcSimpleEditor {
  static hint = "Das Gerät wird über seine Integration automatisch gefunden. Bei mehreren Geräten im YAML-Editor device_id angeben.";
}
class HcWallboxEditor extends HcSimpleEditor {
  static hint = "Fahrzeugbild: wird automatisch aus BavarianData übernommen. Sonst unter „Fahrzeugbild“ eine image.-Entität oder Bild-URL eintragen, „none“ für die Zeichnung.";
  setConfig(config) {
    super.setConfig(config);
    const wrap = document.createElement("div");
    wrap.innerHTML = `<label for="ci">Fahrzeugbild</label><input id="ci" value="${hcEsc(this._config.car_image || "")}" placeholder="automatisch (BavarianData)">`;
    this.shadowRoot.insertBefore(wrap, this.shadowRoot.querySelector(".hint"));
    wrap.querySelector("#ci").addEventListener("change", (ev) => {
      const cfg = { ...this._config };
      const v = ev.target.value.trim();
      if (v) cfg.car_image = v; else delete cfg.car_image;
      this._config = cfg;
      this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: cfg }, bubbles: true, composed: true }));
    });
  }
}
class HcNasEditor extends HcSimpleEditor {
  static hint = "Die DiskStation wird über die Integration „Synology DSM“ automatisch gefunden. Bei mehreren Geräten im YAML-Editor device_id angeben.";
}

class HcVentEditor extends HcSimpleEditor {
  static hint = "Modus, Zeitpläne („…plan Normal“) und Relais werden über den Namen „Lüftung“ gefunden. Sonst im YAML-Editor angeben: entity, schedules: { Normal: schedule.… }, stages: [switch.…], battery.";
}

class HcAlarmEditor extends HcSimpleEditor {
  static hint = "Weckzeit (input_datetime), Ein/Aus und die Wochentage (input_boolean …_montag … _sonntag) werden über „Wecker“ im Namen gefunden. Im YAML-Editor: light: switch.… zeigt das Licht im Bild; sonst entity, active, days: [7 Einträge Mo–So], automation.";
}
class HcHomeEditor extends HcSimpleEditor {
  static hint = "Räume, Personen, Geräte und Modi werden im YAML-Editor eingetragen (siehe README): persons, rooms (name, light, floor 0/1/outside, navigate), doors, devices, modes, temperature, pv, battery, ventilation, car, charging.";
}
class HcVacEditor extends HcSimpleEditor {
  static hint = "Je Karte ein Saugroboter. Akku, Verschleißteile, Karte und Raumtasten (button.…_clean_<raum>) werden über das Gerät gefunden. Im YAML-Editor: rooms: { Büro: button.… } ordnet Raumtasten zu, map: image.… bzw. live_map: camera.… setzt die Karte.";
  setConfig(config) {
    super.setConfig(config);
    const wrap = document.createElement("div");
    wrap.innerHTML = `<label for="en">Saugroboter</label><input id="en" value="${hcEsc(this._config.entity || "")}" placeholder="vacuum.…">`;
    this.shadowRoot.insertBefore(wrap, this.shadowRoot.querySelector(".hint"));
    wrap.querySelector("#en").addEventListener("change", (ev) => {
      const cfg = { ...this._config };
      const v = ev.target.value.trim();
      if (v) cfg.entity = v; else delete cfg.entity;
      this._config = cfg;
      this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: cfg }, bubbles: true, composed: true }));
    });
  }
}
class HcLightEditor extends HcSimpleEditor {
  static hint = "Ein Licht bzw. eine Hue-Raumgruppe. Hue-Szenen des Raums und die einzelnen Lampen werden selbst gefunden. Im YAML-Editor: name, scenes: [scene.…] (eigene Auswahl/Reihenfolge), max_scenes (Standard 6), show_lights: false.";
  setConfig(config) {
    super.setConfig(config);
    const wrap = document.createElement("div");
    wrap.innerHTML = `<label for="en">Licht</label><input id="en" value="${hcEsc(this._config.entity || "")}" placeholder="light.…">`;
    this.shadowRoot.insertBefore(wrap, this.shadowRoot.querySelector(".hint"));
    wrap.querySelector("#en").addEventListener("change", (ev) => {
      const cfg = { ...this._config };
      const v = ev.target.value.trim();
      if (v) cfg.entity = v; else delete cfg.entity;
      this._config = cfg;
      this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: cfg }, bubbles: true, composed: true }));
    });
  }
}
class HcTvEditor extends HcSimpleEditor {
  static hint = "Findet den Fernseher der Integration „Philips TV“ samt Ambilight und Fernbedienung selbst. Im YAML-Editor: entity: media_player.…, ambilight: light.…, remote: remote.…, show_volume: false (Ton läuft über einen Receiver), show_remote: false (ohne Fernbedienung).";
}
class HcReceiverEditor extends HcSimpleEditor {
  static hint = "Findet einen Onkyo-Receiver selbst. Im YAML-Editor: entity: media_player.…, zone2: media_player.… (oder false), source_names: { \"VIDEO2 ··· CBL/SAT\": \"Sat\" }.";
}
class HcAppleTvEditor extends HcSimpleEditor {
  static hint = "Findet die Apple TV der Integration „Apple TV“ selbst. Im YAML-Editor: entity, remote, apps: [Netflix, ZDF, …] für die Schnellwahl.";
}
const hcDefine = (tag, cls) => { if (!customElements.get(tag)) customElements.define(tag, cls); };
hcDefine("hc-weather-station-card", HcWeatherStationCard);
hcDefine("hc-diskstation-card", HcDiskStationCard);
hcDefine("hc-weather-station-card-editor", HcWeatherEditor);
hcDefine("hc-diskstation-card-editor", HcNasEditor);
hcDefine("hc-dishwasher-card", HcDishwasherCard);
hcDefine("hc-wallbox-card", HcWallboxCard);
hcDefine("hc-printer-card", HcPrinterCard);
hcDefine("hc-fritzbox-card", HcFritzBoxCard);
hcDefine("hc-ventilation-card", HcVentilationCard);
hcDefine("hc-waste-card", HcWasteCard);
hcDefine("hc-alarm-card", HcAlarmCard);
hcDefine("hc-home-card", HcHomeCard);
hcDefine("hc-camera-card", HcCameraCard);
hcDefine("hc-vacuum-card", HcVacuumCard);
hcDefine("hc-light-card", HcLightCard);
hcDefine("hc-tv-card", HcTvCard);
hcDefine("hc-receiver-card", HcReceiverCard);
hcDefine("hc-receiver-card-editor", HcReceiverEditor);
hcDefine("hc-appletv-card", HcAppleTvCard);
hcDefine("hc-appletv-card-editor", HcAppleTvEditor);
hcDefine("hc-tv-card-editor", HcTvEditor);
hcDefine("hc-light-card-editor", HcLightEditor);
hcDefine("hc-vacuum-card-editor", HcVacEditor);
hcDefine("hc-home-card-editor", HcHomeEditor);
hcDefine("hc-alarm-card-editor", HcAlarmEditor);
hcDefine("hc-ventilation-card-editor", HcVentEditor);
hcDefine("hc-generic-card-editor", HcGenericEditor);
hcDefine("hc-wallbox-card-editor", HcWallboxEditor);
window.customCards = window.customCards || [];
for (const c of [
  { type: "hc-weather-station-card", name: "Wetterstation (ha-cards)", description: "Himmel nach Messwerten, Temperatur mit Hoch/Tief, Windrose, Regen und Sonne heute." },
  { type: "hc-diskstation-card", name: "DiskStation (ha-cards)", description: "Synology NAS mit Plattenstatus, Belegung, CPU/RAM, Netzwerk und Sicherheitsberater." },
  { type: "hc-dishwasher-card", name: "Geschirrspüler (ha-cards)", description: "Home-Connect-Geschirrspüler: Programm, Restzeit, Fortschritt, Salz/Klarspüler, Start/Stopp." },
  { type: "hc-wallbox-card", name: "Ladestation (ha-cards)", description: "Tesla Wall Connector: Ladeleistung, Phasen, Ladevorgang, kWh heute/Monat/gesamt." },
  { type: "hc-printer-card", name: "Drucker (ha-cards)", description: "IPP-Drucker: Status und Tintenfüllstände mit Warnung." },
  { type: "hc-ventilation-card", name: "Lüftung (ha-cards)", description: "Lüftungsanlage: Modus wählen, Tagesplan aus den Zeitplänen, nächster Wechsel, Relaisprüfung." },
  { type: "hc-receiver-card", name: "AV-Receiver (ha-cards)", description: "Onkyo-Receiver: An/Aus, Lautstärke, Eingang, Klangmodus, Zone 2." },
  { type: "hc-appletv-card", name: "Apple TV (ha-cards)", description: "Apple TV: was gerade läuft mit Cover und Fortschritt, Wiedergabe, Apps, Fernbedienung." },
  { type: "hc-tv-card", name: "Fernseher (ha-cards)", description: "Philips TV: An/Aus, Lautstärke, Quelle, Ambilight mit Modi und Farbe, Fernbedienung mit Steuerkreuz." },
  { type: "hc-light-card", name: "Licht (ha-cards)", description: "Kompakte Lichtkarte für Hue-Räume: Ein/Aus, Helligkeit zum Ziehen, Weißtöne, Farbe, Hue-Szenen und einzelne Lampen." },
  { type: "hc-vacuum-card", name: "Saugroboter (ha-cards)", description: "Saugroboter mit Animation, Akku, Start/Pause/Station, Saugkraft, Reinigungsart, Grundriss mit Räumen zum Antippen und Verschleißteilen." },
  { type: "hc-camera-card", name: "Kameras (ha-cards)", description: "Eufy-Kameras im Raster: letzter Schnappschuss, Bewegung/Person, Akku, WLAN, Alarmmodus, Livebild per Tipp." },
  { type: "hc-home-card", name: "Hausstatus (ha-cards)", description: "Alles auf einen Blick: Haus mit beleuchteten Räumen, Personen, Hinweise, PV/Akku/Temperatur/Lüftung, Licht, Geräte, Hausmodi." },
  { type: "hc-alarm-card", name: "Wecker (ha-cards)", description: "Weckzeit in 5-Minuten-Schritten, Ein/Aus, Wochentage, nächster Wecker, Licht im Schlafzimmer." },
  { type: "hc-waste-card", name: "Müllabfuhr (ha-cards)", description: "Nächste Abholung je Tonne, Hinweis zum Rausstellen, Zwei-Wochen-Kalender (Waste Collection Schedule)." },
  { type: "hc-fritzbox-card", name: "FRITZ!Box (ha-cards)", description: "Internetverbindung, Durchsatz, Auslastung, Datenmenge heute, Geräte im Netz, WLAN und Gäste-WLAN mit QR-Code." },
]) if (!window.customCards.some((x) => x.type === c.type)) window.customCards.push({ ...c, preview: true });
console.info(`%c HA-CARDS %c ${HC_VERSION} `, "background:#2f7fe0;color:#fff;border-radius:3px 0 0 3px", "background:#14213d;color:#fff;border-radius:0 3px 3px 0");
