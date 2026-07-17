/**
 * NovaForge — Atlas seed script
 * Run once:  node seed.mjs
 *
 * Creates: machine_state (6 machines, 1 in anomaly) and maintenance_logs (20 incidents).
 * Drops and recreates both collections, so it is safe to re-run while iterating.
 */

import { MongoClient } from 'mongodb';
import 'dotenv/config';

const client = new MongoClient(process.env.MONGODB_URI);
const db = client.db('novaforge');

// ── The fleet ────────────────────────────────────────────────────────────────
// One machine in anomaly (lathe-4). Two borderline, so triage has to actually
// rank rather than pick the only red item. Three nominal.

const machines = [
  {
    _id: 'lathe-4',
    name: 'CNC Lathe 4',
    line: 'Assembly Line B',
    status: 'anomaly',
    telemetry: {
      airTempK: 302.1,
      processTempK: 315.8,
      rotationalSpeedRpm: 1380,
      torqueNm: 51.2,
      toolWearMin: 198,
      coolantPressureBar: 1.8,
    },
    nominalRanges: {
      processTempK: [305, 310],
      torqueNm: [35, 55],
      toolWearMin: [0, 200],
      coolantPressureBar: [2.0, 4.0],
    },
    riskScore: 0.87,
    activeAnomaly:
      'Process temperature 5.8K above nominal ceiling; coolant pressure below minimum; tool wear at 99% of service limit',
    lastUpdated: new Date(),
  },
  {
    _id: 'mill-2',
    name: 'CNC Mill 2',
    line: 'Assembly Line B',
    status: 'nominal',
    telemetry: {
      airTempK: 301.4,
      processTempK: 309.6,
      rotationalSpeedRpm: 1502,
      torqueNm: 54.1,
      toolWearMin: 171,
      coolantPressureBar: 2.4,
    },
    nominalRanges: {
      processTempK: [305, 310],
      torqueNm: [35, 55],
      toolWearMin: [0, 200],
      coolantPressureBar: [2.0, 4.0],
    },
    riskScore: 0.48,
    activeAnomaly:
      'Torque trending toward upper limit; tool wear approaching service interval',
    lastUpdated: new Date(),
  },
  {
    _id: 'press-1',
    name: 'Hydraulic Press 1',
    line: 'Stamping Line A',
    status: 'nominal',
    telemetry: {
      airTempK: 300.8,
      processTempK: 308.2,
      rotationalSpeedRpm: 0,
      torqueNm: 44.7,
      toolWearMin: 96,
      coolantPressureBar: 3.2,
    },
    nominalRanges: {
      processTempK: [305, 310],
      torqueNm: [35, 55],
      toolWearMin: [0, 200],
      coolantPressureBar: [2.0, 4.0],
    },
    riskScore: 0.31,
    activeAnomaly: 'Minor cycle-time variance over last 400 strokes',
    lastUpdated: new Date(),
  },
  {
    _id: 'lathe-1',
    name: 'CNC Lathe 1',
    line: 'Assembly Line A',
    status: 'nominal',
    telemetry: {
      airTempK: 300.2,
      processTempK: 307.1,
      rotationalSpeedRpm: 1447,
      torqueNm: 41.3,
      toolWearMin: 52,
      coolantPressureBar: 3.4,
    },
    nominalRanges: {
      processTempK: [305, 310],
      torqueNm: [35, 55],
      toolWearMin: [0, 200],
      coolantPressureBar: [2.0, 4.0],
    },
    riskScore: 0.09,
    activeAnomaly: null,
    lastUpdated: new Date(),
  },
  {
    _id: 'grinder-3',
    name: 'Surface Grinder 3',
    line: 'Finishing',
    status: 'nominal',
    telemetry: {
      airTempK: 299.9,
      processTempK: 306.4,
      rotationalSpeedRpm: 2860,
      torqueNm: 38.0,
      toolWearMin: 24,
      coolantPressureBar: 3.6,
    },
    nominalRanges: {
      processTempK: [305, 310],
      torqueNm: [35, 55],
      toolWearMin: [0, 200],
      coolantPressureBar: [2.0, 4.0],
    },
    riskScore: 0.06,
    activeAnomaly: null,
    lastUpdated: new Date(),
  },
  {
    _id: 'drill-5',
    name: 'CNC Drill 5',
    line: 'Assembly Line A',
    status: 'nominal',
    telemetry: {
      airTempK: 300.6,
      processTempK: 307.8,
      rotationalSpeedRpm: 1610,
      torqueNm: 39.9,
      toolWearMin: 88,
      coolantPressureBar: 3.0,
    },
    nominalRanges: {
      processTempK: [305, 310],
      torqueNm: [35, 55],
      toolWearMin: [0, 200],
      coolantPressureBar: [2.0, 4.0],
    },
    riskScore: 0.14,
    activeAnomaly: null,
    lastUpdated: new Date(),
  },
];

// ── Incident history ─────────────────────────────────────────────────────────
// 20 documents. INC-2024-0315 is the intended match for lathe-4's current state.
// The other 19 are deliberate near-misses: same machine different cause, same
// symptom different machine, similar vocabulary different failure mode. This is
// what makes the retrieval visibly discriminate instead of returning the only
// document in the collection.

const logs = [
  {
    _id: 'INC-2024-0315',
    machineId: 'lathe-4',
    machineType: 'CNC Lathe',
    date: new Date('2024-03-15T06:40:00Z'),
    failureMode: 'Heat Dissipation Failure',
    logText:
      'Operator reported process temperature climbing steadily through the night shift while air temperature stayed flat. Coolant pressure had drifted down to 1.7 bar over about four hours. Strip-down found the coolant filter packed with swarf, restricting flow to the spindle jacket. Filter replaced, pressure returned to 3.1 bar, temperature normalised within twelve minutes of restart.',
    resolution: 'Replaced coolant filter cartridge (P/N CF-220)',
    downtimeMinutes: 22,
    costInr: 8000,
    partsUsed: ['CF-220'],
  },
  {
    _id: 'INC-2021-0088',
    machineId: 'lathe-4',
    machineType: 'CNC Lathe',
    date: new Date('2021-08-02T11:15:00Z'),
    failureMode: 'Tool Wear Failure',
    logText:
      'Surface finish on the batch went out of spec mid-run. Tool wear counter had passed 214 minutes with no change logged. Insert had chipped on the trailing edge. No temperature or coolant abnormality present. Insert replaced and wear counter reset; operator retrained on the changeover log.',
    resolution: 'Replaced carbide insert (P/N TI-88), reset wear counter',
    downtimeMinutes: 35,
    costInr: 4500,
    partsUsed: ['TI-88'],
  },
  {
    _id: 'INC-2023-0442',
    machineId: 'lathe-4',
    machineType: 'CNC Lathe',
    date: new Date('2023-11-09T14:02:00Z'),
    failureMode: 'Power Failure',
    logText:
      'Spindle drive tripped under load during a heavy roughing pass. Torque spiked past 62 Nm before the drive cut out. Coolant and temperature were both within range at the time. Root cause traced to an incorrect feed override left in the program by the previous shift, not a mechanical fault.',
    resolution: 'Corrected feed override in program; drive reset',
    downtimeMinutes: 18,
    costInr: 0,
    partsUsed: [],
  },
  {
    _id: 'INC-2022-0197',
    machineId: 'mill-2',
    machineType: 'CNC Mill',
    date: new Date('2022-05-21T08:30:00Z'),
    failureMode: 'Heat Dissipation Failure',
    logText:
      'Process temperature rose to 316K during a long aluminium run. Coolant pressure was healthy at 3.2 bar throughout, which ruled out a flow restriction. The workshop ambient had climbed to 306K because two of the roof extractors were off. Extractors restarted and the machine cooled without any intervention on the coolant circuit.',
    resolution: 'Restarted workshop extraction fans; no machine fault found',
    downtimeMinutes: 40,
    costInr: 0,
    partsUsed: [],
  },
  {
    _id: 'INC-2025-0011',
    machineId: 'mill-2',
    machineType: 'CNC Mill',
    date: new Date('2025-01-14T05:55:00Z'),
    failureMode: 'Heat Dissipation Failure',
    logText:
      'Coolant pressure dropped to 1.9 bar and the spindle ran hot. Filter was found clean. The pump impeller had worn and was no longer holding pressure at rated rpm. Pump assembly swapped for a refurbished unit. Note for future: a clean filter with low pressure points at the pump, not the filter.',
    resolution: 'Replaced coolant pump assembly (P/N CP-410)',
    downtimeMinutes: 95,
    costInr: 34000,
    partsUsed: ['CP-410'],
  },
  {
    _id: 'INC-2024-0508',
    machineId: 'press-1',
    machineType: 'Hydraulic Press',
    date: new Date('2024-12-03T09:20:00Z'),
    failureMode: 'Overstrain Failure',
    logText:
      'Press stalled at bottom dead centre on a 3mm mild steel blank. Die had been set for 1.5mm stock. Blank thickness was not verified at changeover. No hydraulic or thermal fault. Die reset and a thickness check added to the changeover sheet.',
    resolution: 'Corrected die setup; added thickness verification step',
    downtimeMinutes: 50,
    costInr: 0,
    partsUsed: [],
  },
  {
    _id: 'INC-2023-0129',
    machineId: 'press-1',
    machineType: 'Hydraulic Press',
    date: new Date('2023-04-18T13:45:00Z'),
    failureMode: 'Heat Dissipation Failure',
    logText:
      'Hydraulic oil temperature reached 338K after six hours of continuous cycling. Oil cooler fins were choked with dust from the adjacent grinding cell. Fins cleaned and a cleaning interval added to the PM schedule. Unrelated to any coolant circuit — this machine has no spindle coolant.',
    resolution: 'Cleaned oil cooler fins; added 30-day PM task',
    downtimeMinutes: 30,
    costInr: 1200,
    partsUsed: [],
  },
  {
    _id: 'INC-2022-0334',
    machineId: 'lathe-1',
    machineType: 'CNC Lathe',
    date: new Date('2022-09-07T16:10:00Z'),
    failureMode: 'Tool Wear Failure',
    logText:
      'Chatter marks appeared on the finish pass. Tool wear was only 61 minutes so wear was ruled out early. Turret clamping pressure had fallen and the tool post was moving under load. Clamp cylinder seals replaced.',
    resolution: 'Replaced turret clamp seals (P/N TS-19)',
    downtimeMinutes: 120,
    costInr: 9500,
    partsUsed: ['TS-19'],
  },
  {
    _id: 'INC-2021-0245',
    machineId: 'lathe-1',
    machineType: 'CNC Lathe',
    date: new Date('2021-11-30T07:05:00Z'),
    failureMode: 'Heat Dissipation Failure',
    logText:
      'Spindle bearing housing ran hot, 319K at the sensor. Coolant flow to the cutting zone was normal but the bearing lubrication line was blocked with hardened grease. Line flushed and relubricated. This is a lubrication fault presenting as a temperature symptom — do not confuse with coolant restriction.',
    resolution: 'Flushed and relubricated spindle bearing line',
    downtimeMinutes: 180,
    costInr: 6000,
    partsUsed: [],
  },
  {
    _id: 'INC-2025-0077',
    machineId: 'grinder-3',
    machineType: 'Surface Grinder',
    date: new Date('2025-03-22T10:40:00Z'),
    failureMode: 'Tool Wear Failure',
    logText:
      'Wheel loading caused burn marks on hardened parts. Dressing interval had been stretched from 40 to 70 parts to hit a delivery date. Wheel dressed and interval restored to 40. Temperature at the sensor read normal throughout because the heat is at the workpiece, not the spindle.',
    resolution: 'Dressed wheel; restored dressing interval to 40 parts',
    downtimeMinutes: 25,
    costInr: 800,
    partsUsed: [],
  },
  {
    _id: 'INC-2024-0221',
    machineId: 'grinder-3',
    machineType: 'Surface Grinder',
    date: new Date('2024-06-11T12:15:00Z'),
    failureMode: 'Power Failure',
    logText:
      'Machine tripped the cell breaker twice in one shift. Spindle motor insulation resistance had degraded after a coolant leak into the motor housing. Motor rewound, housing seal replaced. Coolant involvement here was as a contaminant, not a cooling deficiency.',
    resolution: 'Rewound spindle motor; replaced housing seal (P/N HS-07)',
    downtimeMinutes: 480,
    costInr: 78000,
    partsUsed: ['HS-07'],
  },
  {
    _id: 'INC-2023-0303',
    machineId: 'drill-5',
    machineType: 'CNC Drill',
    date: new Date('2023-07-25T15:30:00Z'),
    failureMode: 'Overstrain Failure',
    logText:
      'Drill bit snapped in a stainless part. Peck cycle had been disabled to save time. Torque exceeded 68 Nm before the break. Nothing wrong with the machine — process shortcut by the operator. Peck cycle reinstated and locked in the program.',
    resolution: 'Reinstated peck cycle; extracted broken bit; scrapped part',
    downtimeMinutes: 65,
    costInr: 2200,
    partsUsed: ['DB-12'],
  },
  {
    _id: 'INC-2022-0412',
    machineId: 'drill-5',
    machineType: 'CNC Drill',
    date: new Date('2022-12-19T06:20:00Z'),
    failureMode: 'Heat Dissipation Failure',
    logText:
      'Through-spindle coolant pressure fell to 1.6 bar and bit temperature climbed on deep holes. The filter was partially blocked with aluminium fines. Filter changed and the flush interval was halved for aluminium runs. Same failure family as the March 2024 lathe incident but on a different machine and a different filter part.',
    resolution: 'Replaced coolant filter (P/N CF-180); halved flush interval',
    downtimeMinutes: 28,
    costInr: 6500,
    partsUsed: ['CF-180'],
  },
  {
    _id: 'INC-2021-0019',
    machineId: 'mill-2',
    machineType: 'CNC Mill',
    date: new Date('2021-02-08T09:00:00Z'),
    failureMode: 'Random Failure',
    logText:
      'Machine halted with a controller fault and no preceding sensor abnormality. Power cycled and it ran clean for the next 400 hours. No root cause established. Logged as a random controller event.',
    resolution: 'Power cycle; no fault found',
    downtimeMinutes: 15,
    costInr: 0,
    partsUsed: [],
  },
  {
    _id: 'INC-2024-0390',
    machineId: 'lathe-4',
    machineType: 'CNC Lathe',
    date: new Date('2024-09-27T08:50:00Z'),
    failureMode: 'Random Failure',
    logText:
      'Unexpected axis alarm mid-cycle. All sensor values nominal before and after. Encoder cable connector was found slightly loose at the drive end. Reseated and secured. No thermal or coolant involvement.',
    resolution: 'Reseated and secured encoder connector',
    downtimeMinutes: 45,
    costInr: 0,
    partsUsed: [],
  },
  {
    _id: 'INC-2023-0067',
    machineId: 'press-1',
    machineType: 'Hydraulic Press',
    date: new Date('2023-02-14T11:25:00Z'),
    failureMode: 'Power Failure',
    logText:
      'Main pump motor drew high current on startup for three consecutive mornings. Cold oil viscosity was the cause; the line heater had failed. Heater element replaced and the morning warm-up procedure was reinstated.',
    resolution: 'Replaced oil line heater element (P/N OH-33)',
    downtimeMinutes: 40,
    costInr: 5400,
    partsUsed: ['OH-33'],
  },
  {
    _id: 'INC-2025-0134',
    machineId: 'lathe-1',
    machineType: 'CNC Lathe',
    date: new Date('2025-05-06T13:10:00Z'),
    failureMode: 'Overstrain Failure',
    logText:
      'Chuck slipped on a heavy bar during roughing. Jaw serrations were worn smooth after four years without replacement. Jaws replaced and a wear inspection was added at 12-month intervals.',
    resolution: 'Replaced chuck jaws (P/N CJ-90)',
    downtimeMinutes: 90,
    costInr: 11000,
    partsUsed: ['CJ-90'],
  },
  {
    _id: 'INC-2022-0501',
    machineId: 'grinder-3',
    machineType: 'Surface Grinder',
    date: new Date('2022-10-03T07:45:00Z'),
    failureMode: 'Heat Dissipation Failure',
    logText:
      'Coolant nozzle had been knocked out of alignment during a fixture change and was spraying past the contact zone. Parts came off hot and out of tolerance. Pressure and filter were both fine — the coolant simply was not landing where it needed to. Nozzle realigned and a check added to the fixture change sheet.',
    resolution: 'Realigned coolant nozzle; added fixture-change check',
    downtimeMinutes: 20,
    costInr: 0,
    partsUsed: [],
  },
  {
    _id: 'INC-2021-0356',
    machineId: 'drill-5',
    machineType: 'CNC Drill',
    date: new Date('2021-12-11T14:35:00Z'),
    failureMode: 'Tool Wear Failure',
    logText:
      'Hole diameter drifted 0.04mm oversize across a batch of 200. Wear counter read 189 minutes, inside limit, but the bit had been reground twice already and had lost its edge geometry. Regrind count is not tracked by the wear counter — recommend adding it.',
    resolution: 'Replaced drill bit; opened action to track regrind count',
    downtimeMinutes: 30,
    costInr: 1800,
    partsUsed: ['DB-12'],
  },
  {
    _id: 'INC-2024-0155',
    machineId: 'mill-2',
    machineType: 'CNC Mill',
    date: new Date('2024-04-29T10:05:00Z'),
    failureMode: 'Overstrain Failure',
    logText:
      'Torque held above 58 Nm for most of a two-hour pocketing cycle. Stepover was set to 60% of cutter diameter on a tool rated for 40%. Program corrected. Machine itself was healthy; coolant pressure 3.3 bar and temperature 308K throughout.',
    resolution: 'Corrected stepover in CAM program',
    downtimeMinutes: 0,
    costInr: 0,
    partsUsed: [],
  },
];

// ── Run ──────────────────────────────────────────────────────────────────────

async function seed() {
  await client.connect();
  console.log('connected to atlas');

  await db.collection('machine_state').deleteMany({});
  await db.collection('maintenance_logs').deleteMany({});
  await db.collection('commands').deleteMany({});
  await db.collection('audit').deleteMany({});

  await db.collection('machine_state').insertMany(machines);
  await db.collection('maintenance_logs').insertMany(logs);

  console.log(`seeded ${machines.length} machines, ${logs.length} incident logs`);
  console.log('anomaly machine: lathe-4 (riskScore 0.87)');
  console.log('intended diagnosis match: INC-2024-0315');
  await client.close();
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
