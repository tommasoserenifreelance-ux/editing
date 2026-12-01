import React from "react";
import { AbsoluteFill } from "remotion";
import { GlycationScene } from "./three";
export const GlicTest: React.FC = () => (
  <AbsoluteFill>
    <GlycationScene stickAt={10} brownAt={45} />
  </AbsoluteFill>
);
