# Nuclear Bluff
## Game Design Document

| Field | Value |
| --- | --- |
| Document status | Design baseline for control and interface implementation |
| Audience | Control design team |
| Language | English |
| Game title | Nuclear Bluff |
| Primary reference prototype | `sonar-scope-mockup.html` |
| Inspiration | *Submarine War* by Nuclear Games, recast as a sonar-scope game rather than a side-view game |

This document defines the intended game. Where the current browser prototype compresses distance so a match can be tested on one screen, the design values below are authoritative. Prototype scale notes are called out where they differ.

---

## 1. Purpose

Nuclear Bluff is a team submarine game fought entirely through sonar. Two sides, Team Red and Team Blue, deploy submerged boats between opposing shores. The match is won by bringing a boat within nuclear launch range of the enemy landmass and completing a launch, while preventing the opposing team from doing the same.

The player never sees a conventional battlefield view. The primary picture is a top-down sonar scope. Contacts are interpreted from shape, bearing, range, depth, and sound, not from a visible ocean scene.

The control design must make a dense set of helm, sonar, and weapon actions readable on desktop and mobile, using physical console hardware rather than generic interface panels.

---

## 2. Match structure

### 2.1 Teams and format

- Team Red represents the Soviet side.
- Team Blue represents the United States side.
- Supported formats are 4 versus 4 and 5 versus 5.
- Each team fields one submarine per player.
- In the 5 versus 5 format, the team composition is one boat of each role: sonar/recon, attack, repair, mine warfare, and balanced.
- In the 4 versus 4 format, the team omits one role. The recommended default omission is balanced, so the four specialist roles remain present. A lobby may choose a different omission.

### 2.2 Objective

A team wins when one of its submarines reaches nuclear launch range of the enemy shore and completes the nuclear launch sequence.

Launch range is approximately 100 miles from the enemy landmass.

A team also wins if the opposing team can no longer contest the approach and no opposing boat remains able to launch. The primary win condition remains a completed nuclear launch.

### 2.3 Blocking

Reaching launch range is necessary and not sufficient. The enemy team blocks an approach by:

- detecting and tracking the advancing boat,
- damaging or sinking it,
- immobilizing it with a propeller hit,
- mining the approach lanes,
- forcing it off course around terrain,
- and threatening the launch window before the arming sequence completes.

A boat that is downed cannot launch. A boat that leaves launch range loses the armed state.

### 2.4 Match length and theater size

The playable water is large enough for a team to lose contact, regroup, and approach from more than one lane. It is not so large that players cannot reacquire one another. Soft boundaries and range indicators keep the fight inside a readable theater.

---

## 3. Maps

Each map is a two-shore theater.

- Friendly landmass lies behind the team's start line.
- Enemy landmass lies ahead, at the far edge of the sonar picture.
- Open water, valleys, and rock formations lie between the shores.

Two maps are required for the first release.

### 3.1 Map A — Narrow Strait

A shorter crossing with fewer but tighter lanes. Rock fields pinch the center. This map favors mine warfare and close passive listening.

### 3.2 Map B — Open Basin

A wider crossing with longer approach lanes and scattered valleys. This map favors sonar/recon and coordinated attack runs.

### 3.3 Shared map rules

- All vessels are submarines. There are no surface ships.
- Landmasses are solid terrain on the outer edges of the scope.
- Submarines cannot enter land.
- Underwater rocks and valleys are obstacles. A collision damages the boat and stops its forward motion.
- The nuclear launch check uses distance to the enemy shore, not distance to the map edge.

---

## 4. Submarine roles

Every boat is a submarine. Role changes loadout and sensor performance. It does not change the core helm.

| Role | Torpedoes | Mines | Active sensor range | Passive sensor range | Design intent |
| --- | ---: | ---: | ---: | ---: | --- |
| Sonar / recon | 4 | 4 | Longest | Longest | Finds contacts early and holds a track for the team. |
| Attack | 6 | 4 | Medium | Medium-short | Carries the largest torpedo load and closes to kill. |
| Repair | 4 | 5 | Medium | Medium | Survives longer and recovers downed teammates. |
| Mine warfare | 4 | 8 | Short-medium | Shortest | Seeds lanes and denies the enemy shore approach. |
| Balanced | 5 | 6 | Medium-long | Medium | Standard boat for mixed duties. |

Prototype sensor ranges, used only on the compressed test scope, are:

| Role | Active | Passive |
| --- | ---: | ---: |
| Sonar / recon | 10.0 km | 6.2 km |
| Attack | 8.0 km | 4.5 km |
| Repair | 7.5 km | 4.8 km |
| Mine warfare | 7.0 km | 4.2 km |
| Balanced | 8.5 km | 5.0 km |

On the full map, these ranges scale with the theater. The relative order must stay the same: recon hears farthest, mine warfare hears least, attack trades sensors for torpedoes.

Repair boats take one extra damaging hit before they are downed. Their revive reach is longer than that of other roles.

---

## 5. Sonar scope

The scope is the main view. It fills the screen behind the console.

### 5.1 Own boat

- The player's submarine remains at the center of the scope.
- The scope is heading-up. The boat's bow points toward the top of the display.
- Live heading is shown continuously as a signed degree readout.

### 5.2 Contacts

- Enemy and allied contacts are drawn as hull shapes, not anonymous dots.
- A submarine silhouette is elongated along its heading, with a short sail mark.
- Hostile contacts use a warm return. Friendly contacts use a lighter return. Unidentified contacts use a cooler return.
- Contact labels use short track numbers such as C-17 and C-22.
- Contacts outside current sensor range are not drawn.

### 5.3 Scope furniture

- Range rings divide the current sensor range.
- A 1.0 mark identifies the first range unit.
- Edge ticks mark bearings every 15 degrees, with numeric labels every 30 degrees.
- In active mode, a rotating sweep line and an expanding ping ring show that the boat is transmitting.
- Land, rocks, valleys, mines, torpedo tracks, and warning zones are drawn on the same scope.

### 5.4 Range

Sensor range is limited by role and by active or passive mode. The scope scale follows that range. Switching mode changes both what can be heard and how far the rings extend.

---

## 6. Active and passive sonar

### 6.1 Active

Active sonar transmits. It gives the longer range for the selected role and paints contacts more clearly when the sweep crosses them.

Transmission reveals the transmitting boat's position. Enemy boats may use that ping to close, evade, or shoot.

### 6.2 Passive

Passive sonar listens only. Range is shorter. Contacts are fainter. The boat does not advertise its position by pinging.

In passive mode, the area-entry warning may be the clearest alert the player receives, because ordinary contact shapes are weak.

### 6.3 Control

A single rocker switch selects ACTIVE or PASSIVE. The switch position, a status lamp, and a short readout confirm the current mode and range.

---

## 7. Console screens

The console has two stations: DRIVING and ATTACK. Both remain available during the match. Switching stations does not cancel helm motion already in progress.

### 7.1 DRIVING

Driving contains:

- throttle lever,
- rudder control,
- depth / ballast lever,
- planes lever in full simulation,
- manual heading entry,
- intercept,
- mine deployment,
- instrument dials for heading, depth, speed, and mine pressure.

### 7.2 ATTACK

Attack contains:

- throttle and rudder, so the boat can still maneuver while shooting,
- contact list and target lock,
- depth setting for the torpedo,
- torpedo launch,
- remaining torpedo and mine counts,
- nuclear arm and launch control when the boat is inside launch range.

### 7.3 Throttle

The throttle is a physical lever with reverse, stop, slow, standard, and full positions. Speed changes the boat's motion and also changes how quickly the boat can turn.

### 7.4 Rudder and turning inertia

The rudder may be set with a wheel or a rudder bar. The ordered rudder does not become the actual rudder instantly. The boat's yaw builds with delay.

Turning rate depends on speed. A stopped or nearly stopped boat turns poorly. A faster boat turns more readily, still with inertia. Centering the rudder stops the turn only after the yaw rate decays.

### 7.5 Depth and ballast

The depth lever orders a depth. The boat does not jump to that depth. The depth dial and readout follow the dive or rise. Planes trim the dive rate in full simulation.

Depth matters for torpedo hits. A shot set to the wrong depth band misses even if the track crosses the target.

### 7.6 Manual heading

Full simulation accepts a numeric heading order. The boat steers onto that heading and then holds it. The live heading readout remains visible while the turn is in progress.

---

## 8. Control modes

### 8.1 Full simulation

Full simulation exposes the complete console:

- throttle lever,
- depth lever,
- planes,
- manual heading entry,
- torpedo depth entry,
- mine deployment.

The player is responsible for depth, heading, and the firing solution.

### 8.2 Easy mode

Easy mode reduces the helm to the actions a new player needs immediately:

- forward and reverse,
- rudder,
- target lock,
- torpedo launch.

Easy mode assists by:

- holding a standard depth,
- steering toward the locked contact,
- setting torpedo depth to the locked contact's depth band,
- keeping the same hit, damage, mine, and nuclear rules.

Easy mode does not grant extra ammunition, extra sensor range, or immunity to terrain, mines, or enemy fire.

A rocker switch selects FULL or EASY. The selection survives a change between DRIVING and ATTACK.

---

## 9. Target lock and attack solution

- A contact is locked by selecting its shape on the scope or its row in the contact list.
- A locked contact is marked with red corner brackets and a red center dot.
- Selecting the same contact again releases the lock.
- The attack station reports whether the current lock is in range and whether the set depth matches the target.
- A launch requires a lock and at least one remaining torpedo.
- If no torpedoes remain, the launch control is disabled and reads NO TORPEDOES.

---

## 10. Torpedoes

### 10.1 Launch and track

- A launched torpedo appears as a moving dot with a dotted trail.
- The trail is the torpedo's track. It is not a wake drawn behind submarines.
- The torpedo homes on the locked contact.
- The side-view silhouette shows the ordered depth and the live shot as a trajectory line. This side view is an instrument picture, not the main game view.

### 10.2 Launch ping

A launch produces a short ping at the launch origin only. The ping shows where the shot came from. It does not draw the full future track for the enemy, and it does not identify the shooter beyond that origin flash.

### 10.3 Hit detection

A hit is judged in world space along the torpedo's path against the target hull. A near miss is a miss. A track that crosses the hull at the wrong depth is a depth miss.

### 10.4 Damage by section

A hit is classified by where it lands on the submarine:

| Section | Effect |
| --- | --- |
| Bow | Local damage. The boat remains able to fight. |
| Stern | Local damage. The boat remains able to fight. |
| Amidships | Critical flooding. The boat sinks. |
| Propeller | The boat is immobilized. It cannot make way forward or astern. |

Rules:

- An amidships hit sinks the boat.
- Two non-critical hits sink the boat.
- A propeller hit marks the propeller section and sets speed to zero. Rudder input may still swing the hull, but the boat cannot propel itself.
- The propeller is a distinct marked section on the side-view silhouette, labeled so the player can see it.
- A sinking boat shows a short sinking motion and bubble trail, then leaves the scope.

### 10.5 Ammunition

Torpedo counts are limited by role, from 4 to 6. The remaining count is shown on both DRIVING and ATTACK. Launch consumes one torpedo.

Enemy boats also shoot. An enemy shot that strikes the player damages the player's boat. Two damaging hits down a standard boat. A repair boat is downed on the third damaging hit.

---

## 11. Mines

### 11.1 Loads and labels

Mine loads are limited by role, from 4 to 8. The remaining count is shown on both stations. When the load is empty, deployment is disabled and reads NO MINES.

Mine labels are capped. Player mines use a fixed set such as M-01 upward only as far as that boat's load. Numbers are reused if a slot becomes free. Labels do not grow without limit.

Field mines already in the water at the start of a test scene may keep their own chart labels. Newly laid mines must not reuse a label that is still on the scope.

### 11.2 Laying

A submarine lays a mine at its current position and depth. Mine-warfare boats carry the largest load and are the intended minelayers, but any boat with mines remaining may deploy one.

### 11.3 Detection

Mines are not ordinary contact shapes. The pressure gauge reports the nearest mine when it is close enough to matter. The needle and readout give an approximate direction relative to the bow: ahead, port, starboard, or astern, with a coarse range. The mine-bearing readout gives a relative bearing. This is a directional warning, not a guarantee of safe passage.

---

## 12. Area entry warning

When an enemy or unidentified submarine enters the player's current sensor area, the console raises a distinct warning: CONTACT ENTERING AREA.

The warning includes an approximate bearing, rounded to a coarse sector. It does not print an exact range or pin the contact to a precise point.

On the scope, the warning appears as a flashing sector from own ship along that approximate bearing. The sector is visually separate from normal contact shapes.

The warning works in both active and passive mode. In passive mode it may be the only strong alert, because contact shapes are faint.

The warning clears after a short interval. A contact that leaves the area and later re-enters can raise the warning again.

---

## 13. SOS and revive

When the player's submarine is downed:

- the boat stops,
- an SOS control appears,
- pressing SOS sends the downed boat's location to teammates.

Teammates see the SOS mark on their scopes.

A teammate who brings a submarine close to the downed boat receives a revive option. Revive is proximity-based, in the manner of a squad revive: the assisting boat must come to the wreck and complete the revive. The downed player then returns with the boat restored to a fighting state.

A repair boat can complete a revive from a slightly greater distance than other roles.

A downed player cannot launch torpedoes, lay mines, or arm a nuclear weapon.

---

## 14. Nuclear launch

Nuclear launch is available only on the ATTACK station, and only while the boat is within approximately 100 miles of the enemy shore.

The sequence has two deliberate steps:

1. ARM NUCLEAR, available only inside launch range.
2. LAUNCH NUCLEAR, available only after arming and only while the boat remains inside launch range.

If the boat leaves launch range, the armed state cancels. A downed boat cannot arm or launch.

The attack station shows whether the boat is outside range, inside range, or armed, together with distance to the enemy shore.

On the compressed prototype, the same rule is tested at a short shore distance so the control can be exercised. The production rule is the 100-mile shore range.

A successful launch ends the match for the launching team.

---

## 15. Terrain, obstacles, and boundary

### 15.1 Landmass

Friendly and enemy shores are solid terrain shapes on the scope. They frame the theater and define the nuclear approach.

### 15.2 Underwater terrain

Valleys are broad darker regions. Rock formations are harder obstacles scattered between the shores. Submarines must steer around rocks. Striking a rock damages the boat and stops its motion.

### 15.3 Soft boundary

The theater has a soft patrol boundary. Near the edge, the console warns PATROL LIMIT. Crossing the limit stops further outward motion and reduces speed. The boundary keeps the match inside the contested water without presenting an invisible wall at the first warning.

A dashed patrol outline and the current sensor-range ring remain visible on the scope so players can judge both the theater edge and their own hearing range.

---

## 16. Interface and hardware language

The console is worn submarine and aircraft hardware, not a flat application skin.

### 16.1 Physical controls

- Gauges are circular dials with needles and bezels.
- The boat-type selector is a round knob.
- Sonar mode and control mode are rocker switches.
- Primary actions are pill buttons.
- Throttle, depth, and planes use lever handles in recessed slots.
- The rudder uses a wheel and a rudder bar with a round handle.
- Heading and depth orders use compact numeric entries.

### 16.2 Grouping

Controls are grouped by job:

- instruments,
- sonar,
- steering order,
- propulsion,
- steering,
- ballast,
- contacts,
- tube and nuclear launch.

Spacing, alignment, and labels must remain readable. Text must not overflow its control. Rectangular panels are kept to the minimum needed to group hardware.

### 16.3 Always-visible information

Both stations show:

- live heading,
- torpedo count,
- mine count,
- selected role,
- sensor range,
- damage state.

### 16.4 Full-screen scope

The scope remains full-screen behind the console. The console occupies the lower band and must not cover the center of the scope, where own ship and nearby contacts are read.

### 16.5 Mobile

The layout is responsive.

- Portrait stacks the instrument group above the controls.
- Landscape keeps instruments and controls side by side.
- Touch targets remain large enough for levers, rockers, and pill buttons.
- Numeric orders use a numeric keypad.

---

## 17. Demonstration sequence

A built-in demonstration shows the damage model without requiring the player to invent a firing solution.

The C-22 demonstration:

1. Selects and locks contact C-22.
2. Launches a torpedo.
3. Scores a first hit that damages a section and does not sink the boat.
4. Launches a second torpedo.
5. Sinks C-22 after the follow-up hit, with the sinking motion visible on the scope.

A separate propeller demonstration scores a propeller hit and shows the target immobilized, with the propeller section marked on the silhouette.

The demonstration uses the same lock, launch, track, hit, and damage rules as ordinary play.

---

## 18. Inspiration and difference

*Submarine War* by Nuclear Games is the tonal and tactical reference: submarine combat, limited information, and pressure on the approach to the enemy.

Nuclear Bluff changes the viewpoint. The player fights from a sonar scope. The side-view silhouette is retained only as a depth and trajectory instrument. The main picture is top-down, heading-up, and limited by sonar range.

---

## 19. Control acceptance criteria

The control design is acceptable when all of the following are true:

1. A player can drive, dive, and steer with visible inertia, and can read live heading at all times.
2. Active and passive modes change range, contact strength, and the risk of revealing position.
3. Each of the five roles shows its own torpedo count, mine count, and sensor range.
4. A locked target shows red brackets. A legal shot can be launched, tracked, and resolved as hit, depth miss, or track miss.
5. Damage is sectional. Amidships or two hits sink a boat. A propeller hit immobilizes it.
6. Mine counts deplete, labels stay capped, and the pressure gauge reports a nearby mine's direction.
7. An enemy entering sensor range produces CONTACT ENTERING AREA with an approximate bearing sector.
8. A downed player can send SOS, and a nearby teammate can revive that player.
9. Nuclear arming appears only inside launch range, and leaving that range cancels the armed state.
10. Land, rocks, and the soft boundary are visible and affect movement.
11. Easy mode assists aim and depth. Full simulation leaves those decisions with the player.
12. The console remains usable on desktop, mobile portrait, and mobile landscape.
13. The C-22 demonstration damages the contact first and sinks it on the later hit.

---

## 20. Prototype relationship

`sonar-scope-mockup.html` is the control prototype for this design. It demonstrates the scope, dual stations, roles, ammunition, sonar modes, damage, mines, warnings, revive, terrain, and nuclear arming on a compressed theater.

Production tuning will expand distances to the 100-mile launch rule and to the two full maps. Control behavior, labels, grouping, and feedback defined in this document should carry forward from the prototype unless a later design change replaces them.
