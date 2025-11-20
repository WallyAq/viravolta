import React from 'react';
import '../styles/Card.css';

const Card = ({ card = {}, onClick, small, disabled, isBack }) => {
  const size = small ? 90 : 120;
  const height = small ? 135 : 180;

  if (isBack) {
    return (
      <div
        className="card-container back"
        style={{
          width: `${size}px`,
          height: `${height}px`,
        }}
      >
        <div className="card-indicator" />
        <div className={`card-back-icon ${small ? 'small' : ''}`}>🐊</div>
        <div
          className="card-title"
          style={{
            fontSize: small ? '0.6em' : '0.75em',
          }}
        >
          ViraVolta
        </div>
        <div className="card-footer">Evely • Samily</div>
      </div>
    );
  }

  const getBackground = () => {
    if (card?.color === 'red') return 'linear-gradient(145deg, #e74c3c, #c0392b)';
    if (card?.color === 'green') return 'linear-gradient(145deg, #2ecc71, #27ae60)';
    return 'linear-gradient(145deg, #2c3e50, #1a252f)';
  };

  return (
    <div
      onClick={!disabled ? onClick : undefined}
      className={`card-container ${disabled ? 'disabled' : ''}`}
      style={{
        width: `${size}px`,
        height: `${height}px`,
        background: getBackground(),
        color: 'white',
      }}
    >
      {/* Número superior esquerdo */}
      <div
        className="card-value-top"
        style={{ fontSize: small ? '1.2em' : '1.5em' }}
      >
        {card.value}
      </div>

      {/* Número inferior direito (invertido) */}
      <div
        className="card-value-bottom"
        style={{ fontSize: small ? '1.2em' : '1.5em' }}
      >
        {card.value}
      </div>

      {/* Centro da carta */}
      <div className="card-center">
        {/* Círculo branco de fundo */}
        <div
          className="card-center-circle"
          style={{
            width: small ? '60px' : '75px',
            height: small ? '60px' : '75px',
          }}
        >
          {/* Símbolo/Mão */}
          <div
            className="card-symbol"
            style={{ fontSize: small ? '1.8em' : '2.2em' }}
          >
            {card.symbol}
          </div>

          {/* Jacaré para cartas especiais */}
          {(card.type === 'symbol' || card.type === 'action') && (
            <div
              className="card-gator"
              style={{
                fontSize: small ? '1.2em' : '1.5em',
                transform: card.type === 'symbol' && card.value === '<' ? 'scaleX(-1)' : 'none'
              }}
            >
              🐊
            </div>
          )}
        </div>

        {/* Círculos concêntricos para cartas de ação */}
        {card.type === 'action' && (
          <>
            <div
              className="card-ring inner"
              style={{
                width: small ? '70px' : '85px',
                height: small ? '70px' : '85px',
              }}
            />
            <div
              className="card-ring outer"
              style={{
                width: small ? '78px' : '93px',
                height: small ? '78px' : '93px',
              }}
            />
          </>
        )}
      </div>

      {/* Label inferior */}
      <div
        className="card-label"
        style={{ fontSize: small ? '0.5em' : '0.65em' }}
      >
        {card.label}
      </div>

      {/* Marca d'água "Evely • Samily" */}
      <div
        className="card-watermark"
        style={{ fontSize: small ? '0.35em' : '0.45em' }}
      >
        Evely • Letícia • Samily
      </div>
    </div>
  );
};

export default Card;
