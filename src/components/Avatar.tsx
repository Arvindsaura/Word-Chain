import React from 'react';

interface AvatarProps {
  src: string;
  size?: number;
  isActive?: boolean;
  isEliminated?: boolean;
  className?: string;
}

const Avatar: React.FC<AvatarProps> = ({
  src,
  size = 48,
  isActive,
  isEliminated,
  className = ''
}) => {
  return (
    <div
      className={`
        relative inline-block flex-shrink-0
        ${isEliminated ? 'grayscale' : ''}
        ${className}
      `}
      style={{ width: size, height: size }}
    >
      <img
        src={src}
        alt="Avatar"
        className={`
          w-full h-full rounded-full object-cover
          border-2 ${isActive ? 'border-white' : 'border-white/30'}
        `}
      />
      {isActive && !isEliminated && (
        <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-cardGreen rounded-full border-2 border-black" />
      )}
    </div>
  );
};

export default Avatar;
