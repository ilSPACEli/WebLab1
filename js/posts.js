const loadBtn = document.getElementById('loadBtn');
const searchInput = document.getElementById('searchInput');
const tableBody = document.getElementById('tableBody');
const loadingText = document.getElementById('loading');
const errorText = document.getElementById('error');

let postsData = [];

const API_URL = 'https://jsonplaceholder.typicode.com/posts';

async function loadPosts() {
    loadingText.style.display = 'block';
    errorText.style.display = 'none';
    loadBtn.disabled = true;
    tableBody.innerHTML = '';

    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error(`HTTP помилка! Статус: ${response.status}`);
        }

        const allPosts = await response.json();

        postsData = allPosts.slice(0, 10);

        renderTable(postsData);

    } catch (error) {
        console.error('Помилка:', error);
        errorText.textContent = `Не вдалося завантажити дані: ${error.message}`;
        errorText.style.display = 'block';
    } finally {
        loadingText.style.display = 'none';
        loadBtn.disabled = false;
    }
}

function renderTable(data) {
    tableBody.innerHTML = '';

    if (data.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="3" style="text-align:center">Нічого не знайдено</td></tr>';
        return;
    }

    data.forEach(post => {
        const row = document.createElement('tr');
        
        const shortBody = post.body.length > 50 
            ? post.body.substring(0, 50) + '...' 
            : post.body;

        row.innerHTML = `
            <td>${post.id}</td>
            <td style="text-align: left; font-weight: bold;">${post.title}</td>
            <td style="text-align: left;">${shortBody}</td>
        `;
        tableBody.appendChild(row);
    });
}

function filterPosts() {
    const query = searchInput.value.toLowerCase().trim();
    
    const filtered = postsData.filter(post => 
        post.title.toLowerCase().includes(query)
    );

    renderTable(filtered);
}

loadBtn.addEventListener('click', loadPosts);
searchInput.addEventListener('input', filterPosts);