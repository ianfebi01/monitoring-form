import { ImageResponse } from 'next/og';

export const runtime = 'edge';

export const size = {
  width  : 32,
  height : 32,
};
export const contentType = 'image/png';

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          background     : 'transparent',
          width          : '100%',
          height         : '100%',
          display        : 'flex',
          alignItems     : 'center',
          justifyContent : 'center',
        }}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="#2196F3"
          stroke="#2196F3"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
        </svg>
      </div>
    ),
    {
      ...size,
    }
  );
}
