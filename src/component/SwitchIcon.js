import React from 'react';
import Svg, { Path } from 'react-native-svg';

const SwitchIcon = ({ size = 16, color = '#000', style }) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 16 16" fill="none" style={style}>
      <Path 
        d="M13.5 2.5L11.5 4.5M11.5 4.5L9.5 2.5M11.5 4.5C11.5 6.5 9.5 8.5 7.5 8.5H4.5" 
        stroke={color} 
        strokeWidth="1.5" 
        strokeLinecap="round" 
        strokeLinejoin="round"
      />
      <Path 
        d="M2.5 13.5L4.5 11.5M4.5 11.5L6.5 13.5M4.5 11.5C4.5 9.5 6.5 7.5 8.5 7.5H11.5" 
        stroke={color} 
        strokeWidth="1.5" 
        strokeLinecap="round" 
        strokeLinejoin="round"
      />
    </Svg>
  );
};

export default SwitchIcon; 