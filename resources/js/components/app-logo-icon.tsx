import type { SVGAttributes } from 'react';

export default function AppLogoIcon(props: SVGAttributes<SVGElement>) {
    return (
        <svg
            {...props}
            viewBox="0 0 56 56"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <g transform="translate(2, 4)">
                <path
                    d="M4 4H26L33 11L25 19H14V24H29L22 31H8C5.8 31 4 29.2 4 27V4Z"
                    fill="currentColor"
                />
                <path d="M24 24L44 4H52V12L32 32H24V24Z" fill="#D97706" />
                <path
                    d="M4 38H38V31L46 23L52 29V42C52 44.2 50.2 46 48 46H4V38Z"
                    fill="currentColor"
                />
            </g>
        </svg>
    );
}
