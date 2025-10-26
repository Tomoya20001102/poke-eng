// main.js

// 他のファイルからデータをインポート
import { pokemonNameMap } from './pokemon-data.js';
import { fetchPokemonData, fetchPokemonSpeciesData, getWordDefinition } from './api.js';

// DOM要素の取得
const userNameInput = document.getElementById('userName');
const pokemonNameInput = document.getElementById('pokemonName');
const startButton = document.getElementById('startButton');
const chatArea = document.getElementById('chatArea');
const userInput = document.getElementById('userInput');
const sendButton = document.getElementById('sendButton');
const pokemonImageArea = document.getElementById('pokemonImageArea');
const levelSelect = document.getElementById('languageLevel');

// グローバル変数
let user = '';
let pokemonToFetch = '';
let pokemonNameEnglish = '';
let pokemonIconUrl = '';
let selectedLevel = 'beginner';

// Web Speech API
const synth = window.speechSynthesis;
const utter = new SpeechSynthesisUtterance();
utter.lang = 'en-US';

// イベントリスナー
startButton.addEventListener('click', () => {
    user = userNameInput.value.trim();
    const pokemonInput = pokemonNameInput.value.trim();
    if (user && pokemonInput) {
        startButton.disabled = true;
        userNameInput.disabled = true;
        pokemonNameInput.disabled = true;
        fetchPokemon(pokemonInput);
    } else {
        alert('名前とポケモン名を入力してください。');
    }
});

sendButton.addEventListener('click', sendMessage);
userInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        sendMessage();
    }
});

levelSelect.addEventListener('change', (e) => {
    selectedLevel = e.target.value;
});

// ポケモンデータの取得と会話の開始
async function fetchPokemon(name) {
    const userInputName = name.toLowerCase().trim();
    pokemonToFetch = pokemonNameMap[userInputName] || userInputName;

    try {
        const data = await fetchPokemonData(pokemonToFetch);
        pokemonIconUrl = data.sprites.front_default;
        pokemonImageArea.innerHTML = `<img src="${pokemonIconUrl}" alt="${data.name}">`;

        const speciesData = await fetchPokemonSpeciesData(data.species.url);
        const enName = speciesData.names.find(n => n.language.name === 'en');
        pokemonNameEnglish = enName ? enName.name : data.name;

        // データの取得が完了したら会話を始める
        startConversation();

    } catch (error) {
        alert(error.message);
        startButton.disabled = false;
        userNameInput.disabled = false;
        pokemonNameInput.disabled = false;
    }
}

// メッセージ送信ロジック
async function sendMessage() {
    const message = userInput.value.trim();
    if (!message) return;

    appendMessage(message, 'user-message');
    userInput.value = '';
    
    // ユーザーの入力から最初の単語を取得
    const firstWord = message.split(' ')[0];
    const definition = await getWordDefinition(firstWord);

    // ポケモンからの応答メッセージを生成
    let responseText = `Hi, I can't talk yet, but I can help you!`; // 仮の応答

    // 単語の定義があれば、応答に付け加える
    if (definition) {
        // 定義が見つかった場合
        responseText = `Hmm, I don't know what to say, but I can tell you what "${firstWord}" means! 
"${firstWord}" means: "${definition}"`;
    } else {
        // 定義が見つからない場合
        responseText = `Sorry, I couldn't find a definition for "${firstWord}". Try a different word!`;
    }

    appendMessage(responseText, 'pokemon-message');
}

// 会話の開始（ポケモンから挨拶）
function startConversation() {
    const greeting = `Hi, I'm ${capitalize(pokemonNameEnglish)}. Nice to meet you, ${user}.`;
    appendMessage(greeting, 'pokemon-message');
}

// メッセージをチャットエリアに追加（再利用可能に）
function appendMessage(text, className) {
    const messageDiv = document.createElement('div');
    messageDiv.classList.add('message', className);
    if (className === 'pokemon-message' && pokemonIconUrl) {
        const iconImg = document.createElement('img');
        iconImg.classList.add('pokemon-icon');
        iconImg.src = pokemonIconUrl;
        messageDiv.appendChild(iconImg);
    }
    
    // テキストを改行に対応させるため、textContentではなくinnerTextを使用
    const textNode = document.createElement('span');
    textNode.innerText = text;
    messageDiv.appendChild(textNode);
    chatArea.appendChild(messageDiv);
    chatArea.scrollTop = chatArea.scrollHeight;
}

// 文字列の最初の文字を大文字にするヘルパー関数
function capitalize(s) {
    return s.charAt(0).toUpperCase() + s.slice(1);
}