const STARS = [
  { top: '6%', left: '8%', size: 2, delay: '0s', duration: '3.6s' },
  { top: '12%', left: '22%', size: 3, delay: '1.2s', duration: '4.4s' },
  { top: '9%', left: '41%', size: 2, delay: '0.6s', duration: '3.2s' },
  { top: '15%', left: '68%', size: 2.5, delay: '1.9s', duration: '4.8s' },
  { top: '7%', left: '86%', size: 2, delay: '0.3s', duration: '3.8s' },
  { top: '24%', left: '14%', size: 2, delay: '2.1s', duration: '4.1s' },
  { top: '28%', left: '92%', size: 3, delay: '0.9s', duration: '3.5s' },
  { top: '42%', left: '5%', size: 2, delay: '1.6s', duration: '4.6s' },
  { top: '58%', left: '95%', size: 2, delay: '0.4s', duration: '3.9s' },
  { top: '72%', left: '11%', size: 2.5, delay: '2.4s', duration: '4.2s' },
  { top: '81%', left: '83%', size: 2, delay: '1.1s', duration: '3.7s' },
  { top: '66%', left: '49%', size: 1.5, delay: '0.8s', duration: '4.9s' },
];

const EMBERS = [
  { left: '7%', size: 4, delay: '0s', duration: '9s', color: '#FF6B1A' },
  { left: '18%', size: 3, delay: '2.5s', duration: '11s', color: '#FACC15' },
  { left: '31%', size: 5, delay: '5s', duration: '10.5s', color: '#EF4444' },
  { left: '46%', size: 3, delay: '1.4s', duration: '12s', color: '#FACC15' },
  { left: '62%', size: 4, delay: '3.8s', duration: '9.8s', color: '#FF6B1A' },
  { left: '76%', size: 3, delay: '6.2s', duration: '11.4s', color: '#FB923C' },
  { left: '88%', size: 5, delay: '0.7s', duration: '10.2s', color: '#FACC15' },
  { left: '94%', size: 3, delay: '4.1s', duration: '12.6s', color: '#EF4444' },
];

export function AmbientBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Twinkling stars */}
      {STARS.map((star, idx) => (
        <span
          key={`star-${idx}`}
          className="star-twinkle absolute rounded-full bg-[#FEF08A]"
          style={{
            top: star.top,
            left: star.left,
            width: `${star.size}px`,
            height: `${star.size}px`,
            animationDelay: star.delay,
            animationDuration: star.duration,
            boxShadow: '0 0 8px rgba(254, 240, 138, 0.7)',
          }}
        />
      ))}

      {/* Rising fire embers */}
      {EMBERS.map((ember, idx) => (
        <span
          key={`ember-${idx}`}
          className="ember-particle absolute bottom-[-16px] rounded-full opacity-0"
          style={{
            left: ember.left,
            width: `${ember.size}px`,
            height: `${ember.size}px`,
            backgroundColor: ember.color,
            animationDelay: ember.delay,
            animationDuration: ember.duration,
            boxShadow: `0 0 10px ${ember.color}`,
          }}
        />
      ))}
    </div>
  );
}
