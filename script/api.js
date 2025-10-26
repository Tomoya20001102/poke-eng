// api.js

const POKEAPI_BASE_URL = 'https://pokeapi.co/api/v2/pokemon/';
// Dictionary APIのURLを追加
const DICTIONARY_API_URL = 'https://api.dictionaryapi.dev/api/v2/entries/en/';

// PokeAPIからポケモンデータを取得する関数
export async function fetchPokemonData(pokemonName) {
    const response = await fetch(`${POKEAPI_BASE_URL}${pokemonName}`);
    if (!response.ok) {
        throw new Error('ポケモンが見つかりませんでした。');
    }
    return await response.json();
}

// PokeAPIからポケモンの種族データを取得する関数
export async function fetchPokemonSpeciesData(speciesUrl) {
    const response = await fetch(speciesUrl);
    if (!response.ok) {
        throw new Error('ポケモンが見つかりませんでした。');
    }
    return await response.json();
}

// Dictionary APIで単語の定義を取得する関数
export async function getWordDefinition(word) {
    try {
        const response = await fetch(`${DICTIONARY_API_URL}${word.toLowerCase()}`);
        if (!response.ok) {
            // 単語が見つからない場合は null を返す
            return null;
        }
        const data = await response.json();
        // 最初の意味の最初の定義を返す
        return data[0]?.meanings[0]?.definitions[0]?.definition;
    } catch (error) {
        console.error("Dictionary API Error:", error);
        return null;
    }
}