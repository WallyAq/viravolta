import React, { useState, useEffect } from 'react';

const HAND_SIGNS = {
  0: '✊', 1: '👍', 2: '✌️', 3: '🤟', 4: '🖖', 5: '🖐️',
  6: '🤙', 7: '👉', 8: '✊', 9: '👇', 10: '👆✊',
  11: '👍👍', 12: '👍✌️', 13: '👍🤟', 14: '👍🖖',
  15: '👍🖐️', 16: '👍🤙', 17: '👍👉', 18: '👍✊',
  19: '👍👇', 20: '✌️✊'
};

const ViraVolta = () => {
  const [deck, setDeck] = useState([]);
  const [playerHand, setPlayerHand] = useState([]);
  const [opponentHand, setOpponentHand] = useState([]);
  const [discardPile, setDiscardPile] = useState([]);
  const [diceResult, setDiceResult] = useState(null);
  const [currentPlayer, setCurrentPlayer] = useState('player');
  const [message, setMessage] = useState('Clique em Novo Jogo');
  const [rolling, setRolling] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);

  const createDeck = () => {
    const newDeck = [];
    
    for (let i = 0; i <= 20; i++) {
      const color = i % 2 === 0 ? 'red' : 'green';
      const parity = i % 2 === 0 ? 'PAR' : 'ÍMPAR';
      newDeck.push({
        value: i,
        type: 'number',
        color,
        symbol: HAND_SIGNS[i] || '👋',
        label: parity
      });
      if (i <= 10) newDeck.push({
        value: i,
        type: 'number',
        color,
        symbol: HAND_SIGNS[i] || '👋',
        label: parity
      });
    }

    ['>', '<', '='].forEach(symbol => {
      for (let i = 0; i < 4; i++) {
        newDeck.push({
          value: symbol,
          type: 'symbol',
          color: i % 2 === 0 ? 'red' : 'green',
          symbol,
          label: symbol === '>' ? 'MAIOR' : symbol === '<' ? 'MENOR' : 'IGUAL'
        });
      }
    });

    ['+1', '+2', '+4'].forEach(action => {
      newDeck.push({
        value: action,
        type: 'action',
        color: 'black',
        symbol: action,
        label: 'COMPRAR'
      });
    });

    for (let i = 0; i < 3; i++) {
      newDeck.push({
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
  };

  const rollDice = () => {
    if (rolling || diceResult || currentPlayer !== 'player') return;
    
    setRolling(true);
    setTimeout(() => {
      const result = ['>', '<', '='][Math.floor(Math.random() * 3)];
      setDiceResult(result);
      setRolling(false);
      setMessage(`Dado: ${result}. Jogue uma carta ou compre.`);
    }, 500);
  };

  const canPlayCard = (card) => {
    if (!diceResult) return false;
    const topCard = discardPile[discardPile.length - 1];
    
    if (card.type === 'action' || card.type === 'reverse' || card.type === 'symbol') return true;
    
    if (card.type === 'number' && topCard.type === 'number') {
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

    if (card.type === 'action') {
      const amount = parseInt(card.value.replace('+', ''));
      const newOpponent = [...opponentHand];
      for (let i = 0; i < amount; i++) {
        if (deck.length > 0) newOpponent.push(deck.pop());
      }
      setOpponentHand(newOpponent);
      setMessage(`Oponente comprou ${amount} carta(s)!`);
    }

    setDiceResult(null);
    setCurrentPlayer('opponent');
    setTimeout(() => opponentTurn(), 1500);
  };

  const drawCard = () => {
    if (!diceResult || deck.length === 0) return;
    
    const newDeck = [...deck];
    const card = newDeck.pop();
    setPlayerHand([...playerHand, card]);
    setDeck(newDeck);
    setMessage('Você comprou uma carta');
    setDiceResult(null);
    setCurrentPlayer('opponent');
    setTimeout(() => opponentTurn(), 1500);
  };

  const opponentTurn = () => {
    if (!gameStarted) return;
    
    setMessage('Turno do oponente...');
    
    setTimeout(() => {
      const result = ['>', '<', '='][Math.floor(Math.random() * 3)];
      setDiceResult(result);
      
      setTimeout(() => {
        let played = false;
        
        for (let i = 0; i < opponentHand.length; i++) {
          const card = opponentHand[i];
          const topCard = discardPile[discardPile.length - 1];
          
          let canPlay = false;
          if (card.type === 'action' || card.type === 'reverse' || card.type === 'symbol') {
            canPlay = true;
          } else if (card.type === 'number' && topCard.type === 'number') {
            if (result === '>' && card.value > topCard.value) canPlay = true;
            if (result === '<' && card.value < topCard.value) canPlay = true;
            if (result === '=' && card.value === topCard.value) canPlay = true;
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
            
            if (card.type === 'action') {
              const amount = parseInt(card.value.replace('+', ''));
              const newPlayer = [...playerHand];
              for (let i = 0; i < amount; i++) {
                if (deck.length > 0) newPlayer.push(deck.pop());
              }
              setPlayerHand(newPlayer);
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
        setTimeout(() => setMessage('Seu turno! Role o dado.'), 1000);
      }, 1000);
    }, 1000);
  };

  const Card = ({ card, onClick, small, disabled, isBack }) => {
    const size = small ? 90 : 120;
    const height = small ? 135 : 180;
    
    if (isBack) {
      return (
        <div
          style={{
            width: `${size}px`,
            height: `${height}px`,
            borderRadius: '12px',
            background: 'linear-gradient(135deg, #1a1a1a, #000000)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            boxShadow: '0 6px 12px rgba(0,0,0,0.5)',
            border: '3px solid #2d2d2d',
            position: 'relative',
            overflow: 'hidden'
          }}
        >
          <div style={{
            position: 'absolute',
            top: '8px',
            right: '8px',
            width: '25px',
            height: '25px',
            borderRadius: '50%',
            background: '#4CAF50'
          }} />
          <div style={{
            fontSize: small ? '2em' : '2.5em',
            marginBottom: '5px'
          }}>🐊</div>
          <div style={{
            fontSize: small ? '0.6em' : '0.75em',
            fontWeight: 'bold',
            background: 'linear-gradient(45deg, #4CAF50, #FFC107)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            letterSpacing: '1px'
          }}>ViraVolta</div>
          <div style={{
            position: 'absolute',
            bottom: '5px',
            fontSize: '0.5em',
            color: '#666',
            fontStyle: 'italic'
          }}>Evely • Samily</div>
        </div>
      );
    }

    const getBackground = () => {
      if (card.color === 'red') return 'linear-gradient(145deg, #e74c3c, #c0392b)';
      if (card.color === 'green') return 'linear-gradient(145deg, #2ecc71, #27ae60)';
      return 'linear-gradient(145deg, #2c3e50, #1a252f)';
    };

    return (
      <div
        onClick={onClick}
        style={{
          width: `${size}px`,
          height: `${height}px`,
          borderRadius: '12px',
          background: getBackground(),
          color: 'white',
          cursor: disabled ? 'not-allowed' : 'pointer',
          opacity: disabled ? 0.5 : 1,
          transition: 'all 0.2s ease',
          boxShadow: disabled ? '0 4px 8px rgba(0,0,0,0.3)' : '0 6px 12px rgba(0,0,0,0.4)',
          position: 'relative',
          border: '2px solid rgba(255,255,255,0.1)',
          overflow: 'hidden',
          transform: disabled ? 'none' : 'translateY(0)',
        }}
        onMouseEnter={(e) => {
          if (!disabled) {
            e.currentTarget.style.transform = 'translateY(-8px) scale(1.05)';
            e.currentTarget.style.boxShadow = '0 12px 24px rgba(0,0,0,0.5)';
          }
        }}
        onMouseLeave={(e) => {
          if (!disabled) {
            e.currentTarget.style.transform = 'translateY(0) scale(1)';
            e.currentTarget.style.boxShadow = '0 6px 12px rgba(0,0,0,0.4)';
          }
        }}
      >
        {/* Número superior esquerdo */}
        <div style={{
          position: 'absolute',
          top: '8px',
          left: '8px',
          fontSize: small ? '1.2em' : '1.5em',
          fontWeight: 'bold',
          textShadow: '2px 2px 4px rgba(0,0,0,0.3)'
        }}>
          {card.value}
        </div>

        {/* Número inferior direito (invertido) */}
        <div style={{
          position: 'absolute',
          bottom: '8px',
          right: '8px',
          fontSize: small ? '1.2em' : '1.5em',
          fontWeight: 'bold',
          transform: 'rotate(180deg)',
          textShadow: '2px 2px 4px rgba(0,0,0,0.3)'
        }}>
          {card.value}
        </div>

        {/* Centro da carta */}
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          textAlign: 'center',
          width: '100%'
        }}>
          {/* Círculo branco de fundo */}
          <div style={{
            width: small ? '60px' : '75px',
            height: small ? '60px' : '75px',
            borderRadius: '50%',
            background: 'white',
            margin: '0 auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.2)',
            position: 'relative'
          }}>
            {/* Símbolo/Mão */}
            <div style={{
              fontSize: small ? '1.8em' : '2.2em',
              filter: 'grayscale(0.2)'
            }}>
              {card.symbol}
            </div>

            {/* Jacaré para cartas especiais */}
            {(card.type === 'symbol' || card.type === 'action') && (
              <div style={{
                position: 'absolute',
                bottom: '-10px',
                left: '-15px',
                fontSize: small ? '1.2em' : '1.5em',
                transform: card.type === 'symbol' && card.value === '<' ? 'scaleX(-1)' : 'none'
              }}>
                🐊
              </div>
            )}
          </div>

          {/* Círculos concêntricos para cartas de ação */}
          {card.type === 'action' && (
            <>
              <div style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: small ? '70px' : '85px',
                height: small ? '70px' : '85px',
                borderRadius: '50%',
                border: '3px solid #4CAF50',
                pointerEvents: 'none'
              }} />
              <div style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: small ? '78px' : '93px',
                height: small ? '78px' : '93px',
                borderRadius: '50%',
                border: '3px solid #e74c3c',
                pointerEvents: 'none'
              }} />
            </>
          )}
        </div>

        {/* Label inferior */}
        <div style={{
          position: 'absolute',
          bottom: '8px',
          left: '50%',
          transform: 'translateX(-50%)',
          fontSize: small ? '0.5em' : '0.65em',
          fontWeight: 'bold',
          textTransform: 'uppercase',
          letterSpacing: '0.5px',
          opacity: 0.9,
          textShadow: '1px 1px 2px rgba(0,0,0,0.3)',
          whiteSpace: 'nowrap'
        }}>
          {card.label}
        </div>

        {/* Marca d'água "Evely • Samily" */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: small ? '0.35em' : '0.45em',
          color: 'rgba(255,255,255,0.1)',
          fontStyle: 'italic',
          transform: 'rotate(-45deg)',
          pointerEvents: 'none',
          fontWeight: 'bold'
        }}>
          Evely • Letícia • Samily
        </div>
      </div>
    );
  };

  return (
    <div style={{
      fontFamily: 'Comic Sans MS, cursive',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      minHeight: '100vh',
      padding: '20px',
      color: 'white'
    }}>
      <h1 style={{
        textAlign: 'center',
        fontSize: '3.5em',
        background: 'linear-gradient(45deg, #2ecc71, #f1c40f, #e74c3c)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        marginBottom: '10px',
        textShadow: '2px 2px 4px rgba(0,0,0,0.1)',
        fontWeight: 'bold',
        letterSpacing: '2px'
      }}>
        🐊 ViraVolta 🐊
      </h1>
      
      <p style={{
        textAlign: 'center',
        fontSize: '0.9em',
        marginBottom: '20px',
        opacity: 0.9,
        fontStyle: 'italic'
      }}>
        Jogo inclusivo com LIBRAS • Matemática I
      </p>

      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        background: 'rgba(255,255,255,0.1)',
        backdropFilter: 'blur(10px)',
        borderRadius: '20px',
        padding: '30px'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', gap: '20px' }}>
          <div style={{ background: 'rgba(255,255,255,0.2)', padding: '15px', borderRadius: '10px', flex: 1, textAlign: 'center', backdropFilter: 'blur(5px)' }}>
            <h3 style={{ margin: '0 0 8px 0', fontSize: '0.9em', opacity: 0.8 }}>Monte</h3>
            <div style={{ fontSize: '2em', fontWeight: 'bold' }}>{deck.length}</div>
          </div>
          
          {/* Jacaré Zezé */}
          <div style={{
            background: 'rgba(255,255,255,0.15)',
            padding: '10px',
            borderRadius: '50%',
            width: '80px',
            height: '80px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '3em',
            boxShadow: '0 4px 8px rgba(0,0,0,0.2)',
            border: '3px solid rgba(255,255,255,0.3)',
            animation: 'float 3s ease-in-out infinite'
          }}>
            🐊
          </div>
          
          <div style={{ background: 'rgba(255,255,255,0.2)', padding: '15px', borderRadius: '10px', flex: 1, textAlign: 'center', backdropFilter: 'blur(5px)' }}>
            <h3 style={{ margin: '0 0 8px 0', fontSize: '0.9em', opacity: 0.8 }}>Turno</h3>
            <div style={{ fontSize: '1.2em', fontWeight: 'bold' }}>
              {currentPlayer === 'player' ? '👤 Você' : '🤖 CPU'}
            </div>
          </div>
          
          <div style={{ background: 'rgba(255,255,255,0.2)', padding: '15px', borderRadius: '10px', flex: 1, textAlign: 'center', backdropFilter: 'blur(5px)' }}>
            <h3 style={{ margin: '0 0 8px 0', fontSize: '0.9em', opacity: 0.8 }}>Regra Atual</h3>
            <div style={{ fontSize: '1.5em', fontWeight: 'bold' }}>
              {diceResult ? (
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

        <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginBottom: '20px' }}>
          {opponentHand.map((_, i) => (
            <Card key={i} card={{}} small isBack />
          ))}
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '30px', margin: '30px 0', minHeight: '200px' }}>
          {/* Monte de cartas */}
          <Card card={{}} isBack />

          {/* Dado */}
          <div
            onClick={rollDice}
            style={{
              width: '110px',
              height: '110px',
              background: 'linear-gradient(145deg, #ffffff, #e0e0e0)',
              borderRadius: '20px',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              fontSize: '3.5em',
              color: '#333',
              cursor: rolling || diceResult || currentPlayer !== 'player' ? 'not-allowed' : 'pointer',
              transition: 'all 0.3s ease',
              boxShadow: rolling ? '0 8px 16px rgba(0,0,0,0.3)' : '0 10px 20px rgba(0,0,0,0.25)',
              animation: rolling ? 'spin 0.5s ease-in-out' : 'none',
              border: '4px solid #ddd',
              position: 'relative',
              transform: rolling || diceResult || currentPlayer !== 'player' ? 'none' : 'scale(1)'
            }}
            onMouseEnter={(e) => {
              if (!rolling && !diceResult && currentPlayer === 'player') {
                e.currentTarget.style.transform = 'scale(1.1)';
                e.currentTarget.style.boxShadow = '0 12px 24px rgba(0,0,0,0.3)';
              }
            }}
            onMouseLeave={(e) => {
              if (!rolling && !diceResult && currentPlayer === 'player') {
                e.currentTarget.style.transform = 'scale(1)';
                e.currentTarget.style.boxShadow = '0 10px 20px rgba(0,0,0,0.25)';
              }
            }}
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
            
            {/* Pontos do dado decorativos */}
            {!diceResult && !rolling && (
              <>
                <div style={{
                  position: 'absolute',
                  width: '12px',
                  height: '12px',
                  borderRadius: '50%',
                  background: '#333',
                  top: '15px',
                  left: '15px'
                }} />
                <div style={{
                  position: 'absolute',
                  width: '12px',
                  height: '12px',
                  borderRadius: '50%',
                  background: '#333',
                  bottom: '15px',
                  right: '15px'
                }} />
              </>
            )}
          </div>

          {/* Pilha de descarte */}
          {discardPile.length > 0 && (
            <Card card={discardPile[discardPile.length - 1]} />
          )}
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', flexWrap: 'wrap', marginTop: '30px', minHeight: '150px' }}>
          {playerHand.map((card, i) => {
            const playable = canPlayCard(card);
            return (
              <div
                key={i}
                style={{
                  position: 'relative',
                  animation: playable && gameStarted && currentPlayer === 'player' ? 'pulse 1.5s ease-in-out infinite' : 'none'
                }}
              >
                {playable && gameStarted && currentPlayer === 'player' && (
                  <div style={{
                    position: 'absolute',
                    top: '-5px',
                    left: '-5px',
                    right: '-5px',
                    bottom: '-5px',
                    borderRadius: '15px',
                    border: '3px solid #FFD700',
                    boxShadow: '0 0 20px rgba(255, 215, 0, 0.6)',
                    pointerEvents: 'none',
                    zIndex: 0
                  }} />
                )}
                <Card
                  card={card}
                  small
                  disabled={!playable}
                  onClick={() => gameStarted && currentPlayer === 'player' && playCard(i)}
                />
              </div>
            );
          })}
        </div>

        <div style={{
          background: 'linear-gradient(135deg, rgba(255,255,255,0.95), rgba(240,240,240,0.95))',
          color: '#333',
          padding: '20px',
          borderRadius: '15px',
          textAlign: 'center',
          marginTop: '20px',
          fontSize: '1.2em',
          fontWeight: '600',
          minHeight: '60px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          border: '2px solid rgba(255,255,255,0.5)'
        }}>
          {message}
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '15px', marginTop: '25px', flexWrap: 'wrap' }}>
          <button
            onClick={startGame}
            style={{
              background: 'linear-gradient(135deg, #27ae60, #229954)',
              color: 'white',
              border: 'none',
              padding: '14px 35px',
              fontSize: '1.1em',
              borderRadius: '30px',
              cursor: 'pointer',
              fontWeight: 'bold',
              boxShadow: '0 4px 12px rgba(39, 174, 96, 0.4)',
              transition: 'all 0.3s ease',
              textTransform: 'uppercase',
              letterSpacing: '1px'
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-2px)';
              e.target.style.boxShadow = '0 6px 16px rgba(39, 174, 96, 0.5)';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 4px 12px rgba(39, 174, 96, 0.4)';
            }}
          >
            🎮 Novo Jogo
          </button>
          <button
            onClick={rollDice}
            disabled={rolling || diceResult || currentPlayer !== 'player' || !gameStarted}
            style={{
              background: rolling || diceResult || currentPlayer !== 'player' || !gameStarted 
                ? 'linear-gradient(135deg, #95a5a6, #7f8c8d)' 
                : 'linear-gradient(135deg, #3498db, #2980b9)',
              color: 'white',
              border: 'none',
              padding: '14px 35px',
              fontSize: '1.1em',
              borderRadius: '30px',
              cursor: rolling || diceResult || currentPlayer !== 'player' || !gameStarted ? 'not-allowed' : 'pointer',
              fontWeight: 'bold',
              boxShadow: rolling || diceResult || currentPlayer !== 'player' || !gameStarted 
                ? '0 2px 6px rgba(0,0,0,0.2)' 
                : '0 4px 12px rgba(52, 152, 219, 0.4)',
              transition: 'all 0.3s ease',
              textTransform: 'uppercase',
              letterSpacing: '1px'
            }}
            onMouseEnter={(e) => {
              if (!rolling && !diceResult && currentPlayer === 'player' && gameStarted) {
                e.target.style.transform = 'translateY(-2px)';
                e.target.style.boxShadow = '0 6px 16px rgba(52, 152, 219, 0.5)';
              }
            }}
            onMouseLeave={(e) => {
              if (!rolling && !diceResult && currentPlayer === 'player' && gameStarted) {
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = '0 4px 12px rgba(52, 152, 219, 0.4)';
              }
            }}
          >
            🎲 Rolar Dado
          </button>
          <button
            onClick={drawCard}
            disabled={!diceResult || currentPlayer !== 'player' || !gameStarted}
            style={{
              background: !diceResult || currentPlayer !== 'player' || !gameStarted 
                ? 'linear-gradient(135deg, #95a5a6, #7f8c8d)' 
                : 'linear-gradient(135deg, #e67e22, #d35400)',
              color: 'white',
              border: 'none',
              padding: '14px 35px',
              fontSize: '1.1em',
              borderRadius: '30px',
              cursor: !diceResult || currentPlayer !== 'player' || !gameStarted ? 'not-allowed' : 'pointer',
              fontWeight: 'bold',
              boxShadow: !diceResult || currentPlayer !== 'player' || !gameStarted 
                ? '0 2px 6px rgba(0,0,0,0.2)' 
                : '0 4px 12px rgba(230, 126, 34, 0.4)',
              transition: 'all 0.3s ease',
              textTransform: 'uppercase',
              letterSpacing: '1px'
            }}
            onMouseEnter={(e) => {
              if (diceResult && currentPlayer === 'player' && gameStarted) {
                e.target.style.transform = 'translateY(-2px)';
                e.target.style.boxShadow = '0 6px 16px rgba(230, 126, 34, 0.5)';
              }
            }}
            onMouseLeave={(e) => {
              if (diceResult && currentPlayer === 'player' && gameStarted) {
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = '0 4px 12px rgba(230, 126, 34, 0.4)';
              }
            }}
          >
            🃏 Comprar Carta
          </button>
        </div>
      </div>

      <style>{`
        @keyframes spin {
          0%, 100% { transform: rotate(0deg); }
          25% { transform: rotate(90deg); }
          50% { transform: rotate(180deg); }
          75% { transform: rotate(270deg); }
        }
        
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
      `}</style>

      <footer style={{
        textAlign: 'center',
        marginTop: '30px',
        padding: '20px',
        color: 'rgba(255,255,255,0.8)',
        fontSize: '0.85em',
        maxWidth: '1200px',
        margin: '30px auto 0'
      }}>
        <div style={{ marginBottom: '10px' }}>
          <strong>Criado por:</strong> Evely Nascimento • Letícia Soares • Samily Vandecir
        </div>
        <div style={{ marginBottom: '10px' }}>
          <strong>Orientador:</strong> Prof. Dr. Leonardo Alves Ferreira
        </div>
        <div style={{ fontSize: '0.9em', opacity: 0.7 }}>
          Universidade Estadual do Ceará (UECE) • Curso de Pedagogia • 2025
        </div>
      </footer>
    </div>
  );
};

export default ViraVolta;