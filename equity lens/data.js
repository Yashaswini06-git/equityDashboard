const MEASURES = [
    { key: "space_access", name: "Space Access" },
    { key: "equipment_access", name: "Equipment Access" },
    { key: "activity_time", name: "Activity Time" },
    { key: "leadership_access", name: "Leadership Access" },
    { key: "competition_access", name: "Competition Opportunities" }
];

const SIMULATED_RECORDS = [];

const gradeRates = {
    6: [75, 70, 70, 60, 65],
    7: [75, 70, 65, 65, 60],
    8: [75, 70, 70, 60, 50],
    9: [80, 75, 75, 65, 65]
};

for (let grade = 6; grade <= 9; grade++) {
    for (const gender of ["Boys", "Girls"]) {
        for (let i = 0; i < 30; i++) {
            const record = {
                id: `SIM-${String(SIMULATED_RECORDS.length + 1).padStart(3, "0")}`,
                grade,
                gender
            };

            MEASURES.forEach((measure, index) => {
                let rate = gradeRates[grade][index];

                if (grade === 8 && index === 4) {
                    rate = gender === "Boys" ? 65 : 35;
                } else {
                    rate += gender === "Boys" ? 5 : -5;
                }

                const position = (i * 7 + grade * 3 + index * 5) % 30;
                record[measure.key] = position < rate ? 1 : 0;
            });

            SIMULATED_RECORDS.push(record);
        }
    }
}