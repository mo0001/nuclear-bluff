# Atlantic Gate

**Setting:** A stylized Cold War Atlantic theater. The United States holds the south shore. The Soviet Union holds the north shore. The water between them is the contested Atlantic. This is a two-shore match map in the spirit of the design document’s Open Basin: a wide crossing, more than one approach lane, and terrain that still creates choke points.

**Default playable description:** Player is United States (south home). Enemy is Soviet (north home). Scope stays heading-up with own boat centered. Heading `000` is toward the enemy shore from a US start.

**Mirror, Soviet home:** Flip every `Y` coordinate (`Y' = -Y`). Soviet shore becomes own territory. US shore becomes enemy territory. Soviet home sits at `(0, +5.45)` compressed. Soviet boats spawn heading `180`. Nuclear launch uses distance to the US shore. Bearings reverse north/south. Terrain names stay in place and change sides.

**Release role:** First-release Atlantic match map. It fills the Open Basin slot. Narrow Strait remains a separate, tighter map.

---

## Zone boundaries

World frame: origin at mid-Atlantic. `+X` east, `+Y` north. Soft patrol box holds the fight on the water.

### Full-scale (production)

Theater water: shores about **280 nautical miles** apart. Patrol half-width **±110 nmi**. Shore-to-shore is large enough to lose contact, regroup, and choose a lane, and small enough that a 100-mile launch rule still leaves a real fight in the middle.

| Zone | Boundary | Meaning |
| --- | --- | --- |
| US land | South of the US shoreline, mean `Y ≈ -140 nmi` | Solid. Boats cannot enter. |
| Own territory (US) | US shore north to the US territorial line `Y = -90 nmi` | About 50 nmi of American coastal water. Home, spawn, shelf. |
| Contested Atlantic | `Y = -90 nmi` to `Y = +90 nmi` | 180 nmi of open match water. Lanes, banks, ridge. |
| Enemy territory (Soviet) | Soviet territorial line `Y = +90 nmi` north to Soviet shore `Y ≈ +140 nmi` | About 50 nmi of Soviet coastal water. |
| Soviet land | North of the Soviet shoreline | Solid. |
| US nuclear launch band | Within **100 nmi** of Soviet landmass: `Y ≥ +40 nmi` | ARM / LAUNCH legal here. Leaving the band cancels the armed state. |
| Soviet nuclear launch band | Within **100 nmi** of US landmass: `Y ≤ -40 nmi` | Same rule, mirrored. |
| Soft patrol | `X = ±110 nmi`, plus the two shores | PATROL LIMIT, then speed cut. |

The US launch band starts 50 nmi inside the contested zone and covers all Soviet coastal water. Reaching the band is required. Crossing the territorial line is not required.

### Compressed prototype (playable on the current scope)

Keep the current box so the heading-up scope, 3.4 km view, and 4.2–10 km sensors still work:

- `PATROL_X = 5.2`
- `FRIENDLY_SHORE_Y = -6.6` (US)
- `ENEMY_SHORE_Y = 6.6` (Soviet)
- Thermocline `78 m`
- Shore-to-shore `13.2 km`

**Scale key:** `1 compressed km ≈ 21.2 nmi`. The 100-mile launch rule becomes:

- `NUKE_RANGE = 4.7 km` (current mockup still uses `2.4 km` for control testing; this match map uses `4.7 km` so the compressed theater rehearses the 100-mile rule)

| Zone | Compressed `Y` | Full-scale equivalent |
| --- | --- | --- |
| US shore | `-6.6` | `-140 nmi` |
| US territorial line | `-4.24` | `-90 nmi` |
| Contested Atlantic | `-4.24` to `+4.24` | `-90` to `+90 nmi` |
| Soviet territorial line | `+4.24` | `+90 nmi` |
| Soviet shore | `+6.6` | `+140 nmi` |
| US launch line | `Y ≥ +1.89` (4.7 km from Soviet shore) | `Y ≥ +40 nmi` |
| Soviet launch line | `Y ≤ -1.89` | `Y ≤ -40 nmi` |
| Patrol | `X = ±5.2` | `X = ±110 nmi` |

Sensor ranges stay at the current prototype kilometers. On this scale they already match the full-scale nautical-mile values below.

---

## Layout and key locations

Shores are solid land with a slight irregular line, as in the prototype. Near each shore the seabed shallows. Banks are shallow water and weak cover. Rocks are hard obstacles: collision damages and stops the boat, and a rock on the sound path masks the return. Valleys are darker deep water and good hiding when the boat sits near the seafloor.

### Shores

- **US Atlantic Seaboard (south).** Mean shore `Y = -6.6`. A western cape bulge around `X = -3.4` makes a coastal lee. Shelf water is noisy and shallow.
- **Soviet Kola Front (north).** Mean shore `Y = +6.6`. An eastern fjord indent around `X = +3.2` pinches the northeast approach.

### Banks and islet

- **Sable Bank.** US shelf, west. Compressed center `(-3.2, -4.8)`, radius `0.9 km`. Full-scale about `68 nmi` west, `102 nmi` south of origin, radius `19 nmi`.
- **Azores Bank.** West-center of the contested zone. Compressed `(-2.4, +0.4)`, radius `1.1 km`. Broad shallow ground that splits the western lane.
- **Charlie Bank.** Soviet approaches, east. Compressed `(+3.0, +4.6)`, radius `0.85 km`.
- **Ridge Islet.** Small solid speck on the central spine. Compressed `(+0.4, +0.5)`, radius `0.18 km`. Landmark and local choke.

### Rock fields

Compressed `(x, y, r)` in km. Multiply by `21.2` for nmi.

**Ridge Spine (central choke chain)**  
`(0.2, -1.6, 0.30)`, `(0.6, -0.2, 0.34)`, `(0.1, +1.1, 0.32)`, `(0.8, +2.3, 0.28)`

**Azores scatter**  
`(-2.6, +0.9, 0.26)`, `(-1.8, -0.5, 0.24)`

**Eastern markers**  
`(+2.8, -1.0, 0.22)`, `(+2.4, +1.6, 0.26)`

**Coastal rocks**  
US `(-1.4, -3.6, 0.22)` · Soviet `(+1.6, +3.8, 0.24)`

Ridge gaps, the actual gates:

- South gap: about `X = -0.8`, `Y = -1.6`
- Mid gap: about `X = -0.6`, `Y = +0.4`
- North gap: about `X = -0.5`, `Y = +2.0`, plus a narrower east slot past the last spine rock

### Valleys

- **Western Deep.** `(-3.6, -1.8, 0.8)`
- **Central Trough.** `(-0.8, +0.6, 0.65)`
- **Eastern Trench.** `(+3.4, +0.3, 0.9)` — deepest hiding water
- **US Shelf Valley.** `(-2.2, -4.2, 0.55)`
- **Kola Approach Valley.** `(+1.8, +4.0, 0.55)`

### Approach lanes and chokes

Three lanes keep the GDD requirement that a team can lose contact and come from more than one side.

| Lane | Compressed `X` | Width | Character |
| --- | --- | --- | --- |
| Western | `-5.2` to `-2.2` | ~3.0 km / ~64 nmi | Long, open, Azores Bank on the inner edge. Recon country. |
| Central | `-1.2` to `+1.2` | ~2.4 km, pinched to ~1.2–1.6 km at the gaps | Shortest water to the far shore. Ridge Spine, islet, mine country. |
| Eastern | `+2.2` to `+5.2` | ~3.0 km / ~64 nmi | Trench water, Charlie Bank near the Soviet end. Passive-listen country. |

Choke points: the three ridge gaps, the west slot between Azores Bank and the west patrol edge, and the east slot between Charlie Bank and the Soviet fjord.

From US home `(0, -5.45)`:

- Soviet shore center: bearing `000`, range **12.1 km** / **256 nmi**
- US launch line: bearing `000`, range **7.3 km** / **156 nmi**
- Western lane mouth: about `330`, range **4 km**
- Central south gap: about `350`, range **4 km**
- Eastern lane mouth: about `030`, range **4 km**

---

## Spawn and home bases

Boats start inside own territory, off the shelf rocks, and far enough from the enemy spawn that opening detection is not automatic.

### United States (default player)

- **Home base:** `(0, -5.45)`, radius `0.5 km` compressed / `(0, -116 nmi)`, radius `12 nmi` full-scale. Rearm circle, same job as the current `HOME_BASE`.
- **Spawn box:** `X = -1.6` to `+1.6`, `Y = -5.35` to `-5.05`. Start depth **120 m**, below the 78 m layer. Start heading **000**.
- **Suggested 5-boat line, west to east:** recon `(-1.4, -5.2)`, attack `(-0.7, -5.2)`, balanced `(0.0, -5.15)`, repair `(+0.7, -5.2)`, mine `(+1.4, -5.2)`.
- **4v4:** drop balanced; keep the four specialists.
- Player start stays just north of the home circle, as the current prototype start is just north of home. After spawn, boats are still inside US territory until they cross `Y = -4.24`.

### Soviet (enemy on the default map)

- **Home base:** `(0, +5.45)`, radius `0.5 km`.
- **Spawn box:** `X = -1.6` to `+1.6`, `Y = +5.05` to `+5.35`. Depth **120 m**. Heading **180**.
- Same 5-boat line, `Y` flipped.

**Opening detection.** Spawn-to-spawn range is about **10.4 km** / **220 nmi**. Recon active range is **10.0 km** / **212 nmi**, so a recon boat still in its spawn box cannot hear the far spawn. Attack, repair, mine, and balanced boats hear even less. First possible contact is after one or both sides leave home water toward the territorial line. That keeps the start outside immediate enemy detection.

Current mockup player start is `(0, -4.05)`. On Atlantic Gate that point sits on the US territorial line. Use the deeper spawn box for this match map so the opening minutes are a departure from home water.

---

## Sonar gameplay notes

Prototype sensor ranges, which this compressed map keeps:

| Role | Active | Passive |
| --- | ---: | ---: |
| Recon | 10.0 km / 212 nmi | 6.2 km / 131 nmi |
| Attack | 8.0 km / 170 nmi | 4.5 km / 95 nmi |
| Repair | 7.5 km / 159 nmi | 4.8 km / 102 nmi |
| Mine warfare | 7.0 km / 148 nmi | 4.2 km / 89 nmi |
| Balanced | 8.5 km / 180 nmi | 5.0 km / 106 nmi |

View scale stays about **3.4 km**. A boat sees a local picture, not the whole Atlantic. Contacts outside sensor range stay off the scope.

**Lane width versus hearing.** A 3.0 km lane is narrower than every role’s passive range, so a listener sitting in a lane can cover that lane. Mine-warfare passive at 4.2 km covers one lane and the near edge of the next. Recon passive at 6.2 km covers a full lane plus the adjacent gap. Recon active at 10.0 km, from the basin center, can reach both patrol edges. That is the recon job on an Open Basin map: hold a track across lanes.

**Where passive listening matters.** Lane mouths just outside each territorial line. The Eastern Trench. The lee of Azores Bank and Charlie Bank. Ridge-gap approaches, where a silent boat can wait for propeller noise. In passive mode, CONTACT ENTERING AREA is often the first hard alert.

**Where active ping is risky.** Ridge gaps, because a ping in a 1.2–1.6 km gate lights the gate and both neighboring lanes. Inside the 100-mile / 4.7 km launch band, because the launching boat is already committed and a ping draws the intercept. Near either home shelf, because the coastal water is shallow and returns are less masked.

**Rocks.** The Ridge Spine and Azores scatter break line of sound. A masked return drops to the prototype rock-block strength. Use rocks as cover when crossing, and as ambush walls when holding a gap. Collision still damages and stops the boat.

**Thermocline and depth.** Layer at **78 m**. A boat above the layer and a boat below it hear each other at reduced strength (prototype cross-layer mask `0.38`). Opening depth **120 m** starts both teams below the layer. Choices:

- **50–70 m:** above the layer, better active paint, louder to anyone else above the layer.
- **100–140 m:** below the layer, standard transit.
- **Near seabed in a valley:** extra mask from the prototype seafloor rule. Eastern Trench and Central Trough are the best hide depths. The shelf near either shore is too shallow for that trick.

**Mines.** Central gaps and the US launch line are the natural fields. A mine-warfare boat with 8 mines can seed one gap hard or split a thinner field across two gaps. The pressure gauge still gives only a coarse bearing, so a mined gate stays tense.

**Launch pressure.** From the US spawn, the boat must cover about **7.3 km** to the launch line, then hold inside 4.7 km of the Soviet shore for ARM and LAUNCH. The Soviet team wins the same way against the US shore. Blocking is detection, damage, propeller hits, mines, and forcing a longer route around the ridge.

---

## Diagram and zone table

South at the bottom (US / own). North at the top (Soviet / enemy). Compressed kilometers.

```text
                         SOVIET KOLA FRONT
                    ~~~~ land, solid ~~~~
        X=-5.2                                              X=+5.2
 Y+6.6  =====================================================  Soviet shore
        |  fjord indent                              Charlie  |
 Y+5.45 |              SOVIET HOME (0,+5.45)           Bank   |
 Y+5.2  |           Soviet spawn box, hdg 180                 |
        |              ENEMY TERRITORY                        |
 Y+4.24 |------------- Soviet territorial line ---------------|
        |  Kola Approach Valley          coastal rock         |
 Y+1.89 |============= US NUCLEAR LAUNCH LINE ================|
        |         (within 4.7 km / 100 nmi of Soviet land)    |
        |                                                     |
        | WEST LANE     CENTRAL LANE        EAST LANE         |
        |  open water   RIDGE SPINE         EASTERN TRENCH    |
 Y+0.5  | Azores Bank   Ridge Islet         trench rocks      |
        | Azores rocks  mid gap ~X-0.6                        |
        |               south gap ~X-0.8                      |
 Y 0.0  |                 MID-ATLANTIC                        |
        |            CONTESTED ZONE                           |
        | Western Deep                                        |
        |                                                     |
 Y-1.89 |=========== SOVIET NUCLEAR LAUNCH LINE ==============|
        |         (within 4.7 km / 100 nmi of US land)        |
 Y-4.24 |------------- US territorial line -------------------|
        |  Sable Bank     coastal rock     US Shelf Valley    |
 Y-5.2  |            US spawn box, hdg 000                    |
 Y-5.45 |              US HOME (0,-5.45)                      |
 Y-6.6  =====================================================  US shore
                    ~~~~ land, solid ~~~~
                      US ATLANTIC SEABOARD

 Patrol limits X = ±5.2. Soft PATROL LIMIT at the edges.
 Heading-up: own boat stays at scope center.
```

### Zone table

| Zone | US player (default) | Soviet player (mirror) | Compressed bounds | Full-scale bounds |
| --- | --- | --- | --- | --- |
| Own land | US Atlantic Seaboard | Soviet Kola Front | South of `Y=-6.6` | South of `-140 nmi` / flipped |
| Own territory | US coastal water | Soviet coastal water | `Y=-6.6` to `-4.24` | `-140` to `-90 nmi` |
| Own home / spawn | `(0, -5.45)` / south box | `(0, +5.45)` / north box | radius `0.5 km` | radius `12 nmi` |
| Contested Atlantic | Mid-basin | Mid-basin | `Y=-4.24` to `+4.24` | `-90` to `+90 nmi` |
| Enemy territory | Soviet coastal water | US coastal water | `Y=+4.24` to `+6.6` | `+90` to `+140 nmi` |
| Enemy land | Kola Front | US Seaboard | North of `Y=+6.6` | North of `+140 nmi` |
| Own launch band | `Y ≥ +1.89` | `Y ≤ -1.89` | 4.7 km from enemy shore | 100 nmi from enemy shore |
| Enemy launch band | `Y ≤ -1.89` | `Y ≥ +1.89` | same rule | same rule |
| Patrol | `X=±5.2`, both shores | same | soft limit | `X=±110 nmi` |

---

## Full-scale versus compressed prototype

| Item | Full-scale Atlantic Gate | Compressed, current scope | Current mockup today |
| --- | --- | --- | --- |
| Theater | 280 nmi shore to shore, ±110 nmi wide | 13.2 km by 10.4 km | same box, unnamed two-shore test |
| Launch range | 100 nmi from enemy landmass | 4.7 km | 2.4 km control-test range |
| Home | US `(0, -116 nmi) r=12` | `(0, -5.45) r=0.5` | US home only, same point |
| Sensors | 89–212 nmi, same role order | 4.2–10.0 km | same km values |
| View | local, heading-up | about 3.4 km | 3.4 km |
| Thermocline | 78 m | 78 m | 78 m |
| Scale key | `1 km compressed = 21.2 nmi` | playable now | control prototype |

The compressed map is the one that can actually be played on the current scope. Full-scale numbers are the production chart. Match time still uses the prototype’s compressed clock; 280 nmi is chart distance, not a real-time ocean crossing.

---

## Implementation notes for later

Do not change files now. When the map is built:

1. Add a second home at `(0, +5.45)` and pick home/spawn from the player’s team.
2. Replace the current unnamed rock and valley lists with the Atlantic Gate lists above.
3. Draw territorial lines at `Y = ±4.24` and both 4.7 km launch bands, still measuring launch from the enemy shoreline, not the map edge.
4. Keep heading-up, own-boat-centered scope, soft `PATROL_X`, solid shores, rock collision, valley seabed, 78 m layer, and rock/thermocline/seafloor masks.
5. Spawn teams in the boxes above at 120 m, headings `000` and `180`.
6. On a Soviet-home match, flip `Y` or swap which shore is friendly; keep the same terrain.
7. Leave `NUKE_RANGE = 2.4` only if the old control test must stay intact. Atlantic Gate match play uses `4.7 km` compressed and **100 nmi** full-scale.
8. Scale full-map sensor ranges with the theater and keep role order: recon farthest, mine warfare shortest.
9. 5v5 uses all five roles. 4v4 drops balanced by default.
10. Win remains: one boat inside launch range of the enemy shore completes ARM then LAUNCH. Leaving the band cancels the armed state.
