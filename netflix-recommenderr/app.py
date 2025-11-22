from flask import Flask, render_template, request, jsonify
import pandas as pd
from pathlib import Path
from fuzzywuzzy import process
import random

app = Flask(__name__)
BASE_DIR = Path(__file__).parent

def load_data():
    movies_path = BASE_DIR / 'data' / 'netflix_movies.csv'
    tv_path = BASE_DIR / 'data' / 'netflix_tv_shows.csv'

    movies = pd.read_csv(movies_path)
    tv_shows = pd.read_csv(tv_path)

    movies.fillna('', inplace=True)
    tv_shows.fillna('', inplace=True)

    movies['type'] = 'Movie'
    tv_shows['type'] = 'TV Show'

    all_content = pd.concat([movies, tv_shows], ignore_index=True)
    all_content['title_lower'] = all_content['title'].str.lower()

    return movies, tv_shows, all_content

movies, tv_shows, all_content = load_data()

def get_genre_recommendations(genres, exclude_title, n=5):
    genres = [g.strip().lower() for g in genres if g.strip()]
    if not genres:
        return []

    def genre_match(genres_str):
        genres_str = genres_str.lower()
        return any(g in genres_str for g in genres)

    mask = all_content['genres'].apply(genre_match) & (all_content['title'].str.lower() != exclude_title.lower())
    recommendations = all_content[mask]

    if recommendations.empty:
        # fallback: random recommendations excluding the title
        recommendations = all_content[all_content['title'].str.lower() != exclude_title.lower()]
        recommendations = recommendations.sample(n=min(n, len(recommendations)), random_state=None)
    else:
        # Shuffle recommendations for variety
        recommendations = recommendations.sample(frac=1, random_state=None).head(n)

    return recommendations.to_dict('records')

@app.route('/')
def home():
    return render_template('index.html')

@app.route('/search')
def search():
    query = request.args.get('query', '').strip().lower()
    response = {
        'found': False,
        'title': '',
        'type': '',
        'netflix_link': '',
        'recommendations': [],
        'message': ''
    }

    if not query:
        response['message'] = 'Please enter a search query.'
        return jsonify(response)

    titles = all_content['title_lower'].tolist()

    # 1. Try prefix match
    prefix_matches = [title for title in titles if title.startswith(query)]
    if prefix_matches:
        best_match = prefix_matches[0]
        score = 100
    else:
        # 2. Try fuzzywuzzy
        best_match, score = process.extractOne(query, titles)

    if score >= 75 and len(best_match) >= 3:
        matched_row = all_content[all_content['title_lower'] == best_match].iloc[0]
        if matched_row['title'] and len(matched_row['title']) >= 3:
            response['found'] = True
            response['title'] = matched_row['title']
            response['type'] = matched_row['type']
            response['netflix_link'] = f"https://www.netflix.com/search?q={matched_row['title'].replace(' ', '%20')}"
            genres = matched_row['genres'].split(',') if matched_row['genres'] else []
            recs = get_genre_recommendations(genres, matched_row['title'])
            response['recommendations'] = [{'title': r['title'], 'type': r['type']} for r in recs]
            return jsonify(response)

    # No good match found: treat input as genre(s)
    input_genres = query.split()
    recs = get_genre_recommendations(input_genres, exclude_title="")
    if recs:
        response['message'] = "Not found. You might like these:"
        response['recommendations'] = [{'title': r['title'], 'type': r['type']} for r in recs]
    else:
        random_recs = all_content.sample(n=5, random_state=None)
        response['message'] = "Not found. You might like these:"
        response['recommendations'] = [{'title': r['title'], 'type': r['type']} for _, r in random_recs.iterrows()]

    return jsonify(response)

if __name__ == '__main__':
    app.run(debug=True, port=5000)
