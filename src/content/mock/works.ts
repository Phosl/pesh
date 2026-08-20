import type { WorkRecord } from "@/domain/content";

import { muralWorks } from "./works-murals";
import { objectWorks } from "./works-objects";

export const works = [...muralWorks, ...objectWorks] satisfies readonly WorkRecord[];
