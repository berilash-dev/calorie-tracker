import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { useColors } from './theme';

/** A plate seen from above through a camera frame. */
export function PlateArt({ width }: { width: number }) {
  const c = useColors();
  return (
    <Svg width={width} height={width * 0.72} viewBox="0 0 300 216" accessibilityLabel="A whole plate of food inside a camera frame">
      <Rect width={300} height={216} rx={16} fill={c.accentSoft} />
      <Circle cx={154} cy={114} r={82} fill="#000000" fillOpacity={0.08} />
      <Circle cx={150} cy={108} r={82} fill="#FFFFFF" />
      <Circle cx={150} cy={108} r={64} fill="#EEEAE4" />
      <Path d="M92 104 A58 58 0 0 1 152 50 L150 106 Z" fill="#FFF8E6" />
      {[[112, 84], [122, 72], [134, 64], [128, 88], [140, 78], [114, 97], [138, 94]].map(([x, y], i) => (
        <Ellipse key={x + y} cx={x} cy={y} rx={5} ry={2.2} fill="#E9D9AE" transform={`rotate(${i * 37} ${x} ${y})`} />
      ))}
      <Path d="M156 50 A58 58 0 0 1 206 122 L154 106 Z" fill="#D9771F" />
      <Circle cx={176} cy={78} r={11} fill="#B4540F" /><Circle cx={192} cy={98} r={9} fill="#B4540F" /><Circle cx={172} cy={96} r={6} fill="#FFB35C" />
      <G fill="#4C8B3B"><Circle cx={118} cy={138} r={15} /><Circle cx={138} cy={148} r={16} /><Circle cx={128} cy={126} r={12} /></G>
      <G fill="#6FB257"><Circle cx={114} cy={133} r={7} /><Circle cx={135} cy={143} r={8} /></G>
      <Circle cx={178} cy={138} r={20} fill="#C62F3B" /><Circle cx={178} cy={138} r={14} fill="#E35A5F" /><Circle cx={173} cy={134} r={3} fill="#FFE3B0" /><Circle cx={183} cy={142} r={3} fill="#FFE3B0" />
      <Path d="M40 52 V30 H62 M238 30 H260 V52 M260 164 V186 H238 M62 186 H40 V164" stroke={c.accent} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </Svg>
  );
}
