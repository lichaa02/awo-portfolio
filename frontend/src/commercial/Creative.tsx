import { useId } from "react";
import {
  CalendarDays,
  Files,
  Mail,
  PenLine,
  SwatchBook,
  Tag,
} from "lucide-react";
import "./creative.css";

type SceneProps = { es: boolean };

// A pair of coordinated social assets from the same fictional home collection.
function Lounge() {
  const id = useId();
  return (
    <svg
      className="cr-art"
      viewBox="0 0 300 188"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id={id + "wall"} x2="1" y2="1">
          <stop stopColor="#f8dcac" />
          <stop offset="1" stopColor="#d38962" />
        </linearGradient>
        <linearGradient id={id + "seat"} x1=".3" x2=".8" y2="1">
          <stop stopColor="#ffad67" />
          <stop offset=".66" stopColor="#d66132" />
          <stop offset="1" stopColor="#943220" />
        </linearGradient>
        <linearGradient id={id + "pillow"} x2=".9" y2=".6">
          <stop stopColor="#fff5d5" />
          <stop offset="1" stopColor="#dca675" />
        </linearGradient>
        <linearGradient id={id + "pot"}>
          <stop stopColor="#fce2ba" />
          <stop offset="1" stopColor="#b67b50" />
        </linearGradient>
      </defs>
      <rect width="300" height="188" fill={`url(#${id}wall)`} />
      <path d="M43 146V81a74 74 0 0 1 148 0v65" fill="#ffedcd" />
      <path
        d="M51 146V81a74 74 0 0 1 83-73.4A74 74 0 0 0 43 81v65"
        fill="#e6ba84"
      />
      <path fill="#ecc293" d="M0 145h300v43H0z" />
      <path
        fill="#fffae4"
        opacity=".46"
        d="M19 145 169 0h55L74 145l-40 43H0v-23zm70 0L239 0h8L97 145l-40 43h-8z"
      />
      <path d="M154 145h146v43h-95z" fill="#e1ac78" />
      <g className="cr-still">
        <ellipse
          cx="160"
          cy="157"
          rx="97"
          ry="11"
          fill="#894023"
          opacity=".23"
        />
        <ellipse cx="235" cy="149" rx="25" ry="4" fill="#925c3b" opacity=".4" />
        <g stroke="#524325" fill="none" strokeWidth="2">
          <path d="M236 128Q212 51 194 36M236 128Q237 67 261 42M236 126Q249 93 269 80M236 120Q235 49 229 24" />
        </g>
        <path
          fill="#565d35"
          d="M207 55q-32-9-33-32 25-2 33 32M232 47q-24-22-4-40 12 16 4 40M245 77q-2-29 26-46 1 31-26 46M244 110q10-35 40-35-12 24-40 35M230 102q-22-4-31-27 28 1 31 27"
        />
        <path
          fill="#808449"
          d="M233 72q-19-6-22-27 20 6 22 27M244 80q11-12 32-13-11 16-32 13M246 42q3-26 20-25-2 16-20 25"
        />
        <path d="M217 112h38l-4 32q-12 9-30 0Z" fill={`url(#${id}pot)`} />
        <ellipse cx="236" cy="112" rx="19" ry="4" fill="#aa7046" />
        <path
          fill="#612b1a"
          d="m80 124 11 2-4 32h-7zm40 7 10 3-1 28h-6zm67-7 10-5 3 32h-7zm-79-10h6l-3 34h-6Z"
        />
        <path
          d="M98 110 89 78Q81 44 105 37l45-6q31-3 41 24l10 46-27 26Z"
          fill={`url(#${id}seat)`}
        />
        <path
          d="M93 89Q79 53 99 43l42-5q26-3 33 23l8 40-72 11Z"
          fill="#ea7540"
        />
        <path
          d="M96 47q4-5 16-6l29-3q23-2 31 19"
          stroke="#ffb36c"
          strokeWidth="2"
          fill="none"
        />
        <path d="M76 105q7-12 33-10l64-7 15 23-58 18Z" fill="#a63b20" />
        <path
          d="M75 108q-1-8 15-8l62-4q14 1 19 9l-6 22-74 8q-20-1-16-27"
          fill="#dc5c2a"
        />
        <path
          d="M77 109q1-8 15-9l60-4q15 1 18 8l-45 16q-16 0-48-11"
          fill="#ff9a55"
        />
        <path
          d="M69 101q-4-18 9-21l24-4q14-1 15 13l-1 10-32 9Z"
          fill={`url(#${id}seat)`}
        />
        <path d="M69 96q-1-13 11-14t13 14l1 34q-22 0-23-9Z" fill="#d45c2c" />
        <path d="m114 61 37 1 3 36-40 5-5-29Z" fill="#89391e" opacity=".45" />
        <path
          fill={`url(#${id}pillow)`}
          d="m106 62 15 3 22-8 9 25 5 11-32 8-10-2-3-17Z"
        />
        <path
          d="m121 65 9 33m3-37 9 35"
          fill="none"
          stroke="#cd875a"
          strokeWidth="2"
        />
        <path d="m91 119 32 3 17-4-2 20q-28 2-47-3Z" fill="#b04020" />
        <path
          d="M126 100q0-14 15-16l45-11q16-3 18 11l2 31q0 12-13 16l-47 9q-16 4-18-11Z"
          fill={`url(#${id}seat)`}
        />
        <path
          d="M128 100q-1-11 11-14t14 12l2 30q-1 11-11 12-15 2-16-13Z"
          fill="#ea7137"
        />
        <path
          d="M128 101q-2-12 11-15t14 14"
          fill="none"
          stroke="#ffb267"
          strokeWidth="2.5"
        />
      </g>
    </svg>
  );
}

function StillLife() {
  const id = useId();
  return (
    <svg
      className="cr-art"
      viewBox="0 0 300 188"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id={id + "wall"} x2=".8" y2=".9">
          <stop stopColor="#e1dcff" />
          <stop offset="1" stopColor="#a59ad2" />
        </linearGradient>
        <linearGradient id={id + "base"}>
          <stop stopColor="#763a2a" />
          <stop offset=".4" stopColor="#be6840" />
          <stop offset="1" stopColor="#642d24" />
        </linearGradient>
        <linearGradient id={id + "vase"}>
          <stop stopColor="#575941" />
          <stop offset=".42" stopColor="#a8b781" />
          <stop offset="1" stopColor="#556544" />
        </linearGradient>
        <radialGradient id={id + "light"} cx=".4" cy=".34" r=".7">
          <stop stopColor="#fffde9" />
          <stop offset=".65" stopColor="#fff4c8" />
          <stop offset="1" stopColor="#eeb474" />
        </radialGradient>
      </defs>
      <rect width="300" height="188" fill={`url(#${id}wall)`} />
      <path d="M64 144V80a84 84 0 0 1 168 0v64" fill="#f3e8dc" />
      <path d="M64 144V80A84 84 0 0 1 150 0Q74 6 74 80v64" fill="#d2b7b2" />
      <path d="M300 41 100 144h200" fill="#635183" opacity=".16" />
      <path fill="#bcb0df" d="M0 144h300v44H0z" />
      <path fill="#d4cbed" d="M64 144h158l61 44H14Z" />
      <g className="cr-still">
        <ellipse
          cx="137"
          cy="163"
          rx="83"
          ry="9"
          fill="#5d3f65"
          opacity=".25"
        />
        <path d="M112 97h75v57q-37 19-75 1Z" fill={`url(#${id}base)`} />
        {Array.from({ length: 12 }, (_, i) => (
          <path
            key={i}
            d={`M${116 + i * 6} 113v${42 + 7 * Math.sin((i / 11) * Math.PI)}`}
            stroke="#341518"
            strokeWidth="2"
            opacity=".42"
          />
        ))}
        <path d="M56 96h186v9c0 24-186 24-186 0Z" fill="#7c3c26" />
        <ellipse cx="149" cy="96" rx="93" ry="18" fill="#ce7949" />
        <ellipse cx="149" cy="94" rx="92" ry="17" fill="#e9a36e" />
        <ellipse cx="155" cy="95" rx="70" ry="8" fill="#85411b" opacity=".42" />
        <path d="m88 98 53-2 2 8-54 3Z" fill="#673551" />
        <path d="m91 100 48-2 .5 4-48 3Z" fill="#ffe7cd" />
        <path d="m95 92 50 2v6l-50-2Z" fill="#7c8352" />
        <path d="m97 93 47 2v3l-47-2Z" fill="#fff4d6" />
        <path
          d="M114 64Q126 22 94 12m21 50q5-22 35-33m-36 36Q98 33 81 41"
          stroke="#505a30"
          strokeWidth="1.6"
          fill="none"
        />
        <path
          fill="#657143"
          d="M105 19Q88 26 79 10q17-2 26 9m13 21q-5-18 13-28-2 21-13 28m7 6q15-13 33-3-22 10-33 3M99 46Q81 57 71 39q21-6 28 7"
        />
        <circle cx="149" cy="28" r="8" fill="#d35c25" />
        <circle cx="139" cy="31" r="6" fill="#ff904c" />
        <path
          fill={`url(#${id}vase)`}
          d="M104 52h21v10q-1 3 7 8 14 10-3 23-14 4-29-1-14-13 0-24 5-3 4-8Z"
        />
        <path fill="#ea8053" d="M179 61h18l9 31q-14 9-36 0Z" />
        <path fill="#9e351f" d="M190 64h7l9 28q-5 4-13 4Z" />
        <circle cx="188" cy="46" r="24" fill={`url(#${id}light)`} />
        <path d="M147 82q34-2 33 10l-6 9q-11 5-23 0Z" fill="#fff1d3" />
        <ellipse cx="163" cy="84" rx="17" ry="4.5" fill="#e5bc91" />
        <path
          d="M178 87q14-1 4 9h-6"
          stroke="#fff1d3"
          strokeWidth="3"
          fill="none"
        />
      </g>
    </svg>
  );
}

export function Marketing({ es }: SceneProps) {
  return (
    <div className="cr-scene">
      <div className="cr-campaign">
        <div className="cr-heading">
          <strong>
            <CalendarDays size={18} />
            {es ? "Calendario" : "Calendar"}
          </strong>
          <div className="cr-sources">
            <span>
              <SwatchBook size={14} />
              {es ? "Marca" : "Brand"}
            </span>
            <span>
              <Tag size={14} />
              {es ? "Ofertas" : "Offers"}
            </span>
          </div>
        </div>
        <div className="cr-line">
          <i />
        </div>
        <div className="cr-posts">
          <div className="cr-post">
            <Lounge />
            <small>{es ? "Lunes" : "Monday"}</small>
            <b>{es ? "Nueva colección" : "Collection launch"}</b>
          </div>
          <div className="cr-post">
            <StillLife />
            <small>{es ? "Miércoles" : "Wednesday"}</small>
            <b>{es ? "Selección de productos" : "Product highlights"}</b>
          </div>
        </div>
        <div className="cr-email">
          <span>
            <Mail size={20} />
          </span>
          <div>
            <small>{es ? "Viernes · Correo" : "Friday · Email"}</small>
            <b>
              {es
                ? "Últimos días de la colección de temporada"
                : "Last days of the seasonal collection."}
            </b>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Sales({ es }: SceneProps) {
  const queue = es
    ? [
        ["N", "Cuenta Norte", "Propuesta pendiente"],
        ["C", "Cuenta Centro", "Retomar contacto"],
        ["S", "Cuenta Sur", "Confirmar reunión"],
      ]
    : [
        ["N", "North Account", "Proposal pending"],
        ["C", "Central Account", "Follow up"],
        ["S", "South Account", "Confirm meeting"],
      ];
  return (
    <div className="cr-scene">
      <div className="cr-sales">
        <div className="cr-heading">
          <strong>
            <Files size={18} />
            {es ? "12 oportunidades" : "12 opportunities"}
          </strong>
          <span className="cr-priority">
            {es ? "3 para hoy" : "3 due today"}
          </span>
        </div>
        <div className="cr-strips">
          {Array.from({ length: 12 }, (_, i) => (
            <i key={i} />
          ))}
        </div>
        <div className="cr-queue">
          {queue.map(([initial, name, status]) => (
            <div key={initial} className="cr-account">
              <span>{initial}</span>
              <b>{name}</b>
              <small>{status}</small>
            </div>
          ))}
        </div>
        <div className="cr-draft">
          <strong>
            <PenLine size={15} />
            {es ? "Borrador · Cuenta Norte" : "Draft · North Account"}
          </strong>
          <div>
            {es
              ? "¿Querés que revisemos juntos las dos alternativas de entrega?"
              : "Would you like to review both delivery options together?"}
          </div>
        </div>
      </div>
    </div>
  );
}
