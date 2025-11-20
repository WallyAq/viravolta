import React, { useState, useEffect } from 'react';
import Card from './Card';
import '../styles/Game.css';

const HAND_SIGNS = {
    0: '✊', 1: '👍', 2: '✌️', 3: '🤟', 4: '🖖', 5: '🖐️',
    6: '🤙', 7: '👉', 8: '✊', 9: '👇', 10: '👆✊',
    11: '👍👍', 12: '👍✌️', 13: '👍🤟', 14: '👍🖖',
    15: '👍🖐️', 16: '👍🤙', 17: '👍👉', 18: '👍✊',
    19: '👍👇', 20: '✌️✊'
};

const Game = () => {
    const [deck, setDeck] = useState([]);
    const [playerHand, setPlayerHand] = useState([]);
    const [opponentHand, setOpponentHand] = useState([]);
    const [discardPile, setDiscardPile] = useState([]);
    const [diceResult, setDiceResult] = useState(null);
    const [currentPlayer, setCurrentPlayer] = useState('player');
    const [message, setMessage] = useState('Clique em Novo Jogo');
    const [rolling, setRolling] = useState(false);
    const [gameStarted, setGameStarted] = useState(false);
    const [parityRequirement, setParityRequirement] = useState(null); // 'PAR' | 'ÍMPAR' | null
    const [colorRequirement, setColorRequirement] = useState(null); // 'red' | 'green' | null
    const [playDirection, setPlayDirection] = useState(1); // 1 = normal, -1 = reversed
    const [showParityModal, setShowParityModal] = useState(false);
    const [pendingCard, setPendingCard] = useState(null);

    const createDeck = () => {
        const newDeck = [];
        let idCounter = 0;

        for (let i = 0; i <= 20; i++) {
            const color = i % 2 === 0 ? 'red' : 'green';
            const parity = i % 2 === 0 ? 'PAR' : 'ÍMPAR';
            newDeck.push({
                id: `num-${i}-1-${idCounter++}`,
                value: i,
                type: 'number',
                color,
                symbol: HAND_SIGNS[i] || '👋',
                label: parity
            });
            if (i <= 10) newDeck.push({
                id: `num-${i}-2-${idCounter++}`,
                value: i,
                type: 'number',
                color,
                symbol: HAND_SIGNS[i] || '👋',
                label: parity
            });
        }

        // Only = symbol cards
        for (let i = 0; i < 4; i++) {
            newDeck.push({
                id: `sym-=-${i}-${idCounter++}`,
                value: '=',
                type: 'symbol',
                color: i % 2 === 0 ? 'red' : 'green',
                symbol: '=',
                label: 'IGUAL'
            });
        }

        ['+1', '+2', '+4'].forEach(action => {
            newDeck.push({
                id: `act-${action}-${idCounter++}`,
                value: action,
                type: 'action',
                color: 'black',
                symbol: action,
                label: 'COMPRAR'
            });
        });

        for (let i = 0; i < 3; i++) {
            newDeck.push({
                id: `rev-${i}-${idCounter++}`,
                value: '↻',
                type: 'reverse',
                color: i % 2 === 0 ? 'red' : 'green',
                symbol: '🔄',
                label: 'REVERSE'
            });
        }

        return shuffle(newDeck);
    };

    const shuffle = (array) => {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    };

    const startGame = () => {
        const newDeck = createDeck();
        const player = [];
        const opponent = [];

        for (let i = 0; i < 5; i++) {
            player.push(newDeck.pop());
            opponent.push(newDeck.pop());
        }

        setDeck(newDeck);
        setPlayerHand(player);
        setOpponentHand(opponent);
        setDiscardPile([newDeck.pop()]);
        setDiceResult(null);
        setCurrentPlayer('player');
        setMessage('Role o dado!');
        setGameStarted(true);
        setParityRequirement(null);
        setColorRequirement(null);
        setPlayDirection(1);
        setShowParityModal(false);
        setPendingCard(null);
    };

    const rollDice = () => {
        if (rolling || diceResult || currentPlayer !== 'player') return;

        // If there's a color requirement from a special card, skip dice roll
        if (colorRequirement) {
            const colorText = colorRequirement === 'red' ? 'VERMELHA' : 'VERDE';
            setMessage(`Jogue uma carta ${colorText}.`);
            return;
        }

        // If there's a parity requirement from reverse card
        if (parityRequirement) {
            setMessage(`Jogue uma carta ${parityRequirement}.`);
            return;
        }

        setRolling(true);
        setTimeout(() => {
            const result = ['>', '<', '='][Math.floor(Math.random() * 3)];
            setDiceResult(result);
            setRolling(false);
            setMessage(`Dado: ${result}. Jogue uma carta ou compre.`);
        }, 500);
    };

    const canPlayCard = (card) => {
        if (!card) return false;
        const topCard = discardPile[discardPile.length - 1];
        if (!topCard) return false;

        // Special cards can always be played, except reverse which needs color match
        if (card.type === 'reverse') {
            return card.color === topCard.color;
        }

        if (card.type === 'action' || card.type === 'symbol') {
            return true;
        }

        // Number cards validation - must match color AND follow rule
        if (card.type === 'number') {
            // If there's a color requirement (from previous special card), must match that color
            if (colorRequirement) {
                return card.color === colorRequirement;
            }

            // First check color match with top card
            if (card.color !== topCard.color) {
                return false;
            }

            // If there's a parity requirement (from previous reverse card)
            if (parityRequirement) {
                const cardParity = card.value % 2 === 0 ? 'PAR' : 'ÍMPAR';
                return cardParity === parityRequirement;
            }

            // Otherwise, follow dice rule
            if (!diceResult) return false;
            if (topCard.type !== 'number') return true; // Can play on special cards if color matches

            if (diceResult === '>') return card.value > topCard.value;
            if (diceResult === '<') return card.value < topCard.value;
            if (diceResult === '=') return card.value === topCard.value;
        }

        return false;
    };

    const playCard = (index) => {
        const card = playerHand[index];

        if (!canPlayCard(card)) {
            setMessage('Carta inválida!');
            return;
        }

        const newHand = [...playerHand];
        newHand.splice(index, 1);
        setPlayerHand(newHand);
        setDiscardPile([...discardPile, card]);

        if (newHand.length === 0) {
            setMessage('🎉 VOCÊ VENCEU! 🎉');
            setGameStarted(false);
            return;
        }

        // Handle special cards
        if (card.type === 'symbol' || card.type === 'action') {
            // Show modal for parity selection
            setPendingCard(card);
            setShowParityModal(true);
            return; // Wait for parity selection
        }

        if (card.type === 'reverse') {
            // Reverse play direction
            setPlayDirection(playDirection * -1);
            // Set parity based on card color
            const parity = card.color === 'red' ? 'PAR' : 'ÍMPAR';
            setParityRequirement(parity);
            setDiceResult(null);
            setMessage(`Direção invertida! Próxima carta: ${parity}`);
            setCurrentPlayer('opponent');
            setTimeout(() => opponentTurn(), 1500);
            return;
        }

        // Number card played - clear parity and color requirements
        setParityRequirement(null);
        setColorRequirement(null);
        setDiceResult(null);
        setCurrentPlayer('opponent');
        setTimeout(() => opponentTurn(), 1500);
    };

    const handleColorSelection = (color) => {
        setShowParityModal(false);
        setColorRequirement(color);

        const card = pendingCard;
        setPendingCard(null);

        const colorText = color === 'red' ? 'VERMELHA' : 'VERDE';

        // Handle action cards (draw cards)
        if (card.type === 'action') {
            const amount = parseInt(card.value.replace('+', ''));
            const newOpponent = [...opponentHand];
            for (let i = 0; i < amount; i++) {
                if (deck.length > 0) newOpponent.push(deck.pop());
            }
            setOpponentHand(newOpponent);
            setMessage(`Oponente comprou ${amount} carta(s)! Próxima: ${colorText}`);
        } else {
            setMessage(`Próxima carta: ${colorText}`);
        }

        setDiceResult(null);
        setCurrentPlayer('opponent');
        setTimeout(() => opponentTurn(), 1500);
    };

    const drawCard = () => {
        if ((!diceResult && !parityRequirement) || deck.length === 0) return;

        const newDeck = [...deck];
        const card = newDeck.pop();
        setPlayerHand([...playerHand, card]);
        setDeck(newDeck);
        setMessage('Você comprou uma carta');
        setDiceResult(null);
        setParityRequirement(null);
        setColorRequirement(null);
        setCurrentPlayer('opponent');
        setTimeout(() => opponentTurn(), 1500);
    };

    const opponentTurn = () => {
        if (!gameStarted) return;

        setMessage('Turno do oponente...');

        setTimeout(() => {
            // If there's a parity/color requirement, skip dice roll
            let result = null;
            if (!parityRequirement && !colorRequirement) {
                result = ['>', '<', '='][Math.floor(Math.random() * 3)];
                setDiceResult(result);
            }

            setTimeout(() => {
                let played = false;

                for (let i = 0; i < opponentHand.length; i++) {
                    const card = opponentHand[i];
                    if (!card) continue;
                    const topCard = discardPile[discardPile.length - 1];

                    if (!topCard) continue;

                    let canPlay = false;

                    // Check reverse card
                    if (card.type === 'reverse') {
                        canPlay = card.color === topCard.color;
                    }
                    // Other special cards can always be played
                    else if (card.type === 'action' || card.type === 'symbol') {
                        canPlay = true;
                    }
                    // Number cards
                    else if (card.type === 'number') {
                        // If there's a color requirement, check that first
                        if (colorRequirement) {
                            canPlay = card.color === colorRequirement;
                        }
                        // Otherwise check color match with top card
                        else if (card.color !== topCard.color) {
                            canPlay = false;
                        } else if (parityRequirement) {
                            const cardParity = card.value % 2 === 0 ? 'PAR' : 'ÍMPAR';
                            canPlay = cardParity === parityRequirement;
                        } else if (result && topCard.type === 'number') {
                            if (result === '>' && card.value > topCard.value) canPlay = true;
                            if (result === '<' && card.value < topCard.value) canPlay = true;
                            if (result === '=' && card.value === topCard.value) canPlay = true;
                        }
                    }

                    if (canPlay) {
                        const newHand = [...opponentHand];
                        newHand.splice(i, 1);
                        setOpponentHand(newHand);
                        setDiscardPile([...discardPile, card]);

                        if (newHand.length === 0) {
                            setMessage('😢 Oponente venceu!');
                            setGameStarted(false);
                            return;
                        }

                        // Handle special cards
                        if (card.type === 'symbol' || card.type === 'action') {
                            // Opponent randomly chooses color only
                            const randomColor = Math.random() > 0.5 ? 'red' : 'green';
                            setColorRequirement(randomColor);

                            const colorText = randomColor === 'red' ? 'VERMELHA' : 'VERDE';

                            if (card.type === 'action') {
                                const amount = parseInt(card.value.replace('+', ''));
                                const newPlayer = [...playerHand];
                                for (let j = 0; j < amount; j++) {
                                    if (deck.length > 0) newPlayer.push(deck.pop());
                                }
                                setPlayerHand(newPlayer);
                                setMessage(`Você comprou ${amount} carta(s)! Próxima: ${colorText}`);
                            } else {
                                setMessage(`Oponente jogou. Próxima: ${colorText}`);
                            }
                        } else if (card.type === 'reverse') {
                            setPlayDirection(playDirection * -1);
                            const parity = card.color === 'red' ? 'PAR' : 'ÍMPAR';
                            setParityRequirement(parity);
                            setMessage(`Direção invertida! Próxima carta: ${parity}`);
                        } else {
                            // Number card - clear parity and color
                            setParityRequirement(null);
                            setColorRequirement(null);
                        }

                        played = true;
                        break;
                    }
                }

                if (!played && deck.length > 0) {
                    const newHand = [...opponentHand];
                    newHand.push(deck.pop());
                    setOpponentHand(newHand);
                    setMessage('Oponente comprou uma carta');
                }

                setDiceResult(null);
                setCurrentPlayer('player');
                const colorText = colorRequirement === 'red' ? 'VERMELHA' : colorRequirement === 'green' ? 'VERDE' : '';
                const parityText = parityRequirement || '';
                const requirementText = colorText || parityText ? `Jogue ${parityText} ${colorText}`.trim() : 'Role o dado.';
                setTimeout(() => setMessage(`Seu turno! ${requirementText}`), 1000);
            }, 1000);
        }, 1000);
    };

    return (
        <div className="game-container">


            <div className="game-board">
                <div className="game-header">
                    <div className="stat-box">
                        <h3 className="stat-title">Monte</h3>
                        <div className="stat-value">{deck.length}</div>
                    </div>

                    <div className="stat-box">
                        <h3 className="stat-title">Turno</h3>
                        <div className="stat-value small">
                            {currentPlayer === 'player' ? '👤 Você' : '🤖 CPU'}
                        </div>
                    </div>

                    <div className="stat-box">
                        <h3 className="stat-title">Regra Atual</h3>
                        <div className="stat-value medium">
                            {parityRequirement ? (
                                <span style={{
                                    color: parityRequirement === 'PAR' ? '#e74c3c' : '#2ecc71',
                                    textShadow: '2px 2px 4px rgba(0,0,0,0.3)'
                                }}>
                                    {parityRequirement}
                                </span>
                            ) : diceResult ? (
                                <span style={{
                                    color: diceResult === '>' ? '#2ecc71' : diceResult === '<' ? '#e74c3c' : '#3498db',
                                    textShadow: '2px 2px 4px rgba(0,0,0,0.3)'
                                }}>
                                    {diceResult === '>' ? 'MAIOR >' : diceResult === '<' ? 'MENOR <' : 'IGUAL ='}
                                </span>
                            ) : '🎲'}
                        </div>
                    </div>
                </div>

                <div className="opponent-hand">
                    {opponentHand.map((card, i) => (
                        <Card key={card.id || i} card={{}} small isBack />
                    ))}
                </div>

                <div className="center-area">
                    {/* Monte de cartas */}
                    <Card card={{}} isBack />

                    {/* Dado */}
                    <div
                        onClick={rollDice}
                        className={`dice-container ${rolling || diceResult || currentPlayer !== 'player' ? 'disabled' : ''} ${rolling ? 'rolling' : ''}`}
                    >
                        {diceResult ? (
                            <div style={{
                                fontSize: '1em',
                                fontWeight: 'bold',
                                color: diceResult === '>' ? '#2ecc71' : diceResult === '<' ? '#e74c3c' : '#3498db'
                            }}>
                                {diceResult}
                            </div>
                        ) : '🎲'}
                    </div>

                    {/* Pilha de descarte */}
                    {discardPile.length > 0 && (
                        <Card card={discardPile[discardPile.length - 1]} />
                    )}
                </div>

                <div className="player-hand">
                    {playerHand.map((card) => {
                        const playable = canPlayCard(card);
                        return (
                            <div
                                key={card.id}
                                className={`card-wrapper ${playable && gameStarted && currentPlayer === 'player' ? 'playable' : ''}`}
                            >
                                {playable && gameStarted && currentPlayer === 'player' && (
                                    <div className="card-glow" />
                                )}
                                <Card
                                    card={card}
                                    small
                                    disabled={!playable}
                                    onClick={() => gameStarted && currentPlayer === 'player' && playCard(playerHand.indexOf(card))}
                                />
                            </div>
                        );
                    })}
                </div>

                <div className="message-box">
                    {message}
                </div>

                <div className="controls">
                    <button
                        onClick={startGame}
                        className="btn btn-start"
                    >
                        🎮 Novo Jogo
                    </button>
                    <button
                        onClick={rollDice}
                        disabled={rolling || diceResult || currentPlayer !== 'player' || !gameStarted}
                        className="btn btn-roll"
                    >
                        🎲 Rolar Dado
                    </button>
                    <button
                        onClick={drawCard}
                        disabled={(!diceResult && !parityRequirement) || currentPlayer !== 'player' || !gameStarted}
                        className="btn btn-draw"
                    >
                        🃏 Comprar Carta
                    </button>
                </div>
            </div>

            {/* Parity Selection Modal */}
            {showParityModal && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'rgba(0,0,0,0.7)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000
                }}>
                    <div style={{
                        background: 'black',
                        padding: '40px',
                        borderRadius: '20px',
                        textAlign: 'center',
                        boxShadow: '0 10px 40px rgba(0,0,0,0.5)',
                        border: '3px solid rgba(255,255,255,0.3)'
                    }}>
                        <h2 style={{ marginBottom: '15px', fontSize: '1.5em' }}>
                            Escolha a cor
                        </h2>
                        <div style={{ display: 'flex', gap: '20px', justifyContent: 'center' }}>
                            <button
                                onClick={() => handleColorSelection('red')}
                                className="btn"
                                style={{
                                    background: 'linear-gradient(135deg, #e74c3c, #c0392b)',
                                    padding: '20px 40px',
                                    fontSize: '1.5em',
                                    cursor: 'pointer'
                                }}
                            >
                                🔴 VERMELHO
                            </button>
                            <button
                                onClick={() => handleColorSelection('green')}
                                className="btn"
                                style={{
                                    background: 'linear-gradient(135deg, #27ae60, #229954)',
                                    padding: '20px 40px',
                                    fontSize: '1.5em',
                                    cursor: 'pointer'
                                }}
                            >
                                🟢 VERDE
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Game;
