// DOM Elements
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const resultsDiv = document.getElementById('results');
const mainResult = document.getElementById('mainResult');
const resultTitle = document.getElementById('resultTitle');
const netflixLink = document.getElementById('netflixLink');
const recommendationsSection = document.getElementById('recommendationsSection');
const recommendationsDiv = document.getElementById('recommendations');
const recommendationsTitle = document.getElementById('recommendationsTitle');
const errorMessage = document.getElementById('errorMessage');
const loading = document.getElementById('loading');

// Create animated background particles
function createParticles() {
    const particlesContainer = document.getElementById('particles');
    const particleCount = 50;

    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.top = Math.random() * 100 + '%';
        particle.style.animationDelay = Math.random() * 6 + 's';
        particle.style.animationDuration = (Math.random() * 3 + 3) + 's';
        particlesContainer.appendChild(particle);
    }
}

// Initialize particles
createParticles();

// Clear all results
function clearResults() {
    resultTitle.textContent = '';
    netflixLink.innerHTML = '';
    recommendationsDiv.innerHTML = '';
    errorMessage.textContent = '';
    
    mainResult.style.display = 'none';
    recommendationsSection.style.display = 'none';
    errorMessage.style.display = 'none';
    resultsDiv.style.display = 'none';
}

// Show loading animation
function showLoading() {
    loading.style.display = 'block';
    searchBtn.disabled = true;
    searchBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> <span>Searching...</span>';
}

// Hide loading animation
function hideLoading() {
    loading.style.display = 'none';
    searchBtn.disabled = false;
    searchBtn.innerHTML = '<i class="fas fa-magic"></i> <span>Discover</span>';
}

// Create recommendation card
function createRecommendationCard(rec) {
    const card = document.createElement('div');
    card.className = 'recommendation-card';
    
    const recUrl = `https://www.netflix.com/search?q=${encodeURIComponent(rec.title)}`;
    
    card.innerHTML = `
        <div class="recommendation-type">
            <i class="fas ${rec.type === 'Movie' ? 'fa-film' : 'fa-tv'}"></i>
            ${rec.type}
        </div>
        <h4 class="recommendation-title">${rec.title}</h4>
        <a href="${recUrl}" target="_blank" rel="noopener noreferrer" class="recommendation-link">
            <i class="fas fa-external-link-alt"></i> Watch on Netflix
        </a>
    `;
    
    return card;
}

// Main search function (same as your original but with enhanced UI)
async function search() {
    const query = searchInput.value.trim();
    if (!query) {
        searchInput.focus();
        searchInput.style.borderColor = '#ff6b6b';
        setTimeout(() => {
            searchInput.style.borderColor = 'rgba(255, 255, 255, 0.2)';
        }, 2000);
        return;
    }

    clearResults();
    showLoading();

    try {
        const response = await fetch(`/search?query=${encodeURIComponent(query)}`);
        const data = await response.json();

        hideLoading();
        resultsDiv.style.display = 'block';

        if (data.found) {
            // Show main result
            resultTitle.textContent = `${data.title} (${data.type})`;
            netflixLink.innerHTML = `
                <a href="${data.netflix_link}" target="_blank" rel="noopener noreferrer" class="netflix-link">
                    <i class="fas fa-play"></i>
                    Watch on Netflix
                </a>
            `;
            mainResult.style.display = 'block';

            // Show recommendations
            if (data.recommendations.length) {
                recommendationsTitle.innerHTML = '<i class="fas fa-star"></i> You Might Also Like';
                data.recommendations.forEach(rec => {
                    const card = createRecommendationCard(rec);
                    recommendationsDiv.appendChild(card);
                });
                recommendationsSection.style.display = 'block';
            }
        } else {
            // Show error message and recommendations
            if (data.recommendations.length) {
                recommendationsTitle.innerHTML = '<i class="fas fa-search"></i> ' + (data.message || 'Similar Content You Might Like');
                data.recommendations.forEach(rec => {
                    const card = createRecommendationCard(rec);
                    recommendationsDiv.appendChild(card);
                });
                recommendationsSection.style.display = 'block';
            } else {
                errorMessage.innerHTML = `
                    <i class="fas fa-exclamation-triangle"></i>
                    ${data.message || 'No results found. Try a different search term.'}
                `;
                errorMessage.style.display = 'block';
            }
        }

        // Add fade-in animation to results
        setTimeout(() => {
            const elements = resultsDiv.querySelectorAll('.result-card, .recommendations-section, .error-message');
            elements.forEach((el, index) => {
                setTimeout(() => {
                    el.classList.add('fade-in');
                }, index * 100);
            });
        }, 100);

    } catch (err) {
        hideLoading();
        clearResults();
        errorMessage.innerHTML = `
            <i class="fas fa-exclamation-circle"></i>
            Something went wrong. Please check your connection and try again.
        `;
        errorMessage.style.display = 'block';
        resultsDiv.style.display = 'block';
        console.error('Search error:', err);
    }
}

// Event listeners
searchBtn.addEventListener('click', search);

searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        search();
    }
});

// Add input animation
searchInput.addEventListener('input', () => {
    if (searchInput.value.length > 0) {
        searchInput.style.borderColor = '#4ecdc4';
    } else {
        searchInput.style.borderColor = 'rgba(255, 255, 255, 0.2)';
    }
});

// Add some interactive polish
document.addEventListener('DOMContentLoaded', () => {
    // Add slight delay to make the interface feel more premium
    setTimeout(() => {
        document.body.style.opacity = '1';
    }, 100);

    // Focus search input with slight delay
    setTimeout(() => {
        searchInput.focus();
    }, 500);
});