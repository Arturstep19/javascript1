let repos = [];
let timeoutId = null;

const searchInput = document.getElementById('searchInput');
const suggestionsDiv = document.getElementById('suggestions');
const repoContainer = document.getElementById('repoContainer');

function debounce(func, delay) {
    return function (...args) {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => func.apply(this, args), delay);
    };
}

async function searchRepos(query) {
    if (!query.trim()) {
        hideSuggestions();
        return;
    }

    try {
        const response = await fetch(`https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&per_page=5`);
        const data = await response.json();

        if (data.items && data.items.length > 0) {
            showSuggestions(data.items);
        } else {
            hideSuggestions();
        }
    } catch (error) {
        console.error('Ошибка при поиске репозиториев:', error);
        hideSuggestions();
    }
}

function showSuggestions(reposList) {
    suggestionsDiv.innerHTML = '';
    suggestionsDiv.style.display = 'block';

    reposList.forEach(repo => {
        const item = document.createElement('div');
        item.className = 'suggestion-item';
        item.textContent = repo.full_name;
        item.addEventListener('click', () => {
            addRepo(repo);
            searchInput.value = '';
            hideSuggestions();
        });
        suggestionsDiv.appendChild(item);
    });
}

function hideSuggestions() {
    suggestionsDiv.style.display = 'none';
}

function addRepo(repo) {
    if (repos.some(r => r.id === repo.id)) {
        return;
    }

    repos.push(repo);

    const repoItem = document.createElement('div');
    repoItem.className = 'repo-item';
    repoItem.dataset.repoId = repo.id;

    const repoInfo = document.createElement('div');
    repoInfo.className = 'repo-info';

    const repoName = document.createElement('div');
    repoName.className = 'repo-name';
    repoName.textContent = repo.full_name;

    const repoOwner = document.createElement('div');
    repoOwner.className = 'repo-owner';
    repoOwner.textContent = `Владелец: ${repo.owner.login}`;

    const repoStars = document.createElement('div');
    repoStars.className = 'repo-stars';
    repoStars.textContent = `⭐ ${repo.stargazers_count}`;

    repoInfo.appendChild(repoName);
    repoInfo.appendChild(repoOwner);

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-btn';
    deleteBtn.textContent = 'Удалить';
    deleteBtn.addEventListener('click', () => {
        removeRepo(repo.id);
        repoItem.remove();
    });

    repoItem.appendChild(repoInfo);
    repoItem.appendChild(repoStars);
    repoItem.appendChild(deleteBtn);

    repoContainer.appendChild(repoItem);
}

function removeRepo(repoId) {
    repos = repos.filter(repo => repo.id !== repoId);
}

searchInput.addEventListener('input', debounce(function () {
    const query = searchInput.value;
    searchRepos(query);
}, 300));

document.addEventListener('click', function (event) {
    if (!searchInput.contains(event.target) && !suggestionsDiv.contains(event.target)) {
        hideSuggestions();
    }
});

searchInput.addEventListener('blur', function () {
    if (!searchInput.value.trim()) {
        hideSuggestions();
    }
});