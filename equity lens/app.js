const records = SIMULATED_RECORDS;

const gradeFilter = document.getElementById("gradeFilter");
const genderFilter = document.getElementById("genderFilter");

function getFilteredRecords() {
    return records.filter(r =>
        (gradeFilter.value === "All" || r.grade == gradeFilter.value) &&
        (genderFilter.value === "All" || r.gender === genderFilter.value)
    );
}

function percentage(group, key) {
    if (!group.length) return 0;
    return group.reduce((sum, r) => sum + r[key], 0) /
        group.length * 100;
}

function gap(a, b) {
    return Math.abs(a - b);
}

function renderStats() {
    const data = getFilteredRecords();
    const total = data.length;

    let totalAccess = 0;
    let totalPossible = 0;

    data.forEach(r => {
        MEASURES.forEach(m => {
            totalAccess += r[m.key];
            totalPossible++;
        });
    });

    const overall = totalPossible
        ? (totalAccess / totalPossible * 100).toFixed(1)
        : 0;

    document.getElementById("stats").innerHTML = `
        <div class="stat-card">
            <h3>Student Records</h3>
            <h2>${total}</h2>
        </div>
        <div class="stat-card">
            <h3>Access Measures</h3>
            <h2>5</h2>
        </div>
        <div class="stat-card">
            <h3>Overall Access</h3>
            <h2>${overall}%</h2>
        </div>
        <div class="stat-card">
            <h3>Grades Covered</h3>
            <h2>${new Set(data.map(r => r.grade)).size}</h2>
        </div>
    `;
}

function renderGenderChart() {
    const data = getFilteredRecords();
    const container = document.getElementById("genderChart");

    container.innerHTML = MEASURES.map(m => {
        const boys = data.filter(r => r.gender === "Boys");
        const girls = data.filter(r => r.gender === "Girls");

        const bp = percentage(boys, m.key);
        const gp = percentage(girls, m.key);

        return `
            <div class="bar-row">
                <strong>${m.name}</strong>
                <div class="bar-label">
                    <span>Boys: ${bp.toFixed(1)}%</span>
                    <span>Girls: ${gp.toFixed(1)}%</span>
                </div>
                <div class="bar-track">
                    <div class="bar-fill boys"
                         style="width:${bp}%"></div>
                </div>
                <div class="bar-track">
                    <div class="bar-fill girls"
                         style="width:${gp}%"></div>
                </div>
            </div>
        `;
    }).join("");
}

function renderGradeChart() {
    const data = getFilteredRecords();
    const container = document.getElementById("gradeChart");

    container.innerHTML = MEASURES.map(m => {
        return `
            <div class="bar-row">
                <strong>${m.name}</strong>
                ${[6, 7, 8, 9].map(grade => {
                    const group = data.filter(r => r.grade === grade);
                    const value = percentage(group, m.key);

                    return `
                        <div class="bar-label">
                            <span>Grade ${grade}</span>
                            <span>${value.toFixed(1)}%</span>
                        </div>
                        <div class="bar-track">
                            <div class="bar-fill boys"
                                 style="width:${value}%"></div>
                        </div>
                    `;
                }).join("")}
            </div>
        `;
    }).join("");
}

function renderHeatmap() {
    const data = getFilteredRecords();

    let html = `
        <table class="heatmap">
        <thead>
        <tr>
            <th>Grade</th>
            ${MEASURES.map(m => `<th>${m.name}</th>`).join("")}
        </tr>
        </thead><tbody>
    `;

    [6, 7, 8, 9].forEach(grade => {
        const group = data.filter(r => r.grade === grade);

        html += `<tr><th>Grade ${grade}</th>`;

        MEASURES.forEach(m => {
            if (!group.length) {
                html += `<td>Insufficient data</td>`;
            } else {
                const value = percentage(group, m.key);
                const level = value >= 70 ? "high" :
                    value >= 50 ? "medium" : "low";

                html += `<td class="${level}">
                    ${value.toFixed(1)}%
                    ${value >= 70 ? "●" : value >= 50 ? "▲" : "■"}
                </td>`;
            }
        });

        html += "</tr>";
    });

    html += "</tbody></table>";

    document.getElementById("heatmap").innerHTML = html;
}

function renderTable() {
    const data = getFilteredRecords();
    const search = document.getElementById("search")
        .value.toLowerCase();

    let html = "";

    [6, 7, 8, 9].forEach(grade => {
        MEASURES.forEach(m => {
            if (!m.name.toLowerCase().includes(search)) return;

            const boys = data.filter(r =>
                r.grade === grade && r.gender === "Boys"
            );

            const girls = data.filter(r =>
                r.grade === grade && r.gender === "Girls"
            );

            const bp = percentage(boys, m.key);
            const gp = percentage(girls, m.key);

            html += `
                <tr>
                    <td>${grade}</td>
                    <td>${m.name}</td>
                    <td>${boys.length ? bp.toFixed(1) + "%" : "N/A"}</td>
                    <td>${girls.length ? gp.toFixed(1) + "%" : "N/A"}</td>
                    <td>${boys.length && girls.length
                        ? gap(bp, gp).toFixed(1) + " pp"
                        : "N/A"}</td>
                </tr>
            `;
        });
    });

    document.getElementById("tableBody").innerHTML =
        html || `<tr><td colspan="5">No results found</td></tr>`;
}

function renderObservations() {
    const data = getFilteredRecords();
    const results = [];

    MEASURES.forEach(m => {
        const boys = data.filter(r => r.gender === "Boys");
        const girls = data.filter(r => r.gender === "Girls");

        if (!boys.length || !girls.length) return;

        const difference = gap(
            percentage(boys, m.key),
            percentage(girls, m.key)
        );

        results.push({ name: m.name, difference });
    });

    results.sort((a, b) => b.difference - a.difference);

    document.getElementById("observations").innerHTML = `
        <p><strong>Largest observed gap:</strong>
        ${results.length ? results[0].name + " (" +
        results[0].difference.toFixed(1) + " pp)" : "Insufficient data"}.</p>
        <p><strong>Interpretation:</strong> These results show
        descriptive differences in simulated access. They do not
        establish why those differences occur.</p>
        <p><strong>Recommendation:</strong> Review sports
        announcements, equipment availability, activity schedules
        and opportunities for leadership.</p>
        <p><strong>Reminder:</strong> Human review is necessary
        before making decisions based on these results.</p>
    `;
}

function resetFilters() {
    gradeFilter.value = "All";
    genderFilter.value = "All";
    document.getElementById("search").value = "";
    renderDashboard();
}

function renderDashboard() {
    renderStats();
    renderGenderChart();
    renderGradeChart();
    renderHeatmap();
    renderTable();
    renderObservations();
}

gradeFilter.addEventListener("change", renderDashboard);
genderFilter.addEventListener("change", renderDashboard);
document.getElementById("search").addEventListener("input", renderTable);

// Action Planner
let actions = JSON.parse(localStorage.getItem("equityActions") || "[]");

function renderActions() {
    document.getElementById("actionList").innerHTML =
        actions.map((a, i) => `
            <div class="action-item">
                <strong>${escapeHTML(a.name)}</strong>
                <p>Owner: ${escapeHTML(a.owner)}</p>
                <p>Target: ${escapeHTML(a.date || "Not set")}</p>
                <select onchange="updateStatus(${i}, this.value)">
                    ${["Pending", "In Progress", "Completed"].map(s =>
                        `<option ${a.status === s ? "selected" : ""}>${s}</option>`
                    ).join("")}
                </select>
                <button onclick="deleteAction(${i})">Delete</button>
            </div>
        `).join("");
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, c => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[c]);
}

function saveActions() {
    localStorage.setItem("equityActions", JSON.stringify(actions));
    renderActions();
}

function addAction() {
    const name = document.getElementById("actionInput").value.trim();
    const owner = document.getElementById("ownerInput").value.trim();
    const date = document.getElementById("dateInput").value;

    if (!name || !owner) {
        alert("Please enter an action and responsible person.");
        return;
    }

    actions.push({ name, owner, date, status: "Pending" });

    document.getElementById("actionInput").value = "";
    document.getElementById("ownerInput").value = "";
    document.getElementById("dateInput").value = "";

    saveActions();
}

function updateStatus(index, status) {
    actions[index].status = status;
    saveActions();
}

function deleteAction(index) {
    actions.splice(index, 1);
    saveActions();
}

// What-if simulation
const slider = document.getElementById("simulation");

slider.addEventListener("input", () => {
    const improvement = Number(slider.value);
    const current = percentage(getFilteredRecords(), "space_access");
    const simulated = Math.min(100, current + improvement);

    document.getElementById("simValue").textContent = improvement;
    document.getElementById("simulationResult").textContent =
        `Illustrative space access: ${simulated.toFixed(1)}%`;
});

// CSV export
function exportCSV() {
    const headers = [
        "ID", "Grade", "Gender",
        ...MEASURES.map(m => m.name)
    ];

    const rows = records.map(r => [
        r.id,
        r.grade,
        r.gender,
        ...MEASURES.map(m => r[m.key])
    ]);

    const csv = [headers, ...rows]
        .map(row => row.join(","))
        .join("\n");

    const blob = new Blob([csv], {
        type: "text/csv;charset=utf-8;"
    });

    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "simulated_records.csv";
    link.click();
    URL.revokeObjectURL(link.href);
}

// Start dashboard
renderDashboard();
renderActions();
slider.dispatchEvent(new Event("input"));