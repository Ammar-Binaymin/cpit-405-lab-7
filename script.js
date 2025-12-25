// Unsplash API Configuration
// IMPORTANT: Replace 'YOUR_ACCESS_KEY' with your actual Unsplash API Access Key
const UNSPLASH_ACCESS_KEY = 'lobS_pxojEuWHtuydJmyc-RCUy_ADfyWD7fvsLfnwEQ';
const UNSPLASH_API_URL = 'https://api.unsplash.com/search/photos';

// DOM Elements
const searchInput = document.getElementById('search-input');
const btnXHR = document.getElementById('btn-xhr');
const btnFetchPromise = document.getElementById('btn-fetch-promise');
const btnFetchAsync = document.getElementById('btn-fetch-async');
const imagesGrid = document.getElementById('images-grid');
const loadingSection = document.getElementById('loading');
const errorSection = document.getElementById('error');
const errorMessage = document.getElementById('error-message');
const resultsTitle = document.getElementById('results-title');
const resultsCount = document.getElementById('results-count');

// Utility Functions
function showLoading() {
    loadingSection.style.display = 'block';
    errorSection.style.display = 'none';
    imagesGrid.innerHTML = '';
}

function hideLoading() {
    loadingSection.style.display = 'none';
}

function showError(message) {
    errorSection.style.display = 'block';
    errorMessage.textContent = message;
    hideLoading();
}

function hideError() {
    errorSection.style.display = 'none';
}

function disableButtons() {
    btnXHR.disabled = true;
    btnFetchPromise.disabled = true;
    btnFetchAsync.disabled = true;
}

function enableButtons() {
    btnXHR.disabled = false;
    btnFetchPromise.disabled = false;
    btnFetchAsync.disabled = false;
}

function displayImages(images, searchTerm) {
    hideLoading();
    hideError();
    
    if (!images || images.length === 0) {
        imagesGrid.innerHTML = '<p class="placeholder-text">No images found for "' + searchTerm + '". Try a different search term.</p>';
        resultsTitle.textContent = 'No Results';
        resultsCount.textContent = '';
        return;
    }

    resultsTitle.textContent = `Results for "${searchTerm}"`;
    resultsCount.textContent = `Found ${images.length} image${images.length !== 1 ? 's' : ''}`;

    imagesGrid.innerHTML = images.map(image => `
        <div class="image-card">
            <img 
                src="${image.urls.regular}" 
                alt="${image.alt_description || 'Unsplash image'}"
                loading="lazy"
            >
            <div class="image-info">
                <h3>${image.user.name || 'Unknown Photographer'}</h3>
                <p>${image.description || image.alt_description || 'No description available'}</p>
            </div>
        </div>
    `).join('');
}

function handleAPIError(error, method) {
    console.error(`Error in ${method}:`, error);
    let message = `Error fetching images: ${error.message || 'Unknown error'}`;
    
    if (error.message && error.message.includes('401')) {
        message = 'Authentication failed. Please check your Unsplash API Access Key.';
    } else if (error.message && error.message.includes('403')) {
        message = 'Access forbidden. Please check your API key permissions.';
    } else if (error.message && error.message.includes('429')) {
        message = 'Rate limit exceeded. Please try again later.';
    }
    
    showError(message);
    enableButtons();
}

// Method 1: XMLHttpRequest (XHR)
function searchUsingXHR() {
    const searchTerm = searchInput.value.trim();
    
    if (!searchTerm) {
        showError('Please enter a search term.');
        return;
    }

    if (UNSPLASH_ACCESS_KEY === 'YOUR_ACCESS_KEY') {
        showError('Please set your Unsplash API Access Key in script.js');
        return;
    }

    showLoading();
    disableButtons();

    const xhr = new XMLHttpRequest();
    const url = `${UNSPLASH_API_URL}?query=${encodeURIComponent(searchTerm)}&per_page=20`;

    xhr.open('GET', url, true);
    xhr.setRequestHeader('Authorization', `Client-ID ${UNSPLASH_ACCESS_KEY}`);

    xhr.onload = function() {
        if (xhr.status === 200) {
            try {
                const data = JSON.parse(xhr.responseText);
                const images = data.results || [];
                displayImages(images, searchTerm);
            } catch (error) {
                handleAPIError(new Error('Failed to parse response'), 'XHR');
            }
        } else {
            handleAPIError(new Error(`HTTP ${xhr.status}: ${xhr.statusText}`), 'XHR');
        }
        enableButtons();
    };

    xhr.onerror = function() {
        handleAPIError(new Error('Network error occurred'), 'XHR');
    };

    xhr.ontimeout = function() {
        handleAPIError(new Error('Request timeout'), 'XHR');
    };

    xhr.timeout = 10000; // 10 seconds timeout
    xhr.send();
}

// Method 2: Fetch with Promises
function searchUsingFetchPromise() {
    const searchTerm = searchInput.value.trim();
    
    if (!searchTerm) {
        showError('Please enter a search term.');
        return;
    }

    if (UNSPLASH_ACCESS_KEY === 'YOUR_ACCESS_KEY') {
        showError('Please set your Unsplash API Access Key in script.js');
        return;
    }

    showLoading();
    disableButtons();

    const url = `${UNSPLASH_API_URL}?query=${encodeURIComponent(searchTerm)}&per_page=20`;

    fetch(url, {
        method: 'GET',
        headers: {
            'Authorization': `Client-ID ${UNSPLASH_ACCESS_KEY}`
        }
    })
    .then(response => {
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        return response.json();
    })
    .then(data => {
        const images = data.results || [];
        displayImages(images, searchTerm);
        enableButtons();
    })
    .catch(error => {
        handleAPIError(error, 'Fetch (Promises)');
    });
}

// Method 3: Fetch with Async/Await
async function searchUsingFetchAsync() {
    const searchTerm = searchInput.value.trim();
    
    if (!searchTerm) {
        showError('Please enter a search term.');
        return;
    }

    if (UNSPLASH_ACCESS_KEY === 'YOUR_ACCESS_KEY') {
        showError('Please set your Unsplash API Access Key in script.js');
        return;
    }

    showLoading();
    disableButtons();

    try {
        const url = `${UNSPLASH_API_URL}?query=${encodeURIComponent(searchTerm)}&per_page=20`;

        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'Authorization': `Client-ID ${UNSPLASH_ACCESS_KEY}`
            }
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const data = await response.json();
        const images = data.results || [];
        displayImages(images, searchTerm);
        enableButtons();
    } catch (error) {
        handleAPIError(error, 'Fetch (Async/Await)');
    }
}

// Event Listeners
btnXHR.addEventListener('click', searchUsingXHR);
btnFetchPromise.addEventListener('click', searchUsingFetchPromise);
btnFetchAsync.addEventListener('click', searchUsingFetchAsync);

// Allow Enter key to trigger search (uses async/await method)
searchInput.addEventListener('keypress', function(event) {
    if (event.key === 'Enter') {
        searchUsingFetchAsync();
    }
});

