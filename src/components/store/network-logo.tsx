/**
 * Brand-accurate network logo tiles rendered as inline SVG so they scale
 * crisply at any size (kiosk cards, menus, carrier headers) inside architectural frames.
 */
export function NetworkLogo({ network, className = "" }: { network: string; className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} role="img" aria-label={`${network} logo`}>
      {network === "MTN" && (
        <>
          <rect width="100" height="100" fill="#FFCB05" />
          <ellipse cx="50" cy="50" rx="37" ry="24" fill="none" stroke="#141413" strokeWidth="5.5" />
          <text
            x="50"
            y="51"
            textAnchor="middle"
            dominantBaseline="central"
            fontFamily="Arial, Helvetica, sans-serif"
            fontWeight="900"
            fontSize="24"
            fill="#141413"
            letterSpacing="-0.5"
          >
            MTN
          </text>
        </>
      )}
      {network === "TELECEL" && (
        <>
          <rect width="100" height="100" fill="#E4002B" />
          <circle cx="50" cy="36" r="12" fill="#FFFFFF" />
          <text
            x="50"
            y="37"
            textAnchor="middle"
            dominantBaseline="central"
            fontFamily="Arial, Helvetica, sans-serif"
            fontWeight="900"
            fontSize="16"
            fill="#E4002B"
          >
            t
          </text>
          <text
            x="50"
            y="66"
            textAnchor="middle"
            dominantBaseline="central"
            fontFamily="Arial, Helvetica, sans-serif"
            fontWeight="700"
            fontSize="17"
            fill="#FFFFFF"
            letterSpacing="-0.3"
          >
            telecel
          </text>
        </>
      )}
      {network === "AIRTELTIGO" && (
        <>
          <rect width="100" height="100" fill="#FFFFFF" />
          <text
            x="50"
            y="45"
            textAnchor="middle"
            dominantBaseline="central"
            fontFamily="Arial, Helvetica, sans-serif"
            fontWeight="900"
            fontSize="34"
          >
            <tspan fill="#0033A0">a</tspan>
            <tspan fill="#E4002B">t</tspan>
          </text>
          <text
            x="50"
            y="71"
            textAnchor="middle"
            dominantBaseline="central"
            fontFamily="Arial, Helvetica, sans-serif"
            fontWeight="700"
            fontSize="11"
            fill="#0033A0"
            letterSpacing="0.3"
          >
            airteltigo
          </text>
        </>
      )}
      {network === "AIRTELTIGO_BIGTIME" && (
        <>
          <rect width="100" height="100" fill="#0088C2" />
          <text
            x="50"
            y="44"
            textAnchor="middle"
            dominantBaseline="central"
            fontFamily="Arial, Helvetica, sans-serif"
            fontWeight="900"
            fontSize="30"
          >
            <tspan fill="#FFFFFF">a</tspan>
            <tspan fill="#FFFFFF">t</tspan>
          </text>
          <text
            x="50"
            y="72"
            textAnchor="middle"
            dominantBaseline="central"
            fontFamily="Arial, Helvetica, sans-serif"
            fontWeight="900"
            fontSize="10"
            fill="#FFFFFF"
            letterSpacing="1.2"
          >
            BIG TIME
          </text>
        </>
      )}
    </svg>
  );
}
