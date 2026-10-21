export function LearningArt({ className = '' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 360 310" fill="none" aria-hidden="true">
      <circle cx="192" cy="156" r="119" fill="#E4E9D1" />
      <circle cx="192" cy="156" r="96" stroke="#C5D1AF" strokeDasharray="3 8" />
      <ellipse cx="187" cy="275" rx="128" ry="13" fill="#D4DCC2" />
      <g transform="rotate(-9 146 180)">
        <rect x="61" y="131" width="172" height="120" rx="9" fill="#B6C9A0" />
        <path d="M71 131h152v108H71z" fill="#F9F4E8" />
        <path d="M78 143h133m-133 9h124m-124 9h128" stroke="#D7DDCB" strokeWidth="2" />
        <rect x="56" y="169" width="184" height="82" rx="8" fill="#477561" />
        <path d="M143 170v81" stroke="#2E5B49" strokeWidth="2" />
        <path d="M75 194h47m-47 9h33" stroke="#A1BE9B" strokeWidth="3" strokeLinecap="round" />
        <path d="m189 194 4 10 11 1-9 7 3 11-9-6-9 6 3-11-9-7 11-1Z" fill="#E8BF75" />
      </g>
      <g transform="rotate(12 244 168)">
        <rect x="200" y="97" width="93" height="151" rx="14" fill="#F5BA80" />
        <rect
          x="206"
          y="94"
          width="87"
          height="148"
          rx="12"
          fill="#F7D7B1"
          stroke="#DFAC77"
          strokeWidth="1.5"
        />
        <rect x="217" y="111" width="65" height="31" rx="5" fill="#466A56" />
        <text x="272" y="133" textAnchor="end" fontFamily="monospace" fontSize="20" fill="#EDF0D3">
          10
        </text>
        {[0, 1, 2].map((row) =>
          [0, 1, 2].map((col) => (
            <rect
              key={`${row}-${col}`}
              x={218 + col * 23}
              y={156 + row * 24}
              width="16"
              height="16"
              rx="4"
              fill={col === 2 ? '#D88F55' : '#FFF5E5'}
            />
          )),
        )}
      </g>
      <g transform="rotate(12 112 81)">
        <rect x="70" y="48" width="89" height="59" rx="9" fill="#FFFBF1" stroke="#DADCC6" />
        <text
          x="114"
          y="85"
          textAnchor="middle"
          fill="#3B6753"
          fontFamily="Georgia,serif"
          fontSize="27"
        >
          2 + 2
        </text>
      </g>
      <g>
        <circle cx="272" cy="61" r="24" fill="#EFC77C" />
        <circle cx="272" cy="61" r="17" stroke="#D2A65B" />
        <path
          d="m263 61 6 6 11-12"
          stroke="#8C682C"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <path
        d="m40 125 3 8 8 3-8 3-3 8-3-8-8-3 8-3Zm272 64 4 10 10 4-10 4-4 10-4-10-10-4 10-4Z"
        fill="#BD9654"
      />
      <circle cx="62" cy="225" r="4" fill="#C8A878" />
      <circle cx="183" cy="38" r="3" fill="#8FA980" />
      <path d="m317 99 4 4m-4 0 4-4" stroke="#8FA980" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
