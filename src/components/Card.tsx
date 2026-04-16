import React from 'react';

interface CardProps {
  type?: 'hero' | 'action' | 'player' | 'minimal';
  color?: 'blue' | 'purple' | 'green' | 'red' | 'beige' | 'dark' | 'black';
  label?: string;
  title: string;
  description?: string;
  avatar?: string;
  onClick?: () => void;
  className?: string;
  children?: React.ReactNode;
}

const Card: React.FC<CardProps> = ({
  type = 'minimal',
  color = 'dark',
  label,
  title,
  description,
  avatar,
  onClick,
  className = '',
  children
}) => {
  const getBG = () => {
    switch (color) {
      case 'blue': return 'bg-card-blue';
      case 'purple': return 'bg-card-purple';
      case 'green': return 'bg-card-green';
      case 'red': return 'bg-card-red';
      case 'beige': return 'bg-card-beige';
      case 'black': return 'bg-card-black';
      default: return 'bg-card-dark';
    }
  };

  const getHeight = () => {
    switch (type) {
      case 'hero': return 'min-h-[140px]';
      case 'action': return 'min-h-[80px]';
      case 'player': return 'min-h-[72px]';
      default: return 'min-h-[60px]';
    }
  };

  const getAvatarSize = () => {
    switch (type) {
      case 'hero': return 80;
      case 'action': return 64;
      default: return 48;
    }
  };

  return (
    <div
      onClick={onClick}
      className={`
        nft-card ${getBG()} ${getHeight()} 
        flex items-center justify-between p-5 
        ${onClick ? 'cursor-pointer' : ''}
        ${className}
      `}
    >
      <div className="flex-1 flex flex-col justify-center">
        {label && <span className="card-label">{label}</span>}
        <h3 className={`card-title ${type === 'hero' ? 'text-2xl font-bold' : ''}`}>
          {title}
        </h3>
        {description && <p className="card-desc">{description}</p>}
        {children}
      </div>

      {avatar && (
        <div className="ml-4 flex-shrink-0">
          <img
            src={avatar}
            alt={title}
            width={getAvatarSize()}
            height={getAvatarSize()}
            className="rounded-full border-2 border-white/30 object-cover"
            style={{ width: getAvatarSize(), height: getAvatarSize() }}
          />
        </div>
      )}
    </div>
  );
};

export default Card;
