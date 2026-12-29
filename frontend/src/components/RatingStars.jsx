import React, { useState } from 'react';

// A small interactive 1-5 star picker used on the catalog page
// to submit a rating for a cake via the Rating Microservice.
export default function RatingStars({ onSubmit }) {
  const [hovered, setHovered] = useState(0);
  const [selected, setSelected] = useState(0);

  const handleClick = (value) => {
    setSelected(value);
    onSubmit(value);
  };

  return (
    <div className="rating-stars">
      {[1, 2, 3, 4, 5].map((value) => (
        <span
          key={value}
          onMouseEnter={() => setHovered(value)}
          onMouseLeave={() => setHovered(0)}
          onClick={() => handleClick(value)}
        >
          {(hovered || selected) >= value ? '★' : '☆'}
        </span>
      ))}
    </div>
  );
}
