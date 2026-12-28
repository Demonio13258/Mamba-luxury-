import React from "react";
import { Composition, registerRoot } from "remotion";
import { makeFilm, Film } from "../../videos/serie/engine/Film";
import * as emus from "../../videos/serie/emus/story"; import { set as emusSet } from "../../videos/serie/emus/set"; import { stage as emusStage } from "../../videos/serie/emus/cast";
import * as melaza from "../../videos/serie/melaza/story"; import { set as melazaSet } from "../../videos/serie/melaza/set"; import { stage as melazaStage } from "../../videos/serie/melaza/cast";
import * as baile from "../../videos/serie/baile/story"; import { set as baileSet } from "../../videos/serie/baile/set"; import { stage as baileStage } from "../../videos/serie/baile/cast";

const FILMS: Record<string, Film> = { EmusShort: { story: emus.story, set: emusSet, stage: emusStage }, MelazaShort: { story: melaza.story, set: melazaSet, stage: melazaStage }, BaileShort: { story: baile.story, set: baileSet, stage: baileStage } };
const C = Object.fromEntries(Object.entries(FILMS).map(([k, v]) => [k, makeFilm(v)]));
const Root: React.FC = () => <>{Object.entries(FILMS).map(([k, v]) => <Composition key={k} id={k} component={C[k]} durationInFrames={v.story.total} fps={30} width={1080} height={1920} />)}</>;
registerRoot(Root);
