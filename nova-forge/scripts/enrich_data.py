import pandas as pd
import random
import json
from datetime import datetime, timedelta

# ----------------------------
# Configuration
# ----------------------------

INPUT_FILE = "data/ai4i2020.csv"
OUTPUT_FILE = "data/maintenance_logs.json"

machines = [
    "lathe-1",
    "lathe-2",
    "lathe-3",
    "lathe-4",
    "lathe-5",
    "lathe-6"
]

machine_types = [
    "CNC Lathe",
    "Vertical Milling Machine",
    "CNC Machining Center",
    "Industrial Drill Press",
    "5-Axis CNC",
    "Turning Center"
]

failure_mapping = {

    "TWF": {
        "mode": "Tool Wear Failure",
        "parts": [
            "Tool Insert TNMG160404",
            "Carbide Tool Bit",
            "Cutting Insert CNMG120408"
        ],
        "resolution": [
            "Replaced worn cutting insert.",
            "Installed new carbide tool.",
            "Changed tool holder and insert."
        ],
        "templates": [

            "Operator reported poor surface finish during production. Inspection showed tool wear had exceeded acceptable limits causing chatter and dimensional inaccuracies. Tool replacement restored machining quality.",

            "Excessive tool wear detected during routine inspection. Cutting edge had degraded beyond specification leading to increased vibration and rough finish.",

            "Tool life exceeded recommended threshold. Cutting forces increased significantly until tool replacement was performed."
        ]
    },

    "HDF": {
        "mode": "Heat Dissipation Failure",
        "parts": [
            "CF-220 Coolant Filter",
            "Coolant Pump",
            "Radiator Hose"
        ],
        "resolution": [
            "Replaced coolant filter cartridge.",
            "Flushed coolant system.",
            "Repaired coolant circulation."
        ],
        "templates": [

            "Operator observed process temperature increasing steadily while ambient temperature remained constant. Coolant pressure dropped significantly. Inspection revealed a clogged coolant filter restricting flow.",

            "Machine temperature exceeded safe operating limits due to restricted coolant circulation. Cleaning the cooling system restored normal operation.",

            "Cooling efficiency deteriorated during continuous machining. Filter blockage reduced coolant pressure below safe limits."
        ]
    },

    "PWF": {
        "mode": "Power Failure",
        "parts": [
            "Power Supply Unit",
            "Main Contactor",
            "Power Cable"
        ],
        "resolution": [
            "Replaced damaged power supply.",
            "Tightened electrical connections.",
            "Replaced faulty contactor."
        ],
        "templates": [

            "Unexpected voltage fluctuations caused repeated machine shutdowns. Electrical inspection revealed unstable power delivery to the spindle drive.",

            "Power interruptions occurred intermittently during production. Main supply wiring required replacement.",

            "Voltage instability triggered emergency shutdown protection. Electrical maintenance restored stable operation."
        ]
    },

    "OSF": {
        "mode": "Overstrain Failure",
        "parts": [
            "Spindle Bearing",
            "Bearing Assembly",
            "Drive Belt"
        ],
        "resolution": [
            "Reduced cutting load and replaced worn bearings.",
            "Adjusted feed rate and spindle alignment.",
            "Installed new bearing assembly."
        ],
        "templates": [

            "Machine operated under excessive mechanical load for an extended period. Bearing temperatures increased rapidly until overload protection activated.",

            "Feed rate exceeded recommended operating limits causing abnormal spindle loading.",

            "Continuous overload produced excessive vibration and bearing stress."
        ]
    },

    "RNF": {
        "mode": "Random Failure",
        "parts": [
            "Sensor Module",
            "Encoder",
            "Vibration Sensor"
        ],
        "resolution": [
            "Performed full diagnostic inspection.",
            "Replaced faulty sensor module.",
            "Reset controller and recalibrated machine."
        ],
        "templates": [

            "Unexpected vibration pattern detected during normal machining. No obvious mechanical defect was immediately visible requiring a complete inspection.",

            "Intermittent alarms occurred without a repeatable pattern. Diagnostic testing isolated a faulty sensor.",

            "Random machine stoppage occurred during production. System diagnostics identified intermittent encoder faults."
        ]
    }
}

logs = []

incident_number = 1

for _, row in pd.read_csv(INPUT_FILE).iterrows():

    # Skip healthy rows to keep the database focused on maintenance incidents
    if row["Machine failure"] == 0:
        continue

    machine = random.choice(machines)

    machine_type = random.choice(machine_types)

    timestamp = (
        datetime(2024, 1, 1)
        + timedelta(days=random.randint(0, 850),
                    minutes=random.randint(0, 1440))
    )

    failure_type = None

    for key in ["TWF", "HDF", "PWF", "OSF", "RNF"]:
        if row[key] == 1:
            failure_type = key
            break

    if failure_type is None:
        continue

    data = failure_mapping[failure_type]

    logs.append({

        "_id": f"INC-{incident_number:06d}",

        "machineId": machine,

        "machineType": machine_type,

        "date": timestamp.isoformat(),

        "failureMode": data["mode"],

        "logText": random.choice(data["templates"]),

        "resolution": random.choice(data["resolution"]),

        "downtimeMinutes": random.randint(15, 60),

        "costInr": random.choice([
            6000,
            8000,
            10000,
            12000,
            15000,
            18000
        ]),

        "partsUsed": [
            random.choice(data["parts"])
        ]
    })

    incident_number += 1

with open(OUTPUT_FILE, "w") as f:
    json.dump(logs, f, indent=2)

print("=" * 60)
print(f"Generated {len(logs)} maintenance incidents")
print(f"Saved to: {OUTPUT_FILE}")
print("=" * 60)