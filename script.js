// DOM要素の取得
const userNameInput = document.getElementById('userName');
const pokemonNameInput = document.getElementById('pokemonName');
const startButton = document.getElementById('startButton');
const chatArea = document.getElementById('chatArea');
const userInput = document.getElementById('userInput');
const sendButton = document.getElementById('sendButton');
const pokemonImageArea = document.getElementById('pokemonImageArea');

// グローバル変数
let user = '';
let pokemon = '';
let pokemonNameEnglish = '';
let pokemonId = ''; // ポケモンのIDを追加
let pokemonIconUrl = ''; // ポケモンのアイコンURLを追加
let pokemonToFetch = ''; // ユーザーが入力したポケモン名を保存する変数
let selectedLevel = 'beginner'; // この行を追加
const levelSelect = document.getElementById('languageLevel'); // この行も追加


// レベル選択のイベントリスナー
levelSelect.addEventListener('change', (e) => {
  selectedLevel = e.target.value;
});

// API関連の定数
const POKEAPI_BASE_URL = 'https://pokeapi.co/api/v2/pokemon/';
const DICTIONARY_API_URL = 'https://api.dictionaryapi.dev/api/v2/entries/en/';

// Web Speech APIのインスタンスを初期化
const synth = window.speechSynthesis;
const utter = new SpeechSynthesisUtterance();
utter.lang = 'en-US';



// 会話開始ボタンのイベントリスナー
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

// 送信ボタンとEnterキーのイベントリスナー
sendButton.addEventListener('click', () => sendMessage());
userInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        sendMessage();
    }
});

// メッセージ送信ロジック
async function sendMessage() {
    const message = userInput.value.trim();
    if (!message) return;

    appendMessage(message, 'user-message');
    userInput.value = '';

    const isJapanese = /[ぁ-んァ-ヶ一-龠]/.test(message);
    if (isJapanese) {
        const englishResponse = await translateToEnglish(message);
        if (englishResponse) {
            appendMessage(`（日本語翻訳）${englishResponse}`, 'user-message');
            respondToMessage(englishResponse);
        } else {
            appendMessage('ごめんなさい、うまく翻訳できませんでした。', 'pokemon-message');
        }
    } else {
        respondToMessage(message);
    }
}

// ポケモンデータの取得と画像表示
// グローバル変数にアクセスするために、関数内で宣言せずに直接使用します。
// 例: pokemonToFetch, pokemon, pokemonId, pokemonIconUrl, pokemonNameEnglish

async function fetchPokemon(name) {
  const userInputName = name.toLowerCase().trim();
  
  // ユーザーが入力したカタカナ名に対応する英語名を取得。
  // マッピングリストになければ、そのままの入力値を使用（英語名と仮定）。
  pokemonToFetch = pokemonNameMap[userInputName] || userInputName;

  try {
      // PokeAPIを呼び出して、ポケモンデータを取得
      const response = await fetch(`${POKEAPI_BASE_URL}${pokemonToFetch}`);
      
      // APIレスポンスが成功しなかった場合、エラーを投げる
      if (!response.ok) {
          throw new Error('ポケモンが見つかりませんでした。');
      }
      
      const data = await response.json();
      
      // 取得したデータをグローバル変数に格納
      pokemon = data.name;
      pokemonId = data.id;
      pokemonIconUrl = data.sprites.front_default;
      
      // 画面にポケモンのメイン画像を表示
      displayPokemonImage(pokemonIconUrl);
      
      // ポケモンの英語名を取得（APIのspeciesエンドポイントを使用）
      const speciesResponse = await fetch(data.species.url);
      const speciesData = await speciesResponse.json();
      const enName = speciesData.names.find(n => n.language.name === 'en');
      
      // 英語名が見つかればそれを使い、なければAPIから取得した名前をそのまま使用
      if (enName) {
          pokemonNameEnglish = enName.name;
      } else {
          pokemonNameEnglish = pokemon;
      }

      // 会話を始める
      startConversation();
      
  } catch (error) {
      // エラーが発生した場合、アラートを表示し、UIの状態を元に戻す
      alert(error.message);
      startButton.disabled = false;
      userNameInput.disabled = false;
      pokemonNameInput.disabled = false;
  }
}

// ポケモンの画像を表示する関数
function displayPokemonImage(url) {
    pokemonImageArea.innerHTML = `<img src="${url}" alt="${pokemonNameEnglish}">`;
}

// 会話の開始（ポケモンから挨拶）
function startConversation() {
    const greeting = `Hi, I'm ${capitalize(pokemonNameEnglish)}. Nice to meet you, ${user}.`;
    appendMessage(greeting, 'pokemon-message');
}

// メッセージをチャットエリアに追加
function appendMessage(text, className) {
    const messageDiv = document.createElement('div');
    messageDiv.classList.add('message', className);
    
    // ポケモンのメッセージの場合、アイコンを追加
    if (className === 'pokemon-message') {
        const iconImg = document.createElement('img');
        iconImg.classList.add('pokemon-icon');
        iconImg.src = pokemonIconUrl; // グローバル変数からURLを取得
        messageDiv.appendChild(iconImg);
    }

    const textNode = document.createElement('span');
    textNode.textContent = text;
    messageDiv.appendChild(textNode);
    
    chatArea.appendChild(messageDiv);
    chatArea.scrollTop = chatArea.scrollHeight;
}

// ユーザーのメッセージに対するポケモンの応答ロジック
async function respondToMessage(userMessage) {
  const lowerCaseMessage = userMessage.toLowerCase();
  
  // ユーザーが選択したポケモンの英語名から、対応する性格とレベルの応答テンプレートを取得
  const personality = pokemonPersonalities[pokemonToFetch] || pokemonPersonalities['pikachu'];
  const levelTemplates = personality[selectedLevel] || personality.beginner;

  let responseText = '';

  // ユーザーの入力内容に基づいて適切な応答を選択
  if (lowerCaseMessage.includes('hello') || lowerCaseMessage.includes('hi')) {
      const randomIndex = Math.floor(Math.random() * levelTemplates.greetings.length);
      responseText = levelTemplates.greetings[randomIndex];
  } else if (lowerCaseMessage.includes('name')) {
      const randomIndex = Math.floor(Math.random() * levelTemplates.nameResponses.length);
      responseText = levelTemplates.nameResponses[randomIndex];
  } else if (lowerCaseMessage.includes('like') || lowerCaseMessage.includes('favorite')) {
      const randomIndex = Math.floor(Math.random() * levelTemplates.likeResponses.length);
      responseText = levelTemplates.likeResponses[randomIndex];
  } else {
      const randomIndex = Math.floor(Math.random() * levelTemplates.defaultResponses.length);
      responseText = levelTemplates.defaultResponses[randomIndex];
  }

  // ここから先は、以前のコードと同じ翻訳・表示・音声読み上げのロジック
  const firstWord = userMessage.split(' ')[0];
  const definition = await getWordDefinition(firstWord);

  const pokemonResponseDiv = document.createElement('div');
  pokemonResponseDiv.classList.add('message', 'pokemon-message');
  
  const iconImg = document.createElement('img');
  iconImg.classList.add('pokemon-icon');
  iconImg.src = pokemonIconUrl;
  pokemonResponseDiv.appendChild(iconImg);

  // テキストコンテンツのコンテナを修正
  const textContentDiv = document.createElement('div'); // 新しいdivを作成
  const responseSpan = document.createElement('span');
  responseSpan.textContent = responseText;
  textContentDiv.appendChild(responseSpan);
  
  if (definition) {
      const translationSpan = document.createElement('span');
      translationSpan.classList.add('translation');
      translationSpan.textContent = `(${firstWord} の意味: ${definition})`;
      textContentDiv.appendChild(translationSpan);
  }
  
  pokemonResponseDiv.appendChild(textContentDiv); // 新しいdivを親に追加
  
  chatArea.appendChild(pokemonResponseDiv);
  chatArea.scrollTop = chatArea.scrollHeight;

  utter.text = responseText;
  synth.speak(utter);
}
// Free Dictionary APIで単語の定義を取得
async function getWordDefinition(word) {
    try {
        const response = await fetch(`${DICTIONARY_API_URL}${word}`);
        if (!response.ok) {
            return null;
        }
        const data = await response.json();
        const definition = data[0].meanings[0].definitions[0].definition;
        return definition;
    } catch (error) {
        return null;
    }
}

// 文字列の最初の文字を大文字にするヘルパー関数
function capitalize(s) {
    return s.charAt(0).toUpperCase() + s.slice(1);
}

// 日本語→英語の翻訳機能
async function translateToEnglish(text) {
    if (text.includes('こんにちは') || text.includes('やあ')) {
        return 'Hello';
    } else if (text.includes('名前')) {
        return 'What is your name?';
    } else if (text.includes('好き')) {
        return 'What do you like?';
    }
    return null;
}

