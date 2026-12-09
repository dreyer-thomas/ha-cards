# ha-cards – Dashboard-Karten für Home Assistant

Karten im Stil der Growatt-SPH-Karte aus
[growatt-modbus-ha](https://github.com/dreyer-thomas/growatt-modbus-ha). Alle finden ihre
Entitäten selbst – die minimale Konfiguration ist nur der Kartentyp.

| Wetterstation | Regen & Wind | Nacht | DiskStation | Warnung |
|---|---|---|---|---|
| ![](screenshots/wetterstation.png) | ![](screenshots/wetterstation-regen.png) | ![](screenshots/wetterstation-nacht.png) | ![](screenshots/diskstation.png) | ![](screenshots/diskstation-warnung.png) |

## Installation

Marketplace (HACS): **Einstellungen → Marketplace → Aus Link hinzufügen** →
`https://github.com/dreyer-thomas/ha-cards`, Kategorie **Dashboard**, herunterladen, Seite neu laden.

Manuell: `dist/ha-cards.js` nach `/config/www/` kopieren und unter
Einstellungen → Dashboards → ⋮ → Ressourcen als JavaScript-Modul `/local/ha-cards.js` eintragen.

## Wetterstation

```yaml
type: custom:hc-weather-station-card
title: Wetterstation   # optional
```

- Himmel nach Messwerten: Sonne (Sonnenscheindauer zählt gerade hoch), bewölkt, Regen
  (Regensensor), Nacht (`sun.sun`), Wind ab 20 km/h mit Böen-Animation
- Temperatur mit Tageshoch und -tief, Windrose mit Richtung und Schwankungsbereich
- Kacheln: Luftfeuchte, Wind, Regen heute, Sonne heute – ein Klick öffnet den Verlauf
- Warnung bei schwacher Batterie

Gefunden wird automatisch eine Homematic-Station (HM-WDS100 u. ä., Integration
„Homematic(IP) Local“). Andere Stationen per Zuordnung:

```yaml
type: custom:hc-weather-station-card
entities:
  temperature: sensor.aussen_temperatur
  humidity: sensor.aussen_feuchte
  wind_speed: sensor.wind
  wind_direction: sensor.windrichtung      # Grad, 0 = Nord
  rain_total: sensor.regenzaehler          # fortlaufender Zähler in mm
  raining: binary_sensor.regen
  sunshine: sensor.sonnenscheindauer       # fortlaufender Zähler in min
```

„Regen heute“, „Sonne heute“ und Hoch/Tief kommen aus der Langzeitstatistik von Home Assistant.

## DiskStation

```yaml
type: custom:hc-diskstation-card
title: DiskStation   # optional, sonst Gerätename
```

- NAS-Grafik mit einer Status-LED pro Laufwerksschacht, Netzwerkverkehr als Fluss
- Statuszeile nach Wichtigkeit: defekte Platte → Volume-Problem → DSM-Update → Sicherheitsberater
- Belegung des Volumes mit freiem Platz, CPU, Arbeitsspeicher, Upload, Download
- Liste der Platten mit Status und Temperatur (Klick öffnet den Temperaturverlauf)

Benötigt die Integration **Synology DSM**. Bei mehreren DiskStations `device_id:` angeben.

## Geschirrspüler

```yaml
type: custom:hc-dishwasher-card
```

| Läuft | Bereit |
|---|---|
| ![](screenshots/geschirrspueler.png) | ![](screenshots/geschirrspueler-bereit.png) |

- Küchenzeile mit Gerät: Restzeit im Display, Fortschrittsleiste, „infoLight“ auf dem Boden während des Programms,
  offene Tür mit Korb, Funkeln wenn fertig
- Statuszeile: „Läuft · fertig um 12:25“, „Startvorwahl“, „Fertig – bitte ausräumen“, Störung
- Fortschritt und Restzeit, Kacheln für Programm, Tür, Salz und Klarspüler, Hinweise bei Nachfüllbedarf
- **Programm starten** (gewähltes Programm, nur wenn Fernstart aktiv ist) und **Programm stoppen** – jeweils mit Rückfrage

Benötigt die Integration **Home Connect**.

## Ladestation

```yaml
type: custom:hc-wallbox-card
```

| Lädt | Frei |
|---|---|
| ![](screenshots/ladestation.png) | ![](screenshots/ladestation-frei.png) |

- Wallbox mit Statusring, Ladekabel und Auto, Energiefluss beim Laden
- Zeigt das Foto des eigenen Autos, wenn die Integration **BavarianData** ein Fahrzeugbild liefert (wird automatisch erkannt). Sonst eine Zeichnung.

```yaml
type: custom:hc-wallbox-card
car_image: image.mein_auto   # eigenes Bild: image-Entität, Entität mit Bild oder URL; "none" = Zeichnung
```
- Leistung, Energie des Ladevorgangs, Ströme je Phase (L1–L3)
- kWh heute, im laufenden Monat (aus der Langzeitstatistik) und gesamt, Griff-Temperatur

Benötigt die Integration **Tesla Wall Connector**.

## Drucker

```yaml
type: custom:hc-printer-card
```

![](screenshots/drucker.png)

- Drucker mit Tintentanks im Bild, Papier läuft beim Drucken heraus
- Füllstand je Farbe mit Warnschwelle des Druckers, Warnung „… bald nachfüllen“

Benötigt die Integration **Internet Printing Protocol (IPP)**.

## Lüftung

```yaml
type: custom:hc-ventilation-card
```

| Nach Plan | Party (manuell) |
|---|---|
| ![](screenshots/lueftung.png) | ![](screenshots/lueftung-party.png) |

- Haus mit Lüftungsgerät: Lüfterrad und Luftströme (Frischluft/Fortluft) laufen je nach Stufe schneller
- Moduswahl per Tipp (Optionen des `input_select`), Anzeige „nach Plan“ oder „manuell“
- Tagesverlauf heute und morgen aus den Zeitplänen, nächster Wechsel
- Warnt, wenn die Relais der Stufen (z. B. Homematic HM-LC-Sw4-WM) nicht zum Modus passen, und bei schwacher Batterie

Gedacht für Anlagen, deren Stufe über einen `input_select` und Automationen geschaltet wird.
Gefunden wird alles mit „Lüftung“ im Namen; sonst angeben:

```yaml
type: custom:hc-ventilation-card
entity: input_select.lufter_haus
schedules:            # Zeitplan je Modus (schedule-Helfer)
  Normal: schedule.luftungsplan_normal
  Niedrig: schedule.luftungsplan_niedrig
stages: [switch.stufe_1, switch.stufe_2, switch.stufe_3, switch.stufe_4]   # optional, in Reihenfolge der Modi
```

Die Zeiten der Pläne kann nur ein Administrator-Konto lesen; sonst zeigt die Karte nur den nächsten Wechsel.

## Kameras

```yaml
type: custom:hc-camera-card
```

![](screenshots/kameras.png)

- Alle Kameras im Raster mit dem letzten Ereignisbild; die verschlüsselten Eufy-Cloud-Vorschaubilder werden nicht verwendet
- Bewegung und Personenerkennung: Rahmen und pulsierender Punkt, solange erkannt; sonst „Person · 14:32“
- Akku (rot unter 20 %), WLAN-Balken, „LIVE“ während eines Streams, ausgeschaltete Kameras grau
- Alarmmodus der Basis umschalten (Aus / Zuhause / Abwesend), Hinweis bei ausgelöstem Alarm
- Livebild schnell per WebRTC: Ist die App **go2rtc** installiert, öffnet ein Tipp ein eigenes Vollbild mit dem go2rtc-Player
  (Bild nach wenigen Sekunden, ✕ oder Esc beendet den Stream). Ohne go2rtc oder mit `player: ha` die große Ansicht von Home Assistant.
  Benötigt ein Administrator-Konto (Ingress); sonst `go2rtc_url: http://<host>:1984/`. Andere Kameras: `streams: { camera.x: <go2rtc-Name> }`.
- Die HomeBase kann nur ein Livebild gleichzeitig. Läuft noch eine andere Kamera, wird sie erst beendet; hängt sie, startet die Karte kein neues Bild
  (go2rtc bekommt alle Kameras über denselben Eingang, sonst käme das Bild der falschen Kamera) und meldet das.
- Tipp auf eine Kamera startet das Livebild (P2P) und öffnet es, sobald es läuft; „LIVE“ mit ■ zum Beenden,
  automatisches Ende nach `live_minutes` (Standard 3, 0 = nie). Benötigt die App **go2rtc** (AlexxIT)
- Letztes Bild bleibt stehen: Beim Beenden eines Livebilds speichert die Karte ein Standbild unter `/config/www/hc-cams/<kamera>.jpg`;
  die Karte zeigt das jüngste Bild mit „Bild vor 12 min“. Regelmäßige Bilder liefert ein Skript, das kurz den Stream startet:

```yaml
# Skript „Kamera-Schnappschuss“ (Feld camera), aufgerufen z. B. alle 30 min per Automation
- action: button.press               # button.<kamera>_start_p2p_stream
- wait_template: "{{ is_state(camera, 'streaming') }}"
- delay: 8
- action: camera.snapshot
  data: { filename: "/config/www/hc-cams/{{ camera.split('.')[1] }}.jpg" }
- action: button.press               # button.<kamera>_stop_p2p_stream
```

  Anderer Ordner: `snapshot_url: /local/…/`, abschalten mit `snapshot_url: false`.
- Ereignisbilder: Legt eine Automation bei Bewegung Bilder als `/config/www/hc-cams/events/<kamera>_0.jpg … _9.jpg` ab
  (Ringpuffer) und zählt dabei `counter.kamera_ereignis_<kamera>` hoch, zeigt die Kachel ein Bildsymbol mit der Anzahl.
  Ein Tipp darauf öffnet die Bilder mit Datum und Uhrzeit zum Durchblättern. Abschalten: `events: false`.

Findet die Kameras der Integration **Eufy Security** (eufy-security-ws) selbst. Akku, WLAN, Stream-Status und die Tasten „Start/Stop P2P Stream“ sind dort
anfangs deaktiviert und müssen in den Entitäten eingeschaltet werden. Andere Kameras: `cameras: [camera.…]`, `alarm: alarm_control_panel.…`.

## AV-Receiver

```yaml
type: custom:hc-receiver-card
title: Receiver
```

![](screenshots/receiver.png)

- Receiver mit Display (Eingang, Klangmodus, Lautstärke) und Lautstärkeknopf
- Ein/Aus, Lautstärke (ziehen oder ±), Stumm, Eingang, Klangmodus, Zone 2 an/aus
- Eingänge der Onkyo-Integration werden lesbar gekürzt („VIDEO2 ··· CBL/SAT“ → „CBL/SAT“), eigene Namen mit
  `source_names: { "VIDEO2 ··· CBL/SAT": Sat-Receiver }`

## Apple TV

```yaml
type: custom:hc-appletv-card
```

![](screenshots/appletv.png)

- Was gerade läuft: Cover (unscharf als Hintergrund), App, Titel, Serie/Interpret, Fortschritt mit Zeit; ohne Cover das App-Symbol aus dem App Store (sonst eine Kachel mit den Anfangsbuchstaben)
- Zurück / Abspielen-Pause / Weiter, Lautstärke, Aufwecken/Ruhezustand
- Apps mit einem Tipp starten (Schnellwahl über `apps: [Netflix, ZDF, …]`, „+n“ zeigt alle)
- Apps ausblenden: `hide_apps: [Spotify, Arcade, …]`
- App-Symbole: werden im Browser per App-Store-Suche nach dem App-Namen geladen und zwischengespeichert; nur eindeutige Treffer.
  Eigene Symbole: `app_icons: { Das Erste: /local/icons/daserste.png }`, abschalten mit `app_icons: false`
- Fernbedienung: Steuerkreuz, Zurück, Home, Menü, Wiedergabe, ±10 s

Mit tvOS 26 meldet das Apple TV die laufende App oft nicht zurück an Home Assistant. Die Karte merkt sich deshalb die zuletzt über sie gestartete App (je Gerät im Browser) und zeigt diese an, bis Home Assistant eine andere App meldet, das Apple TV schlafen geht oder 12 Stunden vergangen sind.

## Fernseher

```yaml
type: custom:hc-tv-card
title: Fernseher
```

![](screenshots/fernseher.png)

- Fernseher an der Wand mit Ambilight-Schein in der aktuellen Farbe, Sender/App auf dem Bildschirm
- Ein/Aus, Lautstärke (ziehen oder ±), Stumm, Quelle wählen
- Ambilight an/aus, Modi (Lava, Tiefsee, Natur, Lounge, Expert …), Farbe
- Fernbedienung: Steuerkreuz mit OK, Zurück, Home, Menü, TV, Sender ±, Wiedergabe, Info

Findet Fernseher, Ambilight und Fernbedienung der Integration **Philips TV** selbst (`entity`, `ambilight`, `remote` zum Überschreiben).
Läuft der Ton über einen Receiver: `show_volume: false`; ohne Fernbedienung: `show_remote: false`.

## Licht (Hue-Raum)

```yaml
type: custom:hc-light-card
entity: light.fernseher
```

| An mit Szene | Küche mit ausgefallenen Lampen |
|---|---|
| ![](screenshots/licht.png) | ![](screenshots/licht-kueche.png) |

- Kompakt: Lampe leuchtet in der aktuellen Farbe, Ein/Aus-Schalter, Helligkeit zum Ziehen oder Tippen
- Weißtöne (Kerze, Warm, Neutral, Kalt) und Farbwahl
- Hue-Szenen des Raums, zuletzt genutzte zuerst; die aktive Szene ist hervorgehoben, ★ = dynamische Szene
- Einzelne Lampen der Gruppe zum Schalten; nicht erreichbare Lampen werden markiert

Findet die Szenen der **Philips Hue**-Integration über den Raumnamen. Andere Lichter funktionieren auch (ohne Szenen).
Optionen: `name`, `scenes: [scene.…]` (eigene Auswahl und Reihenfolge), `max_scenes` (Standard 6), `show_lights: false`.

## Saugroboter

```yaml
type: custom:hc-vacuum-card
entity: vacuum.wohnzimmer_robovac_unten
```

| Lädt in der Station | Saugt |
|---|---|
| ![](screenshots/sauger.png) | ![](screenshots/sauger-saugt.png) |

- Roboter von oben: steht in der Station (Ladeanzeige blinkt), fährt beim Saugen Bahnen, rotiert bei Störung
- Akku, Fläche und Dauer der aktuellen bzw. letzten Reinigung
- Saugen / Pause / Weiter, Stopp, zur Station, Finden, Staub absaugen (je nach Gerät)
- Saugkraft und Reinigungsart (Saugen, Wischen, Beides, Erst saugen) direkt umschalten
- Kartenbild des Roboters (beim Saugen die Live-Karte); Tipp auf einen Raum im Bild oder unten saugt ihn (mit Rückfrage).
  Umschaltbar auf einen gezeichneten Grundriss, als Standard mit `map_style: plan`
- Verschleißteile (Filter, Bürsten, Staubbeutel) mit Restanteil, gelb unter 30 %, rot unter 10 %; Fehler und Warnungen unten

Je Saugroboter eine Karte. Akku, Sensoren, Karte und Raumtasten (`button.…_clean_<raum>`) gehören zum selben Gerät und werden selbst gefunden
(getestet mit **eufy Clean Local** und **Eufy Robovac MQTT**). Heißt ein Raum inzwischen anders als seine Taste, ordnet `rooms: { Büro: button.… }` zu;
`map: image.…` und `live_map: camera.…` setzen die Karte.

## Hausstatus

| Nacht | Tag mit Hinweisen |
|---|---|
| ![](screenshots/hausstatus.png) | ![](screenshots/hausstatus-tag.png) |

Alles auf einer Karte:

- Haus im Schnitt: Räume leuchten, wenn das Licht an ist (Tipp auf einen Raum öffnet dessen Ansicht), Außenlampe,
  PV-Module leuchten je nach Leistung, Akku-Füllstand, Wallbox mit Auto, Lüfterrad nach Lüftungsstufe, offene Tür blinkt rot,
  Himmel nach Sonnenstand, Außentemperatur
- Personen mit Bild (grauer, wenn unterwegs)
- Hinweise: offene Türen, Müll heute/morgen (Waste Collection Schedule), Auto lädt, Akku niedrig – sonst „Alles ruhig“
- PV, Akku, Temperatur mit Tief/Hoch heute, Lüftung (Tipp öffnet den Verlauf)
- Licht je Raum schalten, „alle aus“; Geräte schalten; Hausmodi (Automation/Skript/Szene auslösen)
- Programme wie die Weihnachtsbeleuchtung: an/aus und wann sie das nächste Mal an- oder ausgeht; nur sichtbar,
  solange die zugehörige Automation eingeschaltet ist (Stern am Giebel, wenn an)
- Sprungziele für PV, Akku, Temperatur und Lüftung über `links`

```yaml
type: custom:hc-home-card
title: Zuhause
persons: [person.anna, person.ben]
temperature: sensor.aussentemperatur
pv: sensor.pv_leistung
battery: sensor.akku_ladestand
ventilation: input_select.lueftung
car: binary_sensor.auto_angesteckt
charging: binary_sensor.auto_laedt
rooms:            # floor: 0 = Erdgeschoss, 1 = Obergeschoss, outside = Außenlampe
  - { name: Wohnzimmer, short: Wohnen, light: light.wohnzimmer, floor: 0, navigate: /dashboard-eg/wohnzimmer }
  - { name: Schlafzimmer, light: light.schlafzimmer, floor: 1 }
  - { name: Terrasse, light: light.terrasse, floor: outside }
doors:   [{ entity: binary_sensor.terrassentuer, name: Tür Terrasse }]
devices: [{ entity: media_player.tv, name: TV, icon: tv }]
modes:   [{ entity: automation.abendstimmung, name: Abendstimmung, icon: moon }]
programs:
  - { name: Weihnachtsbeleuchtung, schedule: schedule.weihnachten, active: automation.weihnachten_an, icon: star }
links:   { pv: /dashboard-technik/energie, battery: /dashboard-technik/energie, temperature: /dashboard-technik/wetter, ventilation: /dashboard-technik/luftung }
```

## Wecker

```yaml
type: custom:hc-alarm-card
light: switch.bettlicht
```

| Nacht | Licht an |
|---|---|
| ![](screenshots/wecker.png) | ![](screenshots/wecker-licht.png) |

- Schlafzimmer mit Nachttischlampe (leuchtet, wenn das Licht an ist) und Himmel nach Sonnenstand
- Weckzeit groß, ± 5 Minuten, Tipp auf die Zeit öffnet die Zeitauswahl; Wecker ein/aus
- Wochentage Mo–So einzeln schaltbar, Kurzwahl „Mo–Fr“, „täglich“, „Sa + So“
- nächster Wecker („morgen · in 8 h 12 min“), zuletzt geweckt, Lichtstatus

Gedacht für einen Wecker aus Helfern: `input_datetime` (Zeit), `input_boolean` (aktiv) und je Wochentag ein
`input_boolean` mit Endung `_montag` … `_sonntag`. Die Automation prüft den Wochentag selbst. Gefunden wird
alles mit „Wecker“ im Namen; sonst angeben:

```yaml
type: custom:hc-alarm-card
light: switch.bettlicht          # optional: Licht im Bild und als Kachel
entity: input_datetime.wecker
active: input_boolean.wecker_aktiv
days: [input_boolean.wecker_montag, …, input_boolean.wecker_sonntag]
automation: automation.wecker_bettlicht
```

## Müllabfuhr

```yaml
type: custom:hc-waste-card
```

![](screenshots/muell.png)

- Tonnen vor dem Zaun; was heute oder morgen abgeholt wird, steht an der Straße
- „Morgen: Biomüll – heute Abend rausstellen“, je Tonne der nächste Termin
- Kalender der laufenden und nächsten Woche mit farbigen Punkten

Benötigt die Integration **Waste Collection Schedule** (Sensoren mit der Darstellung „upcoming“ liefern alle Termine).
Andere Sensoren: `entities: [sensor.…]`.

## FRITZ!Box

```yaml
type: custom:hc-fritzbox-card
```

| Online | Offline |
|---|---|
| ![](screenshots/fritzbox.png) | ![](screenshots/fritzbox-offline.png) |

- Router mit Status-LEDs, WLAN-Wellen und Datenfluss zum Internet; Unterbrechung rot markiert
- Download/Upload in Mbit/s, Auslastung des Anschlusses, Leitungswerte (DSL)
- Datenmenge heute (empfangen/gesendet), Geräte im Netz (WLAN/LAN), CPU-Temperatur
- WLAN und Gäste-WLAN schalten; QR-Code des Gäste-WLANs per Tipp. Abschalten des Haupt-WLANs wird vorher bestätigt
- Hinweis bei verfügbarem FRITZ!OS-Update

Benötigt die Integration **AVM FRITZ!Box Tools**. Repeater werden übergangen; bei mehreren Routern `device_id` angeben.

## Entwicklung

`tools/preview.html` zeigt die Karten mit Beispieldaten im Browser
(`?card=weather`, `nas`, `dw`, `wb`, `pr`, `fb`, `vent`, `waste`, `alarm`, `home`, `cams`, `vac`, `light`, `tv`, `rx` oder `atv`; Testbilder für `cams` und `vac` unter `tools/mock/`).

Gestaltung angelehnt an die Karten von [BavarianData](https://github.com/JustChr/BavarianData) (MIT).

## Haftung

MIT-Lizenz, Nutzung auf eigene Verantwortung.
