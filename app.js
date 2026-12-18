
function showPage(page) {

    document.querySelectorAll(".page")
        .forEach(p => p.classList.remove("active"));

    document.getElementById(page)
        .classList.add("active");

}

const tools = [
    {
        name: "Nmap",
        description: "Network discovery",
        url: "https://nmap.org/"
    },
    {
        name: "Wireshark",
        description: "Network traffic analysis",
        url: "https://www.wireshark.org/"
    },
    {
        name: "OWASP ZAP",
        description: "Web security testing",
        url: "https://www.zaproxy.org/"
    },
    {
        name: "Metasploit",
        description: "Authorized security testing",
        url: "https://github.com/rapid7/metasploit-framework"
    },
    {
        name: "John the Ripper",
        description: "Password auditing",
        url: "https://www.openwall.com/john/"
    },
    {
        name: "Ghidra",
        description: "Reverse engineering",
        url: "https://github.com/NationalSecurityAgency/ghidra"
    }
];

const toolsList = document.getElementById("toolsList");

tools.forEach(tool => {

    toolsList.innerHTML += `
        <div class="card">
            <h3>${tool.name}</h3>
            <p>${tool.description}</p>
            <a href="${tool.url}" target="_blank"
               rel="noopener">Official Website ↗</a>
        </div>
    `;

});

async function searchHackers() {

    const query = document
        .getElementById("searchInput")
        .value.trim();

    const results = document
        .getElementById("discoveryResults");

    if (!query) {
        results.textContent = "Enter a search term.";
        return;
    }

    results.textContent = "Searching...";

    try {

        const url =
            "https://api.github.com/search/users?q=" +
            encodeURIComponent(query) +
            "&per_page=10";

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("GitHub API error: " + response.status);
        }

        const data = await response.json();

        results.replaceChildren();

        data.items.forEach(user => {

            const card = document.createElement("div");
            card.className = "result";

            const name = document.createElement("h3");
            name.textContent = user.login;

            const link = document.createElement("a");
            link.href = user.html_url;
            link.target = "_blank";
            link.rel = "noopener";
            link.textContent = "View public profile";

            const save = document.createElement("button");
            save.textContent = "Save for review";

            save.onclick = () => saveCandidate(user);

            card.append(name, link, document.createElement("br"), save);
            results.appendChild(card);

        });

        if (!data.items.length) {
            results.textContent = "No profiles found.";
        }

    } catch (error) {

        results.textContent = error.message;

    }

}

function saveCandidate(user) {

    let saved = JSON.parse(
        localStorage.getItem("hc_candidates") || "[]"
    );

    if (saved.some(x => x.login === user.login)) {
        alert("Already saved.");
        return;
    }

    saved.push({
        login: user.login,
        url: user.html_url,
        status: "PENDING_REVIEW"
    });

    localStorage.setItem(
        "hc_candidates",
        JSON.stringify(saved)
    );

    renderCandidates();

}

function renderCandidates() {

    const saved = JSON.parse(
        localStorage.getItem("hc_candidates") || "[]"
    );

    const container =
        document.getElementById("savedCandidates");

    container.replaceChildren();

    saved.forEach(user => {

        const card = document.createElement("div");
        card.className = "result";

        const name = document.createElement("p");
        name.textContent = user.login + " — " + user.status;

        const link = document.createElement("a");
        link.href = user.url;
        link.target = "_blank";
        link.rel = "noopener";
        link.textContent = "Open profile";

        card.append(name, link);
        container.appendChild(card);

    });

}

renderCandidates();

if ("serviceWorker" in navigator &&
    location.protocol.startsWith("http")) {

    navigator.serviceWorker.register("service-worker.js")
        .catch(console.error);

}
