async function loadResults() {
    try {
        // We point to the location of the json file
        const response = await fetch('../data/results.json');
        const data = await response.json();

        const list = document.getElementById('list');
        document.getElementById('count').innerText = data.length;

        list.innerHTML = data.map(gym => `
            <li>
                <span class="name">${gym.name}</span>
                <a class="link" href="${gym.link}" target="_blank">View on Maps</a>
            </li>
        `).join('');
    } catch (err) {
        console.error("Run the scraper first to generate results.json", err);
    }
}

loadResults();